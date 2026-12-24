"""Student attendance, Employee self-punch attendance, matrix reports, and Leave workflow."""

from calendar import monthrange
from collections import defaultdict
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_

from app.core.deps import ADMIN_ROLES, STAFF_ROLES, TEACHER_ROLES, CurrentUser, DBSession, require_roles
from app.models.academic import AcademicCalendarEvent
from app.models.auth_tenant import User
from app.models.hr import Employee, EmployeeAttendance, LeaveApplication, StudentAttendance
from app.models.student import Student
from app.schemas.hr import (
    EmployeeAttendanceOut,
    EmployeePunchRequest,
    LeaveCreate,
    LeaveOut,
    LeaveReview,
    StudentAttendanceBulkMark,
    StudentAttendanceOut,
)

router = APIRouter(prefix="/api/v1", tags=["Attendance & Leave Engine"])


@router.post("/attendance/students/mark", response_model=list[StudentAttendanceOut])
def mark_student_attendance(
    body: StudentAttendanceBulkMark,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*TEACHER_ROLES))],
) -> list[StudentAttendanceOut]:
    """Mark or update daily student attendance per year, class, and date."""
    saved: list[StudentAttendance] = []
    for entry in body.records:
        existing = (
            db.query(StudentAttendance)
            .filter(
                StudentAttendance.institution_id == current_user.institution_id,
                StudentAttendance.student_id == entry.student_id,
                StudentAttendance.attendance_date == body.attendance_date,
            )
            .first()
        )
        if existing:
            existing.status = entry.status
            existing.is_late = entry.is_late
            existing.remarks = entry.remarks
            existing.marked_by_user_id = current_user.id
            saved.append(existing)
        else:
            rec = StudentAttendance(
                institution_id=current_user.institution_id,
                academic_year_id=body.academic_year_id,
                class_id=body.class_id,
                section_id=body.section_id,
                student_id=entry.student_id,
                attendance_date=body.attendance_date,
                status=entry.status,
                is_late=entry.is_late,
                remarks=entry.remarks,
                marked_by_user_id=current_user.id,
            )
            db.add(rec)
            saved.append(rec)

    db.commit()
    for r in saved:
        db.refresh(r)
    return [StudentAttendanceOut.model_validate(r) for r in saved]


@router.get("/attendance/students/summary")
def student_attendance_summary(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    attendance_date: date,
    class_id: int | None = None,
) -> dict[str, int | str]:
    """Real-time Total / Present / Absent / Late student attendance aggregates."""
    query = db.query(StudentAttendance).filter(
        StudentAttendance.institution_id == current_user.institution_id,
        StudentAttendance.attendance_date == attendance_date,
    )
    if class_id is not None:
        query = query.filter(StudentAttendance.class_id == class_id)
    rows = query.all()
    present = sum(1 for r in rows if r.status == "Present")
    absent = sum(1 for r in rows if r.status == "Absent")
    late = sum(1 for r in rows if r.is_late)
    return {
        "date": str(attendance_date),
        "total": len(rows),
        "present": present,
        "absent": absent,
        "late": late,
    }


@router.get("/attendance/students/previous-3-days")
def previous_three_days_attendance(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*TEACHER_ROLES))],
    class_id: int,
    reference_date: date | None = None,
) -> list[dict]:
    """Teacher App: Previous 3 Days' Attendance Show."""
    ref = reference_date or date.today()
    result: list[dict] = []
    for offset in range(1, 4):
        target = ref - timedelta(days=offset)
        rows = (
            db.query(StudentAttendance)
            .filter(
                StudentAttendance.institution_id == current_user.institution_id,
                StudentAttendance.class_id == class_id,
                StudentAttendance.attendance_date == target,
            )
            .all()
        )
        result.append(
            {
                "date": str(target),
                "total": len(rows),
                "present": sum(1 for r in rows if r.status == "Present"),
                "absent": sum(1 for r in rows if r.status == "Absent"),
                "late": sum(1 for r in rows if r.is_late),
            }
        )
    return result


@router.get("/attendance/students/matrix")
def student_attendance_matrix(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    class_id: int,
    start_date: date,
    end_date: date,
) -> list[dict]:
    """Date-range matrix report: Total Class Days, Present Days, Absent Days, Late Days."""
    students = (
        db.query(Student)
        .filter(
            Student.institution_id == current_user.institution_id,
            Student.class_id == class_id,
            Student.is_active.is_(True),
        )
        .order_by(Student.class_roll.asc())
        .all()
    )
    records = (
        db.query(StudentAttendance)
        .filter(
            StudentAttendance.institution_id == current_user.institution_id,
            StudentAttendance.class_id == class_id,
            StudentAttendance.attendance_date >= start_date,
            StudentAttendance.attendance_date <= end_date,
        )
        .all()
    )
    by_student: dict[int, list[StudentAttendance]] = defaultdict(list)
    for r in records:
        by_student[r.student_id].append(r)

    matrix: list[dict] = []
    for st in students:
        st_recs = by_student.get(st.id, [])
        matrix.append(
            {
                "student_id": st.id,
                "student_code": st.student_code,
                "name": st.name,
                "class_roll": st.class_roll,
                "total_class_days": len(st_recs),
                "present_days": sum(1 for r in st_recs if r.status == "Present"),
                "absent_days": sum(1 for r in st_recs if r.status == "Absent"),
                "late_days": sum(1 for r in st_recs if r.is_late),
            }
        )
    return matrix


@router.get("/attendance/students/{student_id}/monthly-calendar")
def student_monthly_calendar(
    student_id: int,
    year: int,
    month: int,
    current_user: CurrentUser,
    db: DBSession,
) -> dict:
    """Student App monthly calendar combining P/A attendance with Ev/H/Ex events & Open Day."""
    student = (
        db.query(Student)
        .filter(Student.id == student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    _, num_days = monthrange(year, month)
    start_d = date(year, month, 1)
    end_d = date(year, month, num_days)

    att_rows = (
        db.query(StudentAttendance)
        .filter(
            StudentAttendance.student_id == student_id,
            StudentAttendance.attendance_date >= start_d,
            StudentAttendance.attendance_date <= end_d,
        )
        .all()
    )
    att_by_date = {r.attendance_date: r for r in att_rows}

    event_rows = (
        db.query(AcademicCalendarEvent)
        .filter(
            AcademicCalendarEvent.institution_id == current_user.institution_id,
            AcademicCalendarEvent.start_event_date <= end_d,
            or_(AcademicCalendarEvent.end_event_date.is_(None), AcademicCalendarEvent.end_event_date >= start_d),
        )
        .all()
    )
    events_by_date: dict[date, list[AcademicCalendarEvent]] = defaultdict(list)
    for ev in event_rows:
        event_end = ev.end_event_date or ev.start_event_date
        for event_day in (ev.start_event_date + timedelta(days=offset) for offset in range((event_end - ev.start_event_date).days + 1)):
            if start_d <= event_day <= end_d:
                events_by_date[event_day].append(ev)

    days: list[dict] = []
    for day_num in range(1, num_days + 1):
        d = date(year, month, day_num)
        att = att_by_date.get(d)
        evs = events_by_date.get(d, [])
        att_code = "P" if (att and att.status == "Present") else ("A" if att else None)
        event_codes = [e.event_code for e in evs]
        is_open_day = all(e.is_open_day for e in evs) if evs else (d.weekday() != 4)  # Friday weekend
        days.append(
            {
                "date": str(d),
                "attendance_code": att_code,
                "is_late": att.is_late if att else False,
                "event_codes": event_codes,
                "event_titles": [e.title for e in evs],
                "open_day": is_open_day,
            }
        )

    return {
        "student_id": student.id,
        "student_name": student.name,
        "year": year,
        "month": month,
        "days": days,
    }


def _resolve_employee_id(current_user: User, requested_id: int | None) -> int:
    if requested_id is not None:
        return requested_id
    if current_user.employee_profile_id is not None:
        return current_user.employee_profile_id
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="employee_id is required when user is not linked to an employee profile",
    )


@router.post("/attendance/employees/punch-in", response_model=EmployeeAttendanceOut)
def employee_punch_in(
    body: EmployeePunchRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> EmployeeAttendanceOut:
    """Employee self-check-in: My Attendance (In Time)."""
    emp_id = _resolve_employee_id(current_user, body.employee_id)
    target_date = body.attendance_date or date.today()
    now = datetime.now(UTC)

    existing = (
        db.query(EmployeeAttendance)
        .filter(
            EmployeeAttendance.institution_id == current_user.institution_id,
            EmployeeAttendance.employee_id == emp_id,
            EmployeeAttendance.attendance_date == target_date,
        )
        .first()
    )
    if existing and existing.in_time is not None:
        return EmployeeAttendanceOut.model_validate(existing)

    is_late = now.hour > 9 or (now.hour == 9 and now.minute > 15)
    if existing:
        existing.in_time = now
        existing.status = "Present"
        existing.is_late = is_late
        existing.remark = body.remark or existing.remark
        rec = existing
    else:
        rec = EmployeeAttendance(
            institution_id=current_user.institution_id,
            employee_id=emp_id,
            attendance_date=target_date,
            status="Present",
            in_time=now,
            is_late=is_late,
            remark=body.remark,
        )
        db.add(rec)

    emp = db.query(Employee).filter(Employee.id == emp_id).first()
    if emp:
        emp.work_status = "In Time"

    db.commit()
    db.refresh(rec)
    return EmployeeAttendanceOut.model_validate(rec)


@router.post("/attendance/employees/punch-out", response_model=EmployeeAttendanceOut)
def employee_punch_out(
    body: EmployeePunchRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> EmployeeAttendanceOut:
    """Employee self-check-out: My Attendance (Out Time) with worked hours calculation."""
    emp_id = _resolve_employee_id(current_user, body.employee_id)
    target_date = body.attendance_date or date.today()
    now = datetime.now(UTC)

    rec = (
        db.query(EmployeeAttendance)
        .filter(
            EmployeeAttendance.institution_id == current_user.institution_id,
            EmployeeAttendance.employee_id == emp_id,
            EmployeeAttendance.attendance_date == target_date,
        )
        .first()
    )
    if not rec or not rec.in_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot punch out before punching in",
        )

    in_dt = rec.in_time if rec.in_time.tzinfo else rec.in_time.replace(tzinfo=UTC)
    hours = max(0.0, (now - in_dt).total_seconds() / 3600.0)
    rec.out_time = now
    rec.worked_hours = Decimal(f"{hours:.2f}")
    if body.remark:
        rec.remark = body.remark

    db.commit()
    db.refresh(rec)
    return EmployeeAttendanceOut.model_validate(rec)


@router.get("/attendance/employees/daily-dashboard")
def employee_daily_dashboard(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    attendance_date: date | None = None,
) -> dict:
    """Daily employee breakdown: Present, Absent, Late, Day Off, On Duty."""
    target_date = attendance_date or date.today()
    employees = (
        db.query(Employee)
        .filter(Employee.institution_id == current_user.institution_id, Employee.is_active.is_(True))
        .all()
    )
    recs = (
        db.query(EmployeeAttendance)
        .filter(
            EmployeeAttendance.institution_id == current_user.institution_id,
            EmployeeAttendance.attendance_date == target_date,
        )
        .all()
    )
    rec_map = {r.employee_id: r for r in recs}
    present = sum(1 for r in recs if r.status == "Present")
    late = sum(1 for r in recs if r.is_late)
    day_off = sum(1 for e in employees if e.work_status == "Day Off")
    on_duty = sum(1 for e in employees if e.work_status in ("On Duty", "In Time"))
    absent = max(0, len(employees) - present - day_off)
    return {
        "date": str(target_date),
        "total_employees": len(employees),
        "present": present,
        "absent": absent,
        "late": late,
        "day_off": day_off,
        "on_duty": on_duty,
        "records": [EmployeeAttendanceOut.model_validate(rec_map[e.id]).model_dump() for e in employees if e.id in rec_map],
    }


@router.get("/attendance/employees/summary-matrix")
def employee_summary_matrix(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    start_date: date,
    end_date: date,
) -> list[dict]:
    """Summary matrix (HD, DO, Pr, Ab, Lv) + detailed daily hours per employee."""
    employees = (
        db.query(Employee)
        .filter(Employee.institution_id == current_user.institution_id, Employee.is_active.is_(True))
        .all()
    )
    recs = (
        db.query(EmployeeAttendance)
        .filter(
            EmployeeAttendance.institution_id == current_user.institution_id,
            EmployeeAttendance.attendance_date >= start_date,
            EmployeeAttendance.attendance_date <= end_date,
        )
        .all()
    )
    leaves = (
        db.query(LeaveApplication)
        .filter(
            LeaveApplication.institution_id == current_user.institution_id,
            LeaveApplication.status == "approved",
            LeaveApplication.leave_from <= end_date,
            LeaveApplication.leave_to >= start_date,
        )
        .all()
    )
    holidays = (
        db.query(AcademicCalendarEvent)
        .filter(
            AcademicCalendarEvent.institution_id == current_user.institution_id,
            AcademicCalendarEvent.event_code == "H",
            AcademicCalendarEvent.start_event_date <= end_date,
            or_(AcademicCalendarEvent.end_event_date.is_(None), AcademicCalendarEvent.end_event_date >= start_date),
        )
        .all()
    )
    holiday_count = len(holidays)
    total_days = (end_date - start_date).days + 1

    rec_by_emp: dict[int, list[EmployeeAttendance]] = defaultdict(list)
    for r in recs:
        rec_by_emp[r.employee_id].append(r)

    leave_by_emp: dict[int, int] = defaultdict(int)
    for lv in leaves:
        overlap_start = max(start_date, lv.leave_from)
        overlap_end = min(end_date, lv.leave_to)
        if overlap_end >= overlap_start:
            leave_by_emp[lv.employee_id] += (overlap_end - overlap_start).days + 1

    matrix: list[dict] = []
    for emp in employees:
        emp_recs = rec_by_emp.get(emp.id, [])
        pr = sum(1 for r in emp_recs if r.status == "Present")
        lv_days = leave_by_emp.get(emp.id, 0)
        total_hours = sum((Decimal(r.worked_hours) for r in emp_recs), Decimal("0.00"))
        ab = max(0, total_days - holiday_count - pr - lv_days)
        matrix.append(
            {
                "employee_id": emp.id,
                "employee_code": emp.employee_code,
                "name": emp.name,
                "designation": emp.designation,
                "working_days": total_days - holiday_count,
                "HD": holiday_count,
                "DO": 0,
                "Pr": pr,
                "Ab": ab,
                "Lv": lv_days,
                "total_hours": float(total_hours),
            }
        )
    return matrix


@router.post("/leaves", response_model=LeaveOut, status_code=status.HTTP_201_CREATED)
def apply_leave(
    body: LeaveCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> LeaveOut:
    """Submit an employee leave application (default Casual Leave CL)."""
    emp_id = _resolve_employee_id(current_user, body.employee_id)
    if body.leave_to < body.leave_from:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="leave_to must be >= leave_from")
    leave_days = (body.leave_to - body.leave_from).days + 1
    leave = LeaveApplication(
        institution_id=current_user.institution_id,
        employee_id=emp_id,
        leave_type=body.leave_type,
        leave_from=body.leave_from,
        leave_to=body.leave_to,
        leave_days=leave_days,
        reason=body.reason,
        status="pending",
    )
    db.add(leave)
    db.commit()
    db.refresh(leave)
    return LeaveOut.model_validate(leave)


@router.get("/leaves", response_model=list[LeaveOut])
def list_leaves(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    status_filter: str | None = None,
    employee_id: int | None = None,
) -> list[LeaveOut]:
    query = db.query(LeaveApplication).filter(
        LeaveApplication.institution_id == current_user.institution_id
    )
    if status_filter:
        query = query.filter(LeaveApplication.status == status_filter)
    if employee_id is not None:
        query = query.filter(LeaveApplication.employee_id == employee_id)
    return [LeaveOut.model_validate(r) for r in query.order_by(LeaveApplication.id.desc()).all()]


@router.post("/leaves/{leave_id}/review", response_model=LeaveOut)
def review_leave(
    leave_id: int,
    body: LeaveReview,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> LeaveOut:
    """Approve or cancel a pending leave application."""
    leave = (
        db.query(LeaveApplication)
        .filter(
            LeaveApplication.id == leave_id,
            LeaveApplication.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not leave:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave application not found")
    leave.status = body.status
    leave.reviewed_by_user_id = current_user.id
    leave.review_note = body.review_note
    db.commit()
    db.refresh(leave)
    return LeaveOut.model_validate(leave)
