"""FastAPI dependencies for OAuth2 authentication, RBAC, and tenant isolation."""

from collections.abc import Callable
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_token, oauth2_scheme
from app.models.auth_tenant import User

CREDENTIALS_EXCEPTION = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials",
    headers={"WWW-Authenticate": "Bearer"},
)


def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    """Resolve and validate the authenticated user from a Bearer JWT access token."""
    try:
        payload = decode_token(token)
        username: str | None = payload.get("sub")
        token_type: str | None = payload.get("type")
        if not username or token_type != "access":
            raise CREDENTIALS_EXCEPTION
    except jwt.PyJWTError as exc:
        raise CREDENTIALS_EXCEPTION from exc

    user = db.query(User).filter(User.username == username).first()
    if user is None or not user.is_active:
        raise CREDENTIALS_EXCEPTION
    return user


def require_roles(*allowed_roles: str) -> Callable[[User], User]:
    """Build a dependency enforcing that current_user.role is in allowed_roles."""

    def _role_checker(current_user: Annotated[User, Depends(get_current_user)]) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{current_user.role}' is not permitted for this operation",
            )
        return current_user

    return _role_checker


CurrentUser = Annotated[User, Depends(get_current_user)]
DBSession = Annotated[Session, Depends(get_db)]

STAFF_ROLES = ("admin", "principal", "accountant", "teacher")
ADMIN_ROLES = ("admin", "principal")
FINANCE_ROLES = ("admin", "principal", "accountant")
TEACHER_ROLES = ("admin", "principal", "teacher")
