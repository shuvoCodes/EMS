"""Mobile App API endpoints for Teacher App and Student/Guardian App."""

from datetime import date, timedelta
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import TEACHER_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import Institution, User
from app.models.documents import Notice
from app.models.exam import Exam, ResultSnapshot
from app.models.finance import StudentFeeBill
from app.models.hr import Employee, EmployeeAttendance, StudentAttendance
from app.models.student import Student
from app.routers.attendance_leave import student_monthly_calendar

router = APIRouter(prefix="/api/v1/mobile", tags=["Mobile App API (Teacher & Student)"])


@router.get("/teacher/dashboard")
def teacher_mobile_dashboard(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*TEACHER_ROLES))],
    class_id: int | None = None,
) -> dict:
    """Teacher mobile app home feed: profile, self attendance today, 3-day student stats, notices."""
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    emp = (
        db.query(Employee)
        .filter(Employee.id == current_user.employee_profile_id)
        .first()
        if current_user.employee_profile_id
        else None
    )

    today = date.today()
    my_att = None
    if emp:
        rec = (
            db.query(EmployeeAttendance)
            .filter(EmployeeAttendance.employee_id == emp.id, EmployeeAttendance.attendance_date == today)
            .first()
        )
        if rec:
            my_att = {
                "date": str(rec.attendance_date),
                "status": rec.status,
                "in_time": rec.in_time,
                "out_time": rec.out_time,
                "worked_hours": float(rec.worked_hours),
            }

    prev_3_days: list[dict] = []
    if class_id is not None:
        for offset in range(1, 4):
            d = today - timedelta(days=offset)
            rows = (
                db.query(StudentAttendance)
                .filter(
                    StudentAttendance.institution_id == current_user.institution_id,
                    StudentAttendance.class_id == class_id,
                    StudentAttendance.attendance_date == d,
                )
                .all()
            )
            prev_3_days.append(
                {
                    "date": str(d),
                    "total": len(rows),
                    "present": sum(1 for r in rows if r.status == "Present"),
                    "absent": sum(1 for r in rows if r.status == "Absent"),
                    "late": sum(1 for r in rows if r.is_late),
                }
            )

    notices = (
        db.query(Notice)
        .filter(
            Notice.institution_id == current_user.institution_id,
            Notice.is_published.is_(True),
            Notice.target_audience.in_(["all", "teachers"]),
        )
        .order_by(Notice.published_at.desc())
        .limit(5)
        .all()
    )

    return {
        "institution": inst.name if inst else "",
        "teacher": {
            "user_id": current_user.id,
            "name": emp.name if emp else current_user.full_name,
            "employee_code": emp.employee_code if emp else None,
            "designation": emp.designation if emp else "Teacher",
        },
        "my_attendance_today": my_att,
        "previous_3_days_attendance": prev_3_days,
        "latest_notices": [{"id": n.id, "title": n.title, "published_at": n.published_at} for n in notices],
    }


@router.get("/student/dashboard")
def student_mobile_dashboard(
    current_user: CurrentUser,
    db: DBSession,
    student_id: int | None = None,
) -> dict:
    """Student/Guardian mobile app home feed: profile, calendar, due fees, published results, notices."""
    target_student_id = student_id or current_user.student_profile_id
    if target_student_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="student_id query parameter is required",
        )
    student = (
        db.query(Student)
        .filter(Student.id == target_student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    today = date.today()
    calendar = student_monthly_calendar(student.id, today.year, today.month, current_user, db)

    bills = (
        db.query(StudentFeeBill)
        .filter(StudentFeeBill.student_id == student.id)
        .all()
    )
    total_due = sum((Decimal(b.due_amount) for b in bills), Decimal("0.00"))
    total_paid = sum((Decimal(b.paid_amount) for b in bills), Decimal("0.00"))

    latest_snap = (
        db.query(ResultSnapshot, Exam.name)
        .join(Exam, Exam.id == ResultSnapshot.exam_id)
        .filter(ResultSnapshot.student_id == student.id, Exam.is_published.is_(True))
        .order_by(ResultSnapshot.id.desc())
        .first()
    )

    notices = (
        db.query(Notice)
        .filter(
            Notice.institution_id == current_user.institution_id,
            Notice.is_published.is_(True),
            Notice.target_audience.in_(["all", "students"]),
        )
        .order_by(Notice.published_at.desc())
        .limit(5)
        .all()
    )

    return {
        "student": {
            "id": student.id,
            "student_code": student.student_code,
            "name": student.name,
            "class_roll": student.class_roll,
            "class_id": student.class_id,
        },
        "fee_summary": {
            "total_paid": float(total_paid),
            "total_due": float(total_due),
        },
        "latest_result": (
            {
                "exam_name": latest_snap[1],
                "gpa": float(latest_snap[0].gpa),
                "letter_grade": latest_snap[0].letter_grade,
                "class_rank": latest_snap[0].class_rank,
            }
            if latest_snap
            else None
        ),
        "monthly_calendar": calendar,
        "latest_notices": [{"id": n.id, "title": n.title, "published_at": n.published_at} for n in notices],
    }
