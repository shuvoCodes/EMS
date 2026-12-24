"""Schemas for academic hierarchy, routines, calendar events, and auto-promotion."""

from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class AcademicYearCreate(BaseModel):
    name: str
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool = False


class AcademicYearOut(AcademicYearCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class NamedTaxonomyCreate(BaseModel):
    name: str


class NamedTaxonomyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    name: str


class SchoolClassCreate(BaseModel):
    name: str
    numeric_level: int = Field(..., ge=0, le=16)


class SchoolClassOut(SchoolClassCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class SectionCreate(BaseModel):
    class_id: int
    name: str


class SectionOut(SectionCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class SubjectCreate(BaseModel):
    class_id: int
    group_id: int | None = None
    name: str
    code: str | None = None
    paper_group: str | None = None
    paper_number: int | None = Field(default=None, ge=1, le=2)
    is_fourth_subject: bool = False
    full_marks: int = 100
    tutorial_full: int = 0
    written_full: int = 70
    mcq_full: int = 30
    practical_full: int = 0
    pass_marks: int = 33


class SubjectOut(SubjectCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class ClassRoutineCreate(BaseModel):
    academic_year_id: int
    class_id: int
    section_id: int | None = None
    shift_id: int | None = None
    day_of_week: str
    period_no: int = 1
    start_time: str
    end_time: str
    subject_id: int
    teacher_employee_id: int | None = None
    room: str | None = None


class ClassRoutineOut(ClassRoutineCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class CalendarEventCreate(BaseModel):
    academic_year_id: int
    start_event_date: date
    end_event_date: date | None = None
    title: str
    event_code: str = Field(default="Ev", pattern="^(Ev|H|Ex)$")
    is_open_day: bool = True
    description: str | None = None


class CalendarEventOut(CalendarEventCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class AutoPromotionRequest(BaseModel):
    source_academic_year_id: int
    source_class_id: int
    target_academic_year_id: int
    target_class_id: int
    exam_id: int | None = None
    promote_only_passed: bool = True
    student_ids: list[int] | None = None


class AutoPromotionOut(BaseModel):
    promoted_count: int
    skipped_count: int
    promoted_student_ids: list[int]
    skipped_student_ids: list[int]
