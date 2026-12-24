"""Academic hierarchy, subjects, class routines, calendar events, and auto-promotion."""

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import ADMIN_ROLES, CurrentUser, DBSession, require_roles
from app.models.academic import (
    AcademicCalendarEvent,
    AcademicGroup,
    AcademicYear,
    ClassRoutine,
    Medium,
    SchoolClass,
    Section,
    Shift,
    Subject,
)
from app.models.auth_tenant import User
from app.models.exam import ResultSnapshot
from app.models.student import Student
from app.schemas.academic import (
    AcademicYearCreate,
    AcademicYearOut,
    AutoPromotionOut,
    AutoPromotionRequest,
    CalendarEventCreate,
    CalendarEventOut,
    ClassRoutineCreate,
    ClassRoutineOut,
    NamedTaxonomyCreate,
    NamedTaxonomyOut,
    SchoolClassCreate,
    SchoolClassOut,
    SectionCreate,
    SectionOut,
    SubjectCreate,
    SubjectOut,
)

router = APIRouter(prefix="/api/v1/academic", tags=["Academic Core & Routine/Calendar"])


@router.post("/years", response_model=AcademicYearOut, status_code=status.HTTP_201_CREATED)
def create_academic_year(
    body: AcademicYearCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> AcademicYearOut:
    if body.is_current:
        db.query(AcademicYear).filter(
            AcademicYear.institution_id == current_user.institution_id
        ).update({"is_current": False})
    year = AcademicYear(institution_id=current_user.institution_id, **body.model_dump())
    db.add(year)
    db.commit()
    db.refresh(year)
    return AcademicYearOut.model_validate(year)


@router.get("/years", response_model=list[AcademicYearOut])
def list_academic_years(current_user: CurrentUser, db: DBSession) -> list[AcademicYearOut]:
    rows = (
        db.query(AcademicYear)
        .filter(AcademicYear.institution_id == current_user.institution_id)
        .order_by(AcademicYear.id.desc())
        .all()
    )
    return [AcademicYearOut.model_validate(r) for r in rows]


@router.post("/mediums", response_model=NamedTaxonomyOut, status_code=status.HTTP_201_CREATED)
def create_medium(
    body: NamedTaxonomyCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> NamedTaxonomyOut:
    item = Medium(institution_id=current_user.institution_id, name=body.name)
    db.add(item)
    db.commit()
    db.refresh(item)
    return NamedTaxonomyOut.model_validate(item)


@router.get("/mediums", response_model=list[NamedTaxonomyOut])
def list_mediums(current_user: CurrentUser, db: DBSession) -> list[NamedTaxonomyOut]:
    rows = db.query(Medium).filter(Medium.institution_id == current_user.institution_id).all()
    return [NamedTaxonomyOut.model_validate(r) for r in rows]


@router.post("/shifts", response_model=NamedTaxonomyOut, status_code=status.HTTP_201_CREATED)
def create_shift(
    body: NamedTaxonomyCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> NamedTaxonomyOut:
    item = Shift(institution_id=current_user.institution_id, name=body.name)
    db.add(item)
    db.commit()
    db.refresh(item)
    return NamedTaxonomyOut.model_validate(item)


@router.get("/shifts", response_model=list[NamedTaxonomyOut])
def list_shifts(current_user: CurrentUser, db: DBSession) -> list[NamedTaxonomyOut]:
    rows = db.query(Shift).filter(Shift.institution_id == current_user.institution_id).all()
    return [NamedTaxonomyOut.model_validate(r) for r in rows]


@router.post("/groups", response_model=NamedTaxonomyOut, status_code=status.HTTP_201_CREATED)
def create_group(
    body: NamedTaxonomyCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> NamedTaxonomyOut:
    item = AcademicGroup(institution_id=current_user.institution_id, name=body.name)
    db.add(item)
    db.commit()
    db.refresh(item)
    return NamedTaxonomyOut.model_validate(item)


@router.get("/groups", response_model=list[NamedTaxonomyOut])
def list_groups(current_user: CurrentUser, db: DBSession) -> list[NamedTaxonomyOut]:
    rows = db.query(AcademicGroup).filter(AcademicGroup.institution_id == current_user.institution_id).all()
    return [NamedTaxonomyOut.model_validate(r) for r in rows]


@router.post("/classes", response_model=SchoolClassOut, status_code=status.HTTP_201_CREATED)
def create_class(
    body: SchoolClassCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> SchoolClassOut:
    item = SchoolClass(institution_id=current_user.institution_id, **body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return SchoolClassOut.model_validate(item)


@router.get("/classes", response_model=list[SchoolClassOut])
def list_classes(current_user: CurrentUser, db: DBSession) -> list[SchoolClassOut]:
    rows = (
        db.query(SchoolClass)
        .filter(SchoolClass.institution_id == current_user.institution_id)
        .order_by(SchoolClass.numeric_level.asc())
        .all()
    )
    return [SchoolClassOut.model_validate(r) for r in rows]


@router.post("/sections", response_model=SectionOut, status_code=status.HTTP_201_CREATED)
def create_section(
    body: SectionCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> SectionOut:
    item = Section(institution_id=current_user.institution_id, **body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return SectionOut.model_validate(item)


@router.get("/sections", response_model=list[SectionOut])
def list_sections(
    current_user: CurrentUser,
    db: DBSession,
    class_id: int | None = None,
) -> list[SectionOut]:
    query = db.query(Section).filter(Section.institution_id == current_user.institution_id)
    if class_id is not None:
        query = query.filter(Section.class_id == class_id)
    return [SectionOut.model_validate(r) for r in query.all()]


@router.post("/subjects", response_model=SubjectOut, status_code=status.HTTP_201_CREATED)
def create_subject(
    body: SubjectCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> SubjectOut:
    item = Subject(institution_id=current_user.institution_id, **body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return SubjectOut.model_validate(item)


@router.get("/subjects", response_model=list[SubjectOut])
def list_subjects(
    current_user: CurrentUser,
    db: DBSession,
    class_id: int | None = None,
) -> list[SubjectOut]:
    query = db.query(Subject).filter(Subject.institution_id == current_user.institution_id)
    if class_id is not None:
        query = query.filter(Subject.class_id == class_id)
    return [SubjectOut.model_validate(r) for r in query.all()]


@router.post("/routines", response_model=ClassRoutineOut, status_code=status.HTTP_201_CREATED)
def create_routine(
    body: ClassRoutineCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> ClassRoutineOut:
    item = ClassRoutine(institution_id=current_user.institution_id, **body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return ClassRoutineOut.model_validate(item)


@router.get("/routines", response_model=list[ClassRoutineOut])
def list_routines(
    current_user: CurrentUser,
    db: DBSession,
    class_id: int | None = None,
    section_id: int | None = None,
    day_of_week: str | None = None,
) -> list[ClassRoutineOut]:
    query = db.query(ClassRoutine).filter(ClassRoutine.institution_id == current_user.institution_id)
    if class_id is not None:
        query = query.filter(ClassRoutine.class_id == class_id)
    if section_id is not None:
        query = query.filter(ClassRoutine.section_id == section_id)
    if day_of_week:
        query = query.filter(ClassRoutine.day_of_week == day_of_week)
    return [ClassRoutineOut.model_validate(r) for r in query.order_by(ClassRoutine.period_no.asc()).all()]


@router.post("/calendar-events", response_model=CalendarEventOut, status_code=status.HTTP_201_CREATED)
def create_calendar_event(
    body: CalendarEventCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> CalendarEventOut:
    item = AcademicCalendarEvent(institution_id=current_user.institution_id, **body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return CalendarEventOut.model_validate(item)


@router.get("/calendar-events", response_model=list[CalendarEventOut])
def list_calendar_events(
    current_user: CurrentUser,
    db: DBSession,
    academic_year_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
) -> list[CalendarEventOut]:
    query = db.query(AcademicCalendarEvent).filter(
        AcademicCalendarEvent.institution_id == current_user.institution_id
    )
    if academic_year_id is not None:
        query = query.filter(AcademicCalendarEvent.academic_year_id == academic_year_id)
    if start_date is not None:
        query = query.filter(AcademicCalendarEvent.start_event_date >= start_date)
    if end_date is not None:
        query = query.filter(AcademicCalendarEvent.end_event_date <= end_date)
    return [CalendarEventOut.model_validate(r) for r in query.order_by(AcademicCalendarEvent.start_event_date.asc()).all()]


@router.post("/auto-promote", response_model=AutoPromotionOut)
def auto_promote_students(
    body: AutoPromotionRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> AutoPromotionOut:
    """Auto-promote students from source class/year to target class/year based on published exam results."""
    target_class = (
        db.query(SchoolClass)
        .filter(
            SchoolClass.id == body.target_class_id,
            SchoolClass.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not target_class:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target class not found")

    query = db.query(Student).filter(
        Student.institution_id == current_user.institution_id,
        Student.academic_year_id == body.source_academic_year_id,
        Student.class_id == body.source_class_id,
        Student.is_active.is_(True),
    )
    if body.student_ids:
        query = query.filter(Student.id.in_(body.student_ids))
    candidates = query.order_by(Student.class_roll.asc()).all()

    passed_ids: set[int] | None = None
    rank_map: dict[int, int] = {}
    if body.exam_id is not None:
        snapshots = (
            db.query(ResultSnapshot)
            .filter(
                ResultSnapshot.exam_id == body.exam_id,
                ResultSnapshot.class_id == body.source_class_id,
            )
            .all()
        )
        passed_ids = {s.student_id for s in snapshots if s.is_passed}
        rank_map = {s.student_id: (s.class_rank or 9999) for s in snapshots}

    promoted_ids: list[int] = []
    skipped_ids: list[int] = []

    # Sort promoted students by class_rank if exam provided
    ordered_candidates = sorted(candidates, key=lambda st: rank_map.get(st.id, st.class_roll))
    next_roll = 1
    for student in ordered_candidates:
        if body.promote_only_passed and passed_ids is not None and student.id not in passed_ids:
            skipped_ids.append(student.id)
            continue
        student.academic_year_id = body.target_academic_year_id
        student.class_id = body.target_class_id
        student.class_roll = next_roll
        next_roll += 1
        promoted_ids.append(student.id)

    db.commit()
    return AutoPromotionOut(
        promoted_count=len(promoted_ids),
        skipped_count=len(skipped_ids),
        promoted_student_ids=promoted_ids,
        skipped_student_ids=skipped_ids,
    )
