"""Official certificates (TC, Testimonial, Prottoyon Potro), institutional notices, and SMS logs."""

from datetime import date, datetime

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import InstitutionScopedMixin, TimestampMixin, utcnow


class CertificateRecord(TimestampMixin, InstitutionScopedMixin, Base):
    """Issued official certificates: Transfer Certificate, Testimonial, Prottoyon Potro."""

    __tablename__ = "certificate_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    certificate_type: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    serial_no: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)
    issue_date: Mapped[date] = mapped_column(Date, nullable=False)

    # Fields observed on Testimonial / TC / Prottoyon Potro
    ssc_board: Mapped[str | None] = mapped_column(String(80))
    ssc_center: Mapped[str | None] = mapped_column(String(80))
    ssc_roll: Mapped[str | None] = mapped_column(String(40))
    ssc_reg_no: Mapped[str | None] = mapped_column(String(40))
    ssc_session: Mapped[str | None] = mapped_column(String(40))
    ssc_gpa: Mapped[str | None] = mapped_column(String(20))
    leaving_reason: Mapped[str | None] = mapped_column(String(255))
    conduct_remark: Mapped[str | None] = mapped_column(String(255))
    body_text: Mapped[str | None] = mapped_column(Text)
    is_void: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class Notice(TimestampMixin, InstitutionScopedMixin, Base):
    """Institutional notice feed for website ticker, teacher app, and student app."""

    __tablename__ = "notices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    target_audience: Mapped[str] = mapped_column(String(40), default="all", nullable=False)
    is_ticker: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    published_by: Mapped[str | None] = mapped_column(String(120))


class SMSLog(TimestampMixin, InstitutionScopedMixin, Base):
    """Audit log of SMS notifications dispatched on fee payment or broadcasts."""

    __tablename__ = "sms_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    recipient_mobile: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    message_text: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(40), default="general", nullable=False)
    status: Mapped[str] = mapped_column(String(20), default="sent", nullable=False)
    provider: Mapped[str] = mapped_column(String(40), default="mock", nullable=False)
    sent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
