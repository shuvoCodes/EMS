"""Exam setup, schedules, component marks entry, mark list export, GPA publish, and online results."""

import csv
from decimal import Decimal
from io import StringIO
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.core.deps import ADMIN_ROLES, TEACHER_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import User
from app.models.exam import Exam, ExamMark, ExamSchedule, ResultSnapshot
from app.models.student import Student
from app.schemas.exam import (
    ExamCreate,
    ExamMarkBulkUpsert,
    ExamMarkOut,
    ExamOut,
    ExamScheduleCreate,
    ExamScheduleOut,
    ResultSnapshotOut,
)
from app.services.grading import publish_exam_results

router = APIRouter(prefix="/api/v1/exams", tags=["Exams, Marks & Grading Engine"])


@router.post("", response_model=ExamOut, status_code=status.HTTP_201_CREATED)
def create_exam(
    body: ExamCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> ExamOut:
    exam = Exam(institution_id=current_user.institution_id, **body.model_dump())
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return ExamOut.model_validate(exam)


@router.get("", response_model=list[ExamOut])
def list_exams(current_user: CurrentUser, db: DBSession, academic_year_id: int | None = None) -> list[ExamOut]:
    query = db.query(Exam).filter(Exam.institution_id == current_user.institution_id)
    if academic_year_id is not None:
        query = query.filter(Exam.academic_year_id == academic_year_id)
    return [ExamOut.model_validate(e) for e in query.order_by(Exam.id.desc()).all()]


@router.post("/schedules", response_model=ExamScheduleOut, status_code=status.HTTP_201_CREATED)
def create_exam_schedule(
    body: ExamScheduleCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> ExamScheduleOut:
    sched = ExamSchedule(institution_id=current_user.institution_id, **body.model_dump())
    db.add(sched)
    db.commit()
    db.refresh(sched)
    return ExamScheduleOut.model_validate(sched)


@router.get("/{exam_id}/schedules", response_model=list[ExamScheduleOut])
def list_exam_schedules(
    exam_id: int,
    current_user: CurrentUser,
    db: DBSession,
    class_id: int | None = None,
) -> list[ExamScheduleOut]:
    query = db.query(ExamSchedule).filter(
        ExamSchedule.institution_id == current_user.institution_id,
        ExamSchedule.exam_id == exam_id,
    )
    if class_id is not None:
        query = query.filter(ExamSchedule.class_id == class_id)
    return [ExamScheduleOut.model_validate(s) for s in query.order_by(ExamSchedule.exam_date.asc()).all()]


@router.post("/marks", response_model=list[ExamMarkOut])
def upsert_exam_marks(
    body: ExamMarkBulkUpsert,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*TEACHER_ROLES))],
) -> list[ExamMarkOut]:
    """Capture component marks (Tutorial, Written/CQ, MCQ, Practical, Absent flag)."""
    exam = (
        db.query(Exam)
        .filter(Exam.id == body.exam_id, Exam.institution_id == current_user.institution_id)
        .first()
    )
    if not exam:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam not found")

    saved: list[ExamMark] = []
    for item in body.entries:
        total_obt = (
            Decimal("0.00")
            if item.is_absent
            else (
                item.tutorial_marks
                + item.written_marks
                + item.mcq_marks
                + item.practical_marks
            )
        )
        if total_obt > item.full_marks:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Obtained marks ({total_obt}) exceed full marks ({item.full_marks}) for student {item.student_id}",
            )

        existing = (
            db.query(ExamMark)
            .filter(
                ExamMark.exam_id == body.exam_id,
                ExamMark.student_id == item.student_id,
                ExamMark.subject_id == body.subject_id,
            )
            .first()
        )
        if existing:
            existing.full_marks = item.full_marks
            existing.tutorial_marks = item.tutorial_marks
            existing.written_marks = item.written_marks
            existing.mcq_marks = item.mcq_marks
            existing.practical_marks = item.practical_marks
            existing.total_obtained = total_obt
            existing.is_absent = item.is_absent
            existing.entered_by_user_id = current_user.id
            saved.append(existing)
        else:
            mark = ExamMark(
                institution_id=current_user.institution_id,
                exam_id=body.exam_id,
                student_id=item.student_id,
                subject_id=body.subject_id,
                full_marks=item.full_marks,
                tutorial_marks=item.tutorial_marks,
                written_marks=item.written_marks,
                mcq_marks=item.mcq_marks,
                practical_marks=item.practical_marks,
                total_obtained=total_obt,
                is_absent=item.is_absent,
                entered_by_user_id=current_user.id,
            )
            db.add(mark)
            saved.append(mark)

    db.commit()
    for m in saved:
        db.refresh(m)
    return [ExamMarkOut.model_validate(m) for m in saved]


@router.get("/{exam_id}/mark-list")
def get_mark_list(
    exam_id: int,
    subject_id: int,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*TEACHER_ROLES))],
    written_show: bool = True,
    exam_roll_show: bool = True,
    student_name_show: bool = True,
    download_csv: bool = False,
):
    """Mark List view / Mark List Download with visibility toggles."""
    rows = (
        db.query(ExamMark, Student)
        .join(Student, Student.id == ExamMark.student_id)
        .filter(
            ExamMark.institution_id == current_user.institution_id,
            ExamMark.exam_id == exam_id,
            ExamMark.subject_id == subject_id,
        )
        .order_by(Student.class_roll.asc())
        .all()
    )

    items = []
    for mark, st in rows:
        row: dict = {"student_id": st.id, "student_code": st.student_code}
        if exam_roll_show:
            row["class_roll"] = st.class_roll
        if student_name_show:
            row["student_name"] = st.name
        row["tutorial_marks"] = float(mark.tutorial_marks)
        if written_show:
            row["written_marks"] = float(mark.written_marks)
        row["mcq_marks"] = float(mark.mcq_marks)
        row["practical_marks"] = float(mark.practical_marks)
        row["total_obtained"] = "Ab" if mark.is_absent else float(mark.total_obtained)
        items.append(row)

    if download_csv:
        buf = StringIO()
        fieldnames = list(items[0].keys()) if items else ["student_id", "total_obtained"]
        writer = csv.DictWriter(buf, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(items)
        return Response(
            content=buf.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="mark_list_exam_{exam_id}_subj_{subject_id}.csv"'},
        )
    return items


@router.post("/{exam_id}/publish", response_model=list[ResultSnapshotOut])
def publish_results(
    exam_id: int,
    class_id: int,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> list[ResultSnapshotOut]:
    """Compute GPA, Paper I+II aggregation, 4th-subject bonus, ranks, and persist snapshots."""
    exam = (
        db.query(Exam)
        .filter(Exam.id == exam_id, Exam.institution_id == current_user.institution_id)
        .first()
    )
    if not exam:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam not found")

    snapshots = publish_exam_results(db, exam, class_id)
    return [ResultSnapshotOut.model_validate(s) for s in snapshots]


@router.get("/{exam_id}/results", response_model=list[ResultSnapshotOut])
def list_published_results(
    exam_id: int,
    current_user: CurrentUser,
    db: DBSession,
    class_id: int | None = None,
    section_id: int | None = None,
    group_id: int | None = None,
) -> list[ResultSnapshotOut]:
    """Tabulation Sheet / class result list from published snapshots."""
    query = db.query(ResultSnapshot).filter(
        ResultSnapshot.institution_id == current_user.institution_id,
        ResultSnapshot.exam_id == exam_id,
    )
    if class_id is not None:
        query = query.filter(ResultSnapshot.class_id == class_id)
    if section_id is not None:
        query = query.filter(ResultSnapshot.section_id == section_id)
    if group_id is not None:
        query = query.filter(ResultSnapshot.group_id == group_id)
    return [
        ResultSnapshotOut.model_validate(s)
        for s in query.order_by(ResultSnapshot.class_rank.asc()).all()
    ]


@router.get("/{exam_id}/online-result", response_model=ResultSnapshotOut)
def lookup_online_result(
    exam_id: int,
    student_code: str,
    db: DBSession,
) -> ResultSnapshotOut:
    """Public/portal Online Result lookup by exam_id and student_code."""
    exam = db.query(Exam).filter(Exam.id == exam_id, Exam.is_published.is_(True)).first()
    if not exam:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Published exam not found")

    student = (
        db.query(Student)
        .filter(Student.institution_id == exam.institution_id, Student.student_code == student_code)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    snap = (
        db.query(ResultSnapshot)
        .filter(ResultSnapshot.exam_id == exam.id, ResultSnapshot.student_id == student.id)
        .first()
    )
    if not snap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Result snapshot not found")
    return ResultSnapshotOut.model_validate(snap)
