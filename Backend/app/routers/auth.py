"""OAuth2PasswordRequestForm authentication, JWT refresh, and RBAC user management."""

from datetime import UTC, datetime, timedelta
from typing import Annotated

import jwt
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import or_

from app.core.config import get_settings
from app.core.deps import ADMIN_ROLES, CurrentUser, DBSession, require_roles
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.core.uploads import save_profile_image
from app.models.auth_tenant import RefreshToken, User
from app.models.hr import Employee
from app.models.student import Student
from app.schemas.auth_tenant import (
    PasswordChangeRequest,
    PasswordResetRequest,
    MessageOut,
    RefreshTokenRequest,
    TokenResponse,
    UserCreate,
    UserOut,
    UserProfileUpdate,
    UserUpdate,
)

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication & Users"])
settings = get_settings()


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _store_refresh_token(db, token: str, user: User) -> None:
    claims = decode_token(token)
    db.add(
        RefreshToken(
            jti=claims["jti"],
            user_id=user.id,
            expires_at=datetime.fromtimestamp(claims["exp"], tz=UTC),
        )
    )


def _issue_token_pair(db, user: User) -> TokenResponse:
    access_token = create_access_token(
        subject=user.username,
        role=user.role,
        institution_id=user.institution_id,
    )
    refresh_token = create_refresh_token(
        subject=user.username,
        role=user.role,
        institution_id=user.institution_id,
    )
    _store_refresh_token(db, refresh_token, user)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserOut.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
def login_oauth2(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: DBSession,
) -> TokenResponse:
    """Authenticate using OAuth2PasswordRequestForm (username/email + password) and issue JWT tokens."""
    user = (
        db.query(User)
        .filter(
            or_(
                User.username == form_data.username,
                User.email == form_data.username,
            )
        )
        .first()
    )
    if not user or not verify_password(form_data.password, user.hashed_password):
        if user:
            user.failed_login_count += 1
            if user.failed_login_count >= 5:
                user.locked_until = datetime.now(UTC) + timedelta(minutes=15)
            db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.locked_until and _as_utc(user.locked_until) > datetime.now(UTC):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    # Validate requested OAuth2 scopes if client passed any
    if form_data.scopes and user.role not in form_data.scopes and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"User role '{user.role}' does not satisfy requested scopes",
        )

    user.failed_login_count = 0
    user.locked_until = None
    response = _issue_token_pair(db, user)
    db.commit()
    return response


@router.post("/refresh", response_model=TokenResponse)
def refresh_access_token(payload: RefreshTokenRequest, db: DBSession) -> TokenResponse:
    """Exchange a valid refresh token for a fresh access/refresh token pair."""
    try:
        claims = decode_token(payload.refresh_token)
        if claims.get("type") != "refresh" or not claims.get("sub") or not claims.get("jti"):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        ) from exc

    stored = db.query(RefreshToken).filter(RefreshToken.jti == claims["jti"]).first()
    if (
        stored is None
        or stored.revoked
        or _as_utc(stored.expires_at) <= datetime.now(UTC)
    ):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token")

    user = db.query(User).filter(User.username == claims["sub"]).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

    response = _issue_token_pair(db, user)
    stored.revoked = True
    stored.replaced_by_jti = decode_token(response.refresh_token)["jti"]
    db.commit()
    return response


@router.get("/me", response_model=UserOut)
def get_me(current_user: CurrentUser) -> UserOut:
    """Return the currently authenticated user profile."""
    return UserOut.model_validate(current_user)


@router.patch("/me", response_model=UserOut)
def update_me(
    body: UserProfileUpdate,
    current_user: CurrentUser,
    db: DBSession,
) -> UserOut:
    """Update the authenticated user's own profile details."""
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)
    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)


@router.post("/me/profile-image", response_model=UserOut)
def upload_profile_image(
    file: Annotated[UploadFile, File()],
    current_user: CurrentUser,
    db: DBSession,
) -> UserOut:
    """Upload and set the authenticated user's profile image."""
    current_user.profile_image_url = save_profile_image(file)
    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)


@router.post("/change-password", status_code=status.HTTP_200_OK)
def change_password(
    body: PasswordChangeRequest,
    current_user: CurrentUser,
    db: DBSession,
) -> dict[str, str]:
    """Update the authenticated user's password."""
    if not verify_password(body.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    current_user.hashed_password = hash_password(body.new_password)
    db.query(RefreshToken).filter(
        RefreshToken.user_id == current_user.id,
        RefreshToken.revoked.is_(False),
    ).update({"revoked": True})
    db.commit()
    return {"message": "Password updated successfully"}


@router.post("/logout", response_model=MessageOut)
def logout(
    payload: RefreshTokenRequest,
    current_user: CurrentUser,
    db: DBSession,
) -> MessageOut:
    """Revoke the supplied refresh token."""
    try:
        claims = decode_token(payload.refresh_token)
        jti = claims.get("jti")
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token") from exc

    token = db.query(RefreshToken).filter(
        RefreshToken.jti == jti,
        RefreshToken.user_id == current_user.id,
    ).first()
    if token:
        token.revoked = True
        db.commit()
    return MessageOut(message="Logged out")


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    body: UserCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> UserOut:
    """Create a staff, teacher, accountant, student, or guardian user account."""
    if body.role == "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin role cannot be assigned")
    if db.query(User).filter(User.username == body.username).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username already exists")
    if body.student_profile_id is not None:
        student = db.query(Student).filter(
            Student.id == body.student_profile_id,
            Student.institution_id == current_user.institution_id,
        ).first()
        if student is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student profile not found")
    if body.employee_profile_id is not None:
        employee = db.query(Employee).filter(
            Employee.id == body.employee_profile_id,
            Employee.institution_id == current_user.institution_id,
        ).first()
        if employee is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")

    user = User(
        institution_id=current_user.institution_id,
        username=body.username,
        email=body.email,
        full_name=body.full_name,
        hashed_password=hash_password(body.password),
        role=body.role,
        phone=body.phone,
        student_profile_id=body.student_profile_id,
        employee_profile_id=body.employee_profile_id,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.patch("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    body: UserUpdate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> UserOut:
    """Update a user within the current institution."""
    if body.role == "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin role cannot be assigned")
    user = db.query(User).filter(
        User.id == user_id,
        User.institution_id == current_user.institution_id,
    ).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.post("/users/{user_id}/reset-password", response_model=MessageOut)
def reset_user_password(
    user_id: int,
    body: PasswordResetRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> MessageOut:
    """Reset a user password and revoke all of their refresh tokens."""
    user = db.query(User).filter(
        User.id == user_id,
        User.institution_id == current_user.institution_id,
    ).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    user.hashed_password = hash_password(body.new_password)
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user.id,
        RefreshToken.revoked.is_(False),
    ).update({"revoked": True})
    db.commit()
    return MessageOut(message="Password reset successfully")


@router.get("/users", response_model=list[UserOut])
def list_users(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
    role: str | None = None,
) -> list[UserOut]:
    """List users within the current institution."""
    query = db.query(User).filter(User.institution_id == current_user.institution_id)
    if role:
        query = query.filter(User.role == role)
    return [UserOut.model_validate(u) for u in query.order_by(User.id.asc()).all()]
