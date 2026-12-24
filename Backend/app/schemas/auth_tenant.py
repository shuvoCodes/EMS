"""Schemas for OAuth2 authentication, users, and multi-institution CMS."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class UserOut(BaseModel):
    """Public user representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    institution_id: int
    username: str
    email: str | None = None
    full_name: str
    role: str
    phone: str | None = None
    profile_image_url: str | None = None
    is_active: bool
    student_profile_id: int | None = None
    employee_profile_id: int | None = None


class TokenResponse(BaseModel):
    """OAuth2 token response compatible with OAuth2PasswordRequestForm clients & Swagger UI."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserOut


class RefreshTokenRequest(BaseModel):
    """Refresh token exchange payload."""

    refresh_token: str


class MessageOut(BaseModel):
    """Typed success response."""

    message: str


class UserCreate(BaseModel):
    """Create a user account within an institution."""

    username: str = Field(..., min_length=3, max_length=80)
    password: str = Field(..., min_length=4, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=150)
    email: str | None = None
    phone: str | None = None
    role: str = Field(
        default="student",
        pattern="^(admin|principal|accountant|teacher|student|guardian)$",
    )
    student_profile_id: int | None = None
    employee_profile_id: int | None = None


class UserUpdate(BaseModel):
    """Partial user-account update."""

    full_name: str | None = Field(None, min_length=2, max_length=150)
    email: str | None = None
    phone: str | None = None
    role: str | None = Field(
        None,
        pattern="^(admin|principal|accountant|teacher|student|guardian)$",
    )
    is_active: bool | None = None


class UserProfileUpdate(BaseModel):
    """Fields the authenticated user may update on their own profile."""

    full_name: str | None = Field(None, min_length=2, max_length=150)
    email: str | None = None
    phone: str | None = None


class PasswordResetRequest(BaseModel):
    """Admin password reset payload."""

    new_password: str = Field(..., min_length=4, max_length=128)


class PasswordChangeRequest(BaseModel):
    """Change current user password."""

    current_password: str
    new_password: str = Field(..., min_length=4, max_length=128)


class InstitutionCreate(BaseModel):
    """Create a tenant institution."""

    name: str
    short_name: str | None = None
    code: str
    eiin: str | None = None
    estd_year: int | None = None
    address: str | None = None
    email: str | None = None
    phone: str | None = None
    website_url: str | None = None
    google_play_url: str | None = None


class InstitutionCMSUpdate(BaseModel):
    """Update institution profile & website CMS fields."""

    name: str | None = None
    short_name: str | None = None
    eiin: str | None = None
    estd_year: int | None = None
    address: str | None = None
    email: str | None = None
    phone: str | None = None
    website_url: str | None = None
    google_play_url: str | None = None
    logo_url: str | None = None
    crest_watermark_url: str | None = None
    hero_banners: list[dict[str, Any]] | None = None
    chairman_speech: str | None = None
    director_speech: str | None = None
    principal_speech: str | None = None
    campus_video_url: str | None = None
    photo_galleries: list[dict[str, Any]] | None = None


class InstitutionOut(BaseModel):
    """Institution profile, CMS content, and visitor analytics."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    short_name: str | None = None
    code: str
    eiin: str | None = None
    estd_year: int | None = None
    address: str | None = None
    email: str | None = None
    phone: str | None = None
    website_url: str | None = None
    google_play_url: str | None = None
    logo_url: str | None = None
    crest_watermark_url: str | None = None
    hero_banners: list[dict[str, Any]] | None = None
    chairman_speech: str | None = None
    director_speech: str | None = None
    principal_speech: str | None = None
    campus_video_url: str | None = None
    photo_galleries: list[dict[str, Any]] | None = None
    visitor_today: int
    visitor_weekly: int
    visitor_monthly: int
    visitor_total: int
    is_active: bool
    created_at: datetime
