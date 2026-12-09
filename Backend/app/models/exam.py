"""Examination setup, schedules, component marks, and deterministic result snapshots."""

from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import JSON, Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import InstitutionScopedMixin, TimestampMixin


class Exam(TimestampMixin, InstitutionScopedMixin, Base):
    """Institutional examination definition (e.g., Half Yearly Exam, Annual Exam)."""

    __tablename__ = "exams"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    academic_year_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("academic_years.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    term_code: Mapped[str | None] = mapped_column(String(40))
    start_date: Mapped[date | None] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class ExamSchedule(TimestampMixin, InstitutionScopedMixin, Base):
    """Per-subject exam timetable for Admit Card & Seat Plan generation."""

    __tablename__ = "exam_schedules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    exam_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    subject_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False
    )
    exam_date: Mapped[date] = mapped_column(Date, nullable=False)
    start_time: Mapped[str] = mapped_column(String(30), nullable=False)
    end_time: Mapped[str] = mapped_column(String(30), nullable=False)
    room: Mapped[str | None] = mapped_column(String(40))


class ExamMark(TimestampMixin, InstitutionScopedMixin, Base):
    """Component marks capture (Tutorial, Written/CQ, MCQ, Practical, Absent flag)."""

    __tablename__ = "exam_marks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    exam_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    subject_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    full_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("100.00"), nullable=False)
    tutorial_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("0.00"), nullable=False)
    written_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("0.00"), nullable=False)
    mcq_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("0.00"), nullable=False)
    practical_marks: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("0.00"), nullable=False)
    total_obtained: Mapped[Decimal] = mapped_column(Numeric(6, 2), default=Decimal("0.00"), nullable=False)
    is_absent: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    entered_by_user_id: Mapped[int | None] = mapped_column(Integer, nullable=True)


class ResultSnapshot(TimestampMixin, InstitutionScopedMixin, Base):
    """Persisted deterministic exam result snapshot with GPA, grade, and multi-scope ranks."""

    __tablename__ = "result_snapshots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    exam_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    group_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)

    total_exam_marks: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False)
    obtained_total_marks: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False)
    percentage: Mapped[Decimal] = mapped_column(Numeric(5, 2), nullable=False)
    gpa: Mapped[Decimal] = mapped_column(Numeric(4, 2), nullable=False)
    gpa_without_fourth: Mapped[Decimal] = mapped_column(Numeric(4, 2), nullable=False)
    letter_grade: Mapped[str] = mapped_column(String(10), nullable=False)
    is_passed: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    class_rank: Mapped[int | None] = mapped_column(Integer, nullable=True)
    group_rank: Mapped[int | None] = mapped_column(Integer, nullable=True)
    section_rank: Mapped[int | None] = mapped_column(Integer, nullable=True)

    subject_breakdown: Mapped[list[dict]] = mapped_column(JSON, default=list, nullable=False)
