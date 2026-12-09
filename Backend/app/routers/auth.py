"""OAuth2PasswordRequestForm authentication, JWT refresh, and RBAC user management."""

from typing import Annotated

import jwt
from fastapi import APIRouter, Depends, HTTPException, status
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
from app.models.auth_tenant import User
from app.schemas.auth_tenant import (
    PasswordChangeRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserCreate,
    UserOut,
)

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication & Users"])
settings = get_settings()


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
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserOut.model_validate(user),
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_access_token(payload: RefreshTokenRequest, db: DBSession) -> TokenResponse:
    """Exchange a valid refresh token for a fresh access/refresh token pair."""
    try:
        claims = decode_token(payload.refresh_token)
        if claims.get("type") != "refresh" or not claims.get("sub"):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        ) from exc

    user = db.query(User).filter(User.username == claims["sub"]).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

    return TokenResponse(
        access_token=create_access_token(user.username, user.role, user.institution_id),
        refresh_token=create_refresh_token(user.username, user.role, user.institution_id),
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserOut.model_validate(user),
    )


@router.get("/me", response_model=UserOut)
def get_me(current_user: CurrentUser) -> UserOut:
    """Return the currently authenticated user profile."""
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
    db.commit()
    return {"message": "Password updated successfully"}


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    body: UserCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> UserOut:
    """Create a staff, teacher, accountant, student, or guardian user account."""
    if db.query(User).filter(User.username == body.username).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Username already exists")
    target_inst = body.institution_id or current_user.institution_id
    user = User(
        institution_id=target_inst,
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
