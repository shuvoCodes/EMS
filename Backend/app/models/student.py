"""Admission applications and enrolled student directory models."""

from datetime import date

from sqlalchemy import BigInteger, Boolean, Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import InstitutionScopedMixin, TimestampMixin


class AdmissionApplication(TimestampMixin, InstitutionScopedMixin, Base):
    """Student admission application prior to enrollment approval."""

    __tablename__ = "admission_applications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    application_no: Mapped[str] = mapped_column(String(40), unique=True, nullable=False, index=True)
    academic_year_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("academic_years.id", ondelete="CASCADE"), nullable=False
    )
    medium_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("mediums.id", ondelete="SET NULL"), nullable=True
    )
    shift_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("shifts.id", ondelete="SET NULL"), nullable=True
    )
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False
    )
    group_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("academic_groups.id", ondelete="SET NULL"), nullable=True
    )
    admission_type: Mapped[str] = mapped_column(String(40), default="New", nullable=False)
    student_type: Mapped[str] = mapped_column(String(40), default="Regular", nullable=False)

    student_name: Mapped[str] = mapped_column(String(150), nullable=False)
    father_name: Mapped[str] = mapped_column(String(150), nullable=False)
    mother_name: Mapped[str] = mapped_column(String(150), nullable=False)
    dob: Mapped[date | None] = mapped_column(Date)
    birth_certificate_no: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    gender: Mapped[str | None] = mapped_column(String(20))
    religion: Mapped[str | None] = mapped_column(String(40))
    blood_group: Mapped[str | None] = mapped_column(String(10))
    mobile: Mapped[str] = mapped_column(String(30), nullable=False)
    email: Mapped[str | None] = mapped_column(String(120))
    address: Mapped[str | None] = mapped_column(Text)
    photo_url: Mapped[str | None] = mapped_column(String(255))
    previous_school: Mapped[str | None] = mapped_column(String(200))

    status: Mapped[str] = mapped_column(String(20), default="pending", nullable=False, index=True)
    remarks: Mapped[str | None] = mapped_column(Text)
    enrolled_student_id: Mapped[int | None] = mapped_column(Integer, nullable=True)


class Student(TimestampMixin, InstitutionScopedMixin, Base):
    """Enrolled student profile and academic placement."""

    __tablename__ = "students"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False, index=True)
    user_code: Mapped[str | None] = mapped_column(String(40), unique=True, nullable=True)
    class_roll: Mapped[int] = mapped_column(Integer, nullable=False)
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    father_name: Mapped[str] = mapped_column(String(150), nullable=False)
    mother_name: Mapped[str] = mapped_column(String(150), nullable=False)
    dob: Mapped[date | None] = mapped_column(Date)
    birth_certificate_no: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    gender: Mapped[str | None] = mapped_column(String(20))
    religion: Mapped[str | None] = mapped_column(String(40))
    blood_group: Mapped[str | None] = mapped_column(String(10))
    mobile: Mapped[str] = mapped_column(String(30), nullable=False)
    email: Mapped[str | None] = mapped_column(String(120))
    address: Mapped[str | None] = mapped_column(Text)
    photo_url: Mapped[str | None] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)

    admission_type: Mapped[str] = mapped_column(String(40), default="New", nullable=False)
    student_type: Mapped[str] = mapped_column(String(40), default="Regular", nullable=False)

    academic_year_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("academic_years.id", ondelete="CASCADE"), nullable=False, index=True
    )
    medium_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("mediums.id", ondelete="SET NULL"), nullable=True
    )
    shift_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("shifts.id", ondelete="SET NULL"), nullable=True
    )
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("sections.id", ondelete="SET NULL"), nullable=True, index=True
    )
    group_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("academic_groups.id", ondelete="SET NULL"), nullable=True, index=True
    )
    fourth_subject_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True
    )
