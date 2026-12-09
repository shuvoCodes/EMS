"""Schemas for exams, schedules, component marks entry, and published result snapshots."""

from datetime import date, datetime
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ExamCreate(BaseModel):
    academic_year_id: int
    name: str
    term_code: str | None = None
    start_date: date | None = None
    end_date: date | None = None


class ExamOut(ExamCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    is_published: bool
    published_at: datetime | None = None


class ExamScheduleCreate(BaseModel):
    exam_id: int
    class_id: int
    subject_id: int
    exam_date: date
    start_time: str
    end_time: str
    room: str | None = None


class ExamScheduleOut(ExamScheduleCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class MarkEntryItem(BaseModel):
    student_id: int
    full_marks: Decimal = Decimal("100.00")
    tutorial_marks: Decimal = Decimal("0.00")
    written_marks: Decimal = Decimal("0.00")
    mcq_marks: Decimal = Decimal("0.00")
    practical_marks: Decimal = Decimal("0.00")
    is_absent: bool = False


class ExamMarkBulkUpsert(BaseModel):
    exam_id: int
    subject_id: int
    entries: list[MarkEntryItem]


class ExamMarkOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    exam_id: int
    student_id: int
    subject_id: int
    full_marks: Decimal
    tutorial_marks: Decimal
    written_marks: Decimal
    mcq_marks: Decimal
    practical_marks: Decimal
    total_obtained: Decimal
    is_absent: bool


class ResultSnapshotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    exam_id: int
    student_id: int
    class_id: int
    section_id: int | None = None
    group_id: int | None = None
    total_exam_marks: Decimal
    obtained_total_marks: Decimal
    percentage: Decimal
    gpa: Decimal
    gpa_without_fourth: Decimal
    letter_grade: str
    is_passed: bool
    class_rank: int | None = None
    group_rank: int | None = None
    section_rank: int | None = None
    subject_breakdown: list[dict[str, Any]]
