"""Admission workflow and student directory endpoints."""

from typing import Annotated
import uuid

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import ADMIN_ROLES, STAFF_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import User
from app.models.student import AdmissionApplication, Student
from app.schemas.student import (
    AdmissionCreate,
    AdmissionDecision,
    AdmissionOut,
    StudentCreate,
    StudentOut,
    StudentUpdate,
)

router = APIRouter(prefix="/api/v1", tags=["Admissions & Students"])


def _next_student_code(year_id: int) -> str:
    return f"S{year_id}-{uuid.uuid4().hex[:6].upper()}"


@router.post("/admissions", response_model=AdmissionOut, status_code=status.HTTP_201_CREATED)
def submit_admission(
    body: AdmissionCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> AdmissionOut:
    """Create a new student admission application."""
    app_row = AdmissionApplication(
        institution_id=current_user.institution_id,
        application_no=f"ADM-{uuid.uuid4().hex[:8].upper()}",
        status="pending",
        **body.model_dump(),
    )
    db.add(app_row)
    db.commit()
    db.refresh(app_row)
    return AdmissionOut.model_validate(app_row)


@router.get("/admissions", response_model=list[AdmissionOut])
def list_admissions(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    status_filter: str | None = None,
) -> list[AdmissionOut]:
    query = db.query(AdmissionApplication).filter(
        AdmissionApplication.institution_id == current_user.institution_id
    )
    if status_filter:
        query = query.filter(AdmissionApplication.status == status_filter)
    return [AdmissionOut.model_validate(r) for r in query.order_by(AdmissionApplication.id.desc()).all()]


@router.post("/admissions/{application_id}/decide", response_model=AdmissionOut)
def decide_admission(
    application_id: int,
    body: AdmissionDecision,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> AdmissionOut:
    """Approve (auto-enrolling Student) or reject an admission application."""
    app_row = (
        db.query(AdmissionApplication)
        .filter(
            AdmissionApplication.id == application_id,
            AdmissionApplication.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not app_row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admission application not found")
    if app_row.status != "pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Application already processed")
    if body.status not in ("approved", "rejected"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Status must be approved or rejected")

    app_row.status = body.status
    app_row.remarks = body.remarks

    if body.status == "approved":
        existing_max_roll = (
            db.query(Student)
            .filter(
                Student.institution_id == current_user.institution_id,
                Student.academic_year_id == app_row.academic_year_id,
                Student.class_id == app_row.class_id,
            )
            .count()
        )
        student = Student(
            institution_id=current_user.institution_id,
            student_code=_next_student_code(app_row.academic_year_id),
            class_roll=body.class_roll or (existing_max_roll + 1),
            name=app_row.student_name,
            father_name=app_row.father_name,
            mother_name=app_row.mother_name,
            dob=app_row.dob,
            birth_certificate_no=app_row.birth_certificate_no,
            gender=app_row.gender,
            religion=app_row.religion,
            blood_group=app_row.blood_group,
            mobile=app_row.mobile,
            email=app_row.email,
            address=app_row.address,
            photo_url=app_row.photo_url,
            is_active=True,
            admission_type=app_row.admission_type,
            student_type=app_row.student_type,
            academic_year_id=app_row.academic_year_id,
            medium_id=app_row.medium_id,
            shift_id=app_row.shift_id,
            class_id=app_row.class_id,
            section_id=body.section_id,
            group_id=app_row.group_id,
        )
        db.add(student)
        db.flush()
        app_row.enrolled_student_id = student.id

    db.commit()
    db.refresh(app_row)
    return AdmissionOut.model_validate(app_row)


@router.post("/students", response_model=StudentOut, status_code=status.HTTP_201_CREATED)
def create_student(
    body: StudentCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> StudentOut:
    data = body.model_dump()
    if not data.get("student_code"):
        data["student_code"] = _next_student_code(body.academic_year_id)
    student = Student(institution_id=current_user.institution_id, **data)
    db.add(student)
    db.commit()
    db.refresh(student)
    return StudentOut.model_validate(student)


@router.get("/students", response_model=list[StudentOut])
def list_students(
    current_user: CurrentUser,
    db: DBSession,
    academic_year_id: int | None = None,
    class_id: int | None = None,
    section_id: int | None = None,
    group_id: int | None = None,
    is_active: bool | None = None,
    search: str | None = None,
) -> list[StudentOut]:
    query = db.query(Student).filter(Student.institution_id == current_user.institution_id)
    if academic_year_id is not None:
        query = query.filter(Student.academic_year_id == academic_year_id)
    if class_id is not None:
        query = query.filter(Student.class_id == class_id)
    if section_id is not None:
        query = query.filter(Student.section_id == section_id)
    if group_id is not None:
        query = query.filter(Student.group_id == group_id)
    if is_active is not None:
        query = query.filter(Student.is_active == is_active)
    if search:
        like = f"%{search}%"
        query = query.filter((Student.name.ilike(like)) | (Student.student_code.ilike(like)))
    return [StudentOut.model_validate(s) for s in query.order_by(Student.class_roll.asc()).all()]


@router.get("/students/{student_id}", response_model=StudentOut)
def get_student(student_id: int, current_user: CurrentUser, db: DBSession) -> StudentOut:
    student = (
        db.query(Student)
        .filter(Student.id == student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
    return StudentOut.model_validate(student)


@router.patch("/students/{student_id}", response_model=StudentOut)
def update_student(
    student_id: int,
    body: StudentUpdate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> StudentOut:
    student = (
        db.query(Student)
        .filter(Student.id == student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(student, field, value)
    db.commit()
    db.refresh(student)
    return StudentOut.model_validate(student)
