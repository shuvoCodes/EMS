"""Cross-module operational models for uploads, audit, settings, OTP, and devices."""

from datetime import datetime

from datetime import date

from sqlalchemy import JSON, Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import InstitutionScopedMixin, TimestampMixin, utcnow


class AuditLog(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    actor_user_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    actor_name: Mapped[str | None] = mapped_column(String(150))
    action: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    entity_type: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    entity_id: Mapped[int | None] = mapped_column(Integer)
    details: Mapped[dict | None] = mapped_column(JSON)


class InstitutionSetting(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "institution_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    sms_config: Mapped[dict | None] = mapped_column(JSON)
    payment_config: Mapped[dict | None] = mapped_column(JSON)
    grading_scale: Mapped[dict | None] = mapped_column(JSON)
    weekly_off: Mapped[list | None] = mapped_column(JSON)
    auto_sms: Mapped[dict | None] = mapped_column(JSON)


class PasswordResetOTP(TimestampMixin, Base):
    __tablename__ = "password_reset_otps"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    otp_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    consumed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class GradingScale(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "grading_scales"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    scale: Mapped[dict] = mapped_column(JSON, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class GuardianLink(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "guardian_links"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    guardian_user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    relationship: Mapped[str] = mapped_column(String(40), default="Guardian", nullable=False)


class PushDevice(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "push_devices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    token: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    platform: Mapped[str] = mapped_column(String(20), nullable=False)


class Holiday(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "holidays"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    holiday_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    is_weekly_off: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class FeeStructure(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "fee_structures"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    class_id: Mapped[int] = mapped_column(Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False)
    fee_head_id: Mapped[int] = mapped_column(Integer, ForeignKey("fee_heads.id", ondelete="CASCADE"), nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    billing_month: Mapped[int | None] = mapped_column(Integer)


class Designation(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "designations"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)


class Department(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "departments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)


class SMSTemplate(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "sms_templates"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    message_text: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(40), default="general", nullable=False)


class PromotionBatch(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "promotion_batches"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    source_academic_year_id: Mapped[int] = mapped_column(Integer, nullable=False)
    target_academic_year_id: Mapped[int] = mapped_column(Integer, nullable=False)
    source_class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    target_class_id: Mapped[int] = mapped_column(Integer, nullable=False)
    student_ids: Mapped[list | None] = mapped_column(JSON)
    rolled_back: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class PublicContact(TimestampMixin, InstitutionScopedMixin, Base):
    __tablename__ = "public_contacts"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str | None] = mapped_column(String(120))
    phone: Mapped[str | None] = mapped_column(String(40))
    message: Mapped[str] = mapped_column(Text, nullable=False)
