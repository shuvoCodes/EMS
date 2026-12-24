"""Multi-institution CMS profile and RBAC user authentication models."""

from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import TimestampMixin


class Institution(TimestampMixin, Base):
    """Institutional profile, website CMS content, and visitor analytics."""

    __tablename__ = "institutions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    short_name: Mapped[str | None] = mapped_column(String(60))
    code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False, index=True)
    eiin: Mapped[str | None] = mapped_column(String(30))
    estd_year: Mapped[int | None] = mapped_column(Integer)
    address: Mapped[str | None] = mapped_column(Text)
    email: Mapped[str | None] = mapped_column(String(120))
    phone: Mapped[str | None] = mapped_column(String(40))
    website_url: Mapped[str | None] = mapped_column(String(255))
    google_play_url: Mapped[str | None] = mapped_column(String(255))
    logo_url: Mapped[str | None] = mapped_column(String(255))
    crest_watermark_url: Mapped[str | None] = mapped_column(String(255))

    hero_banners: Mapped[list[dict] | None] = mapped_column(JSON, default=list)
    chairman_speech: Mapped[str | None] = mapped_column(Text)
    director_speech: Mapped[str | None] = mapped_column(Text)
    principal_speech: Mapped[str | None] = mapped_column(Text)
    campus_video_url: Mapped[str | None] = mapped_column(String(255))
    photo_galleries: Mapped[list[dict] | None] = mapped_column(JSON, default=list)

    visitor_today: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    visitor_weekly: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    visitor_monthly: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    visitor_total: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class User(TimestampMixin, Base):
    """Authenticated user account across admin, principal, accountant, teacher, student, guardian."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    institution_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("institutions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    username: Mapped[str] = mapped_column(String(80), unique=True, nullable=False, index=True)
    email: Mapped[str | None] = mapped_column(String(120), index=True)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(30), nullable=False, default="student", index=True)
    phone: Mapped[str | None] = mapped_column(String(40))
    profile_image_url: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    student_profile_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    employee_profile_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    failed_login_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class RefreshToken(TimestampMixin, Base):
    """Revocable refresh-token records used for rotation and logout."""

    __tablename__ = "refresh_tokens"
    __table_args__ = (UniqueConstraint("jti", name="uq_refresh_tokens_jti"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    jti: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    replaced_by_jti: Mapped[str | None] = mapped_column(String(36))
