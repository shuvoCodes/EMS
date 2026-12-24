"""Academic hierarchy, subjects, routines, and academic calendar models."""

from datetime import date

from sqlalchemy import Boolean, Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import InstitutionScopedMixin, TimestampMixin


class AcademicYear(TimestampMixin, InstitutionScopedMixin, Base):
    """Academic session year (e.g., 2026)."""

    __tablename__ = "academic_years"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(40), nullable=False)
    start_date: Mapped[date | None] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)
    is_current: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class Medium(TimestampMixin, InstitutionScopedMixin, Base):
    """Instruction medium / version (e.g., English, Bangla)."""

    __tablename__ = "mediums"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(60), nullable=False)


class Shift(TimestampMixin, InstitutionScopedMixin, Base):
    """School shift (e.g., Morning, Day)."""

    __tablename__ = "shifts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(60), nullable=False)


class SchoolClass(TimestampMixin, InstitutionScopedMixin, Base):
    """Academic grade / class (e.g., Class 9, Class 10)."""

    __tablename__ = "school_classes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(60), nullable=False)
    numeric_level: Mapped[int] = mapped_column(Integer, default=1, nullable=False)


class Section(TimestampMixin, InstitutionScopedMixin, Base):
    """Class section (e.g., Section A, Section B)."""

    __tablename__ = "sections"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(40), nullable=False)


class AcademicGroup(TimestampMixin, InstitutionScopedMixin, Base):
    """Academic stream / group (Science, Arts, Commerce, General)."""

    __tablename__ = "academic_groups"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(60), nullable=False)


class Subject(TimestampMixin, InstitutionScopedMixin, Base):
    """Subject definition with Paper I/II pairing, 4th-subject flag, and mark breakdown."""

    __tablename__ = "subjects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    group_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("academic_groups.id", ondelete="SET NULL"), nullable=True
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    code: Mapped[str | None] = mapped_column(String(30))
    paper_group: Mapped[str | None] = mapped_column(String(60), nullable=True)
    paper_number: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_fourth_subject: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    full_marks: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    tutorial_full: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    written_full: Mapped[int] = mapped_column(Integer, default=70, nullable=False)
    mcq_full: Mapped[int] = mapped_column(Integer, default=30, nullable=False)
    practical_full: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    pass_marks: Mapped[int] = mapped_column(Integer, default=33, nullable=False)


class ClassRoutine(TimestampMixin, InstitutionScopedMixin, Base):
    """Weekly class timetable entry."""

    __tablename__ = "class_routines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    academic_year_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("academic_years.id", ondelete="CASCADE"), nullable=False, index=True
    )
    class_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("school_classes.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("sections.id", ondelete="SET NULL"), nullable=True
    )
    shift_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("shifts.id", ondelete="SET NULL"), nullable=True
    )
    day_of_week: Mapped[str] = mapped_column(String(20), nullable=False)
    period_no: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    start_time: Mapped[str] = mapped_column(String(20), nullable=False)
    end_time: Mapped[str] = mapped_column(String(20), nullable=False)
    subject_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False
    )
    teacher_employee_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    room: Mapped[str | None] = mapped_column(String(40))


class AcademicCalendarEvent(TimestampMixin, InstitutionScopedMixin, Base):
    """Calendar events annotated as Ev (Event), H (Holiday), Ex (Examination), plus Open Day."""

    __tablename__ = "academic_calendar_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    academic_year_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("academic_years.id", ondelete="CASCADE"), nullable=False, index=True
    )
    start_event_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    end_event_date: Mapped[date] = mapped_column(Date, nullable=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    event_code: Mapped[str] = mapped_column(String(10), nullable=False, default="Ev")
    is_open_day: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
