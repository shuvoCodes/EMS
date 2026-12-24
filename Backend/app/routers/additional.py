"""Supplementary operational endpoints for uploads, dashboard, settings, and missing CRUD."""

from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from io import StringIO
from csv import DictReader
from hashlib import sha256
from pathlib import Path
from secrets import randbelow
from typing import Annotated, Any
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import RedirectResponse, Response, StreamingResponse
from sqlalchemy import func

from app.core.deps import ADMIN_ROLES, STAFF_ROLES, CurrentUser, DBSession, require_roles
from app.core.security import hash_password
from app.models.academic import (
    AcademicCalendarEvent,
    AcademicYear,
    AcademicGroup,
    ClassRoutine,
    Medium,
    SchoolClass,
    Section,
    Shift,
    Subject,
)
from app.models.auth_tenant import Institution, RefreshToken, User
from app.models.documents import CertificateRecord, Notice, SMSLog
from app.models.exam import Exam, ExamMark, ExamSchedule, ResultSnapshot
from app.models.finance import (
    DayBookEntry,
    FeeHead,
    LedgerAccount,
    PaymentTransaction,
    StudentFeeBill,
)
from app.models.hr import (
    Employee,
    EmployeeAttendance,
    LeaveApplication,
    PayrollRecord,
    StudentAttendance,
)
from app.models.inventory import AssetItem, InventoryItem, InventorySale
from app.models.student import AdmissionApplication, Student
from app.models.system import (
    AuditLog,
    Department,
    Designation,
    FeeStructure,
    GradingScale,
    GuardianLink,
    Holiday,
    InstitutionSetting,
    PasswordResetOTP,
    PromotionBatch,
    PublicContact,
    PushDevice,
    SMSTemplate,
)
from app.schemas.system import (
    AuditLogOut,
    ForgotPasswordRequest,
    GradingScaleIn,
    GradingScaleOut,
    GuardianLinkIn,
    HolidayIn,
    InstitutionSettingsIn,
    InstitutionSettingsOut,
    PushDeviceIn,
    ResetPasswordRequest,
    UploadOut,
)

router = APIRouter(tags=["Supplementary Operations"])
UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"


def _get_scoped(db, model, object_id: int, institution_id: int):
    obj = db.query(model).filter(
        model.id == object_id,
        model.institution_id == institution_id,
    ).first()
    if obj is None:
        raise HTTPException(status_code=404, detail=f"{model.__name__} not found")
    return obj


def _update(db, obj, data: dict[str, Any]) -> None:
    for field, value in data.items():
        if hasattr(obj, field):
            setattr(obj, field, value)
    db.commit()
    db.refresh(obj)


def _audit(db, current_user: User, action: str, entity_type: str, entity_id: int | None, details=None):
    db.add(AuditLog(
        institution_id=current_user.institution_id,
        actor_user_id=current_user.id,
        actor_name=current_user.full_name,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details,
    ))
    db.commit()


@router.post("/api/v1/uploads", response_model=UploadOut)
def upload_file(
    file: Annotated[UploadFile, File()],
    current_user: CurrentUser,
) -> UploadOut:
    """Store an image/file and return a URL suitable for photo/logo/banner fields."""
    UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
    suffix = Path(file.filename or "upload").suffix.lower()
    name = f"{uuid4().hex}{suffix}"
    destination = UPLOAD_ROOT / name
    destination.write_bytes(file.file.read())
    return UploadOut(
        url=f"/uploads/{name}",
        filename=name,
        content_type=file.content_type or "application/octet-stream",
    )


@router.get("/api/v1/dashboard/admin")
def admin_dashboard(current_user: CurrentUser, db: DBSession) -> dict[str, Any]:
    institution_id = current_user.institution_id
    today = datetime.now(UTC).date()
    return {
        "total_students": db.query(func.count(Student.id)).filter(
            Student.institution_id == institution_id,
            Student.is_active.is_(True),
        ).scalar(),
        "today_attendance": db.query(func.count(StudentAttendance.id)).filter(
            StudentAttendance.institution_id == institution_id,
            StudentAttendance.attendance_date == today,
        ).scalar(),
        "today_fee_collection": db.query(func.coalesce(func.sum(PaymentTransaction.paid_amount), 0)).filter(
            PaymentTransaction.institution_id == institution_id,
            PaymentTransaction.payment_date == today,
            PaymentTransaction.status == "Paid",
        ).scalar(),
        "total_due": db.query(func.coalesce(func.sum(StudentFeeBill.due_amount), 0)).filter(
            StudentFeeBill.institution_id == institution_id,
        ).scalar(),
        "published_notices": db.query(func.count(Notice.id)).filter(
            Notice.institution_id == institution_id,
            Notice.is_published.is_(True),
        ).scalar(),
    }


@router.get("/api/v1/audit-logs", response_model=list[AuditLogOut])
def list_audit_logs(
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    db: DBSession,
    action: str | None = None,
    limit: int = Query(100, ge=1, le=500),
) -> list[AuditLogOut]:
    query = db.query(AuditLog).filter(AuditLog.institution_id == current_user.institution_id)
    if action:
        query = query.filter(AuditLog.action == action)
    return [AuditLogOut.model_validate(r) for r in query.order_by(AuditLog.id.desc()).limit(limit)]


@router.get("/api/v1/settings", response_model=InstitutionSettingsOut)
def get_settings(current_user: CurrentUser, db: DBSession) -> InstitutionSettingsOut:
    settings = db.query(InstitutionSetting).filter(
        InstitutionSetting.institution_id == current_user.institution_id
    ).first()
    if settings is None:
        settings = InstitutionSetting(institution_id=current_user.institution_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return InstitutionSettingsOut.model_validate(settings)


@router.patch("/api/v1/settings", response_model=InstitutionSettingsOut)
def update_settings(
    body: InstitutionSettingsIn,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
    db: DBSession,
) -> InstitutionSettingsOut:
    settings = db.query(InstitutionSetting).filter(
        InstitutionSetting.institution_id == current_user.institution_id
    ).first()
    if settings is None:
        settings = InstitutionSetting(institution_id=current_user.institution_id)
        db.add(settings)
        db.flush()
    _update(db, settings, body.model_dump(exclude_unset=True))
    _audit(db, current_user, "update", "settings", settings.id)
    return InstitutionSettingsOut.model_validate(settings)


@router.post("/api/v1/auth/forgot-password")
def forgot_password(body: ForgotPasswordRequest, db: DBSession) -> dict[str, str]:
    user = db.query(User).filter(
        (User.username == body.username) | (User.email == body.username)
    ).first()
    if user:
        otp = f"{randbelow(1_000_000):06d}"
        db.add(PasswordResetOTP(
            username=user.username,
            otp_hash=sha256(otp.encode()).hexdigest(),
            expires_at=datetime.now(UTC) + timedelta(minutes=10),
        ))
        if user.phone:
            db.add(SMSLog(
                institution_id=user.institution_id,
                recipient_mobile=user.phone,
                message_text=f"Your password reset OTP is {otp}",
                category="auth",
                status="sent",
                provider="mock",
            ))
        db.commit()
    return {"message": "If the account exists, an OTP has been sent"}


@router.post("/api/v1/auth/reset-password")
def reset_password(body: ResetPasswordRequest, db: DBSession) -> dict[str, str]:
    otp_hash = sha256(body.otp.encode()).hexdigest()
    otp = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.username == body.username,
        PasswordResetOTP.otp_hash == otp_hash,
        PasswordResetOTP.consumed.is_(False),
    ).order_by(PasswordResetOTP.id.desc()).first()
    if otp is None or otp.expires_at.replace(tzinfo=UTC) < datetime.now(UTC):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    user = db.query(User).filter(User.username == body.username).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    user.hashed_password = hash_password(body.new_password)
    otp.consumed = True
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user.id,
        RefreshToken.revoked.is_(False),
    ).update({"revoked": True})
    db.commit()
    return {"message": "Password reset successfully"}


@router.get("/api/v1/auth/users/{user_id}")
def get_user(
    user_id: int,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
    db: DBSession,
) -> dict[str, Any]:
    user = _get_scoped(db, User, user_id, current_user.institution_id)
    return {
        "id": user.id,
        "institution_id": user.institution_id,
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "phone": user.phone,
        "is_active": user.is_active,
    }


@router.patch("/api/v1/auth/me")
def update_me(
    body: dict[str, Any],
    current_user: CurrentUser,
    db: DBSession,
) -> dict[str, Any]:
    allowed = {"phone", "full_name", "email"}
    _update(db, current_user, {k: v for k, v in body.items() if k in allowed})
    return {"id": current_user.id, "full_name": current_user.full_name, "phone": current_user.phone}


@router.patch("/api/v1/academic/years/{object_id}")
def patch_year(object_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, AcademicYear, object_id, current_user.institution_id)
    _update(db, obj, body)
    _audit(db, current_user, "update", "academic_year", object_id, body)
    return {"id": obj.id, **body}


@router.post("/api/v1/academic/years/{year_id}/set-current")
def set_current_year(year_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    year = _get_scoped(db, AcademicYear, year_id, current_user.institution_id)
    db.query(AcademicYear).filter(AcademicYear.institution_id == current_user.institution_id).update({"is_current": False})
    year.is_current = True
    db.commit()
    _audit(db, current_user, "set_current", "academic_year", year_id)
    return {"id": year.id, "is_current": True}


@router.patch("/api/v1/academic/{resource}/{object_id}")
def patch_academic_taxonomy(
    resource: str,
    object_id: int,
    body: dict[str, Any],
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
    db: DBSession,
):
    models = {
        "classes": SchoolClass,
        "sections": Section,
        "subjects": Subject,
        "mediums": Medium,
        "shifts": Shift,
        "groups": AcademicGroup,
    }
    model = models.get(resource)
    if model is None:
        raise HTTPException(status_code=404, detail="Resource not found")
    obj = _get_scoped(db, model, object_id, current_user.institution_id)
    _update(db, obj, body)
    _audit(db, current_user, "update", resource, object_id, body)
    return {"id": obj.id, **body}


@router.patch("/api/v1/academic/routines/{object_id}")
def patch_routine(object_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, ClassRoutine, object_id, current_user.institution_id)
    _update(db, obj, body)
    return {"id": obj.id, **body}


@router.delete("/api/v1/academic/routines/{object_id}")
def delete_routine(object_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, ClassRoutine, object_id, current_user.institution_id)
    db.delete(obj)
    db.commit()
    return {"message": "Routine deleted"}


@router.patch("/api/v1/academic/calendar-events/{object_id}")
def patch_event(object_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, AcademicCalendarEvent, object_id, current_user.institution_id)
    _update(db, obj, body)
    return {"id": obj.id, **body}


@router.delete("/api/v1/academic/calendar-events/{object_id}")
def delete_event(object_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, AcademicCalendarEvent, object_id, current_user.institution_id)
    db.delete(obj)
    db.commit()
    return {"message": "Event deleted"}


@router.get("/api/v1/admissions/{application_id}")
def get_admission(application_id: int, current_user: CurrentUser, db: DBSession):
    app_row = _get_scoped(db, AdmissionApplication, application_id, current_user.institution_id)
    return {"id": app_row.id, "application_no": app_row.application_no, "status": app_row.status,
            "student_name": app_row.student_name, "mobile": app_row.mobile, "remarks": app_row.remarks}


@router.patch("/api/v1/admissions/{application_id}")
def patch_admission(application_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    app_row = _get_scoped(db, AdmissionApplication, application_id, current_user.institution_id)
    _update(db, app_row, body)
    return {"id": app_row.id, **body}


@router.post("/api/v1/public/{institution_code}/admissions")
def public_admission(institution_code: str, body: dict[str, Any], db: DBSession):
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if inst is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    app_row = AdmissionApplication(institution_id=inst.id, application_no=f"ADM-{uuid4().hex[:8].upper()}",
                                  status="pending", **body)
    db.add(app_row)
    db.commit()
    return {"application_no": app_row.application_no}


@router.get("/api/v1/attendance/students")
def get_student_attendance(
    class_id: int,
    current_user: CurrentUser,
    db: DBSession,
    section_id: int | None = None,
    date_value: datetime | None = Query(None, alias="date"),
):
    query = db.query(StudentAttendance).filter(
        StudentAttendance.institution_id == current_user.institution_id,
        StudentAttendance.class_id == class_id,
    )
    if section_id is not None:
        query = query.filter(StudentAttendance.section_id == section_id)
    if date_value is not None:
        query = query.filter(StudentAttendance.attendance_date == date_value.date())
    return [{"id": r.id, "student_id": r.student_id, "status": r.status,
             "attendance_date": r.attendance_date} for r in query.all()]


@router.get("/api/v1/attendance/students/{student_id}/report")
def attendance_report(student_id: int, start: datetime, end: datetime, current_user: CurrentUser, db: DBSession):
    rows = db.query(StudentAttendance).filter(
        StudentAttendance.institution_id == current_user.institution_id,
        StudentAttendance.student_id == student_id,
        StudentAttendance.attendance_date.between(start.date(), end.date()),
    ).all()
    return {"student_id": student_id, "total": len(rows),
            "present": sum(r.status == "Present" for r in rows),
            "absent": sum(r.status == "Absent" for r in rows)}


@router.get("/api/v1/attendance/employees/me")
def my_attendance(current_user: CurrentUser, db: DBSession):
    if current_user.employee_profile_id is None:
        raise HTTPException(status_code=404, detail="Employee profile not linked")
    rows = db.query(EmployeeAttendance).filter(
        EmployeeAttendance.institution_id == current_user.institution_id,
        EmployeeAttendance.employee_id == current_user.employee_profile_id,
    ).order_by(EmployeeAttendance.attendance_date.desc()).limit(100).all()
    return [{"id": r.id, "attendance_date": r.attendance_date, "status": r.status,
             "in_time": r.in_time, "out_time": r.out_time} for r in rows]


@router.patch("/api/v1/attendance/employees/{object_id}")
def patch_employee_attendance(object_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, EmployeeAttendance, object_id, current_user.institution_id)
    _update(db, obj, body)
    return {"id": obj.id, **body}


@router.post("/api/v1/leaves/{leave_id}/cancel")
def cancel_leave(leave_id: int, current_user: CurrentUser, db: DBSession):
    leave = _get_scoped(db, LeaveApplication, leave_id, current_user.institution_id)
    if leave.status != "pending":
        raise HTTPException(status_code=409, detail="Only pending leave can be cancelled")
    leave.status = "cancelled"
    db.commit()
    return {"id": leave.id, "status": leave.status}


@router.patch("/api/v1/exams/{exam_id}")
def patch_exam(exam_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, Exam, exam_id, current_user.institution_id)
    _update(db, obj, body)
    _audit(db, current_user, "update", "exam", exam_id, body)
    return {"id": obj.id, **body}


@router.patch("/api/v1/exams/schedules/{schedule_id}")
def patch_schedule(schedule_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, ExamSchedule, schedule_id, current_user.institution_id)
    _update(db, obj, body)
    return {"id": obj.id, **body}


@router.delete("/api/v1/exams/schedules/{schedule_id}")
def delete_schedule(schedule_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    obj = _get_scoped(db, ExamSchedule, schedule_id, current_user.institution_id)
    db.delete(obj)
    db.commit()
    return {"message": "Schedule deleted"}


@router.get("/api/v1/exams/{exam_id}/marks")
def get_marks(exam_id: int, current_user: CurrentUser, db: DBSession,
              class_id: int | None = None, subject_id: int | None = None):
    exam = _get_scoped(db, Exam, exam_id, current_user.institution_id)
    query = db.query(ExamMark).filter(ExamMark.exam_id == exam.id)
    if subject_id is not None:
        query = query.filter(ExamMark.subject_id == subject_id)
    if class_id is not None:
        query = query.join(Student, ExamMark.student_id == Student.id).filter(Student.class_id == class_id)
    return [{"id": r.id, "student_id": r.student_id, "subject_id": r.subject_id,
             "total_obtained": r.total_obtained, "is_absent": r.is_absent} for r in query.all()]


@router.get("/api/v1/exams/grading-scales", response_model=list[GradingScaleOut])
def get_grading_scales(current_user: CurrentUser, db: DBSession):
    rows = db.query(GradingScale).filter(
        GradingScale.institution_id == current_user.institution_id
    ).order_by(GradingScale.id.asc()).all()
    return [GradingScaleOut.model_validate(r) for r in rows]


@router.post("/api/v1/exams/grading-scales", response_model=GradingScaleOut)
def create_grading_scale(body: GradingScaleIn, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = GradingScale(institution_id=current_user.institution_id, **body.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return GradingScaleOut.model_validate(row)


@router.patch("/api/v1/exams/grading-scales/{scale_id}", response_model=GradingScaleOut)
def patch_grading_scale(scale_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, GradingScale, scale_id, current_user.institution_id)
    _update(db, row, body)
    return GradingScaleOut.model_validate(row)


@router.post("/api/v1/exams/{exam_id}/unpublish")
def unpublish_exam(exam_id: int,
                   current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
                   db: DBSession,
                   class_id: int | None = None):
    exam = _get_scoped(db, Exam, exam_id, current_user.institution_id)
    exam.is_published = False
    exam.published_at = None
    query = db.query(ResultSnapshot).filter(ResultSnapshot.exam_id == exam.id)
    if class_id is not None:
        query = query.filter(ResultSnapshot.class_id == class_id)
    query.delete(synchronize_session=False)
    db.commit()
    _audit(db, current_user, "unpublish", "exam", exam_id, {"class_id": class_id})
    return {"id": exam.id, "is_published": False}


@router.get("/api/v1/payments")
def list_payments(current_user: CurrentUser, db: DBSession,
                  status_filter: str | None = None, limit: int = Query(50, ge=1, le=200),
                  offset: int = Query(0, ge=0)):
    query = db.query(PaymentTransaction).filter(PaymentTransaction.institution_id == current_user.institution_id)
    if status_filter:
        query = query.filter(PaymentTransaction.status == status_filter)
    total = query.count()
    rows = query.order_by(PaymentTransaction.id.desc()).limit(limit).offset(offset).all()
    return {"items": [{"id": r.id, "student_id": r.student_id, "paid_amount": r.paid_amount,
                       "status": r.status, "payment_date": r.payment_date} for r in rows],
            "total": total, "limit": limit, "offset": offset}


@router.get("/api/v1/payments/{payment_id}")
def get_payment(payment_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, PaymentTransaction, payment_id, current_user.institution_id)
    return {"id": row.id, "student_id": row.student_id, "fee_bill_id": row.fee_bill_id,
            "paid_amount": row.paid_amount, "status": row.status, "slip_no": row.slip_no,
            "gateway_trx_id": row.gateway_trx_id, "payment_date": row.payment_date}


@router.post("/api/v1/payments/{payment_id}/cancel")
def cancel_payment(payment_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, PaymentTransaction, payment_id, current_user.institution_id)
    if row.status == "Cancelled":
        raise HTTPException(status_code=409, detail="Payment already cancelled")
    row.status = "Cancelled"
    if row.fee_bill_id:
        bill = db.query(StudentFeeBill).filter(StudentFeeBill.id == row.fee_bill_id).first()
        if bill:
            bill.paid_amount -= row.paid_amount
            bill.due_amount += row.paid_amount
            bill.status = "unpaid"
    db.commit()
    _audit(db, current_user, "cancel", "payment", payment_id)
    return {"id": row.id, "status": row.status}


@router.get("/api/v1/fees/bills/{bill_id}")
def get_bill(bill_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, StudentFeeBill, bill_id, current_user.institution_id)
    return {"id": row.id, "student_id": row.student_id, "fee_amount": row.fee_amount,
            "paid_amount": row.paid_amount, "due_amount": row.due_amount, "status": row.status}


@router.post("/api/v1/fees/bills/{bill_id}/cancel")
def cancel_bill(bill_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, StudentFeeBill, bill_id, current_user.institution_id)
    if row.paid_amount > 0:
        raise HTTPException(status_code=409, detail="Paid bill cannot be cancelled")
    row.status = "cancelled"
    db.commit()
    return {"id": row.id, "status": row.status}


@router.get("/api/v1/fees/heads/{head_id}")
def get_fee_head(head_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, FeeHead, head_id, current_user.institution_id)
    return {"id": row.id, "name": row.name, "code": row.code,
            "default_amount": row.default_amount, "is_monthly": row.is_monthly}


@router.patch("/api/v1/fees/heads/{head_id}")
def patch_fee_head(head_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, FeeHead, head_id, current_user.institution_id)
    _update(db, row, body)
    return {"id": row.id, **body}


@router.get("/api/v1/payments/online/{inv_no}/status")
def online_status(inv_no: str, current_user: CurrentUser, db: DBSession):
    row = db.query(PaymentTransaction).filter(
        PaymentTransaction.institution_id == current_user.institution_id,
        PaymentTransaction.inv_no == inv_no,
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Payment not found")
    return {"inv_no": inv_no, "status": row.status, "gateway_trx_id": row.gateway_trx_id}


@router.get("/api/v1/payments/online/success")
def online_success(inv_no: str):
    return RedirectResponse(url=f"/payments?inv_no={inv_no}&status=success")


@router.get("/api/v1/payments/online/fail")
def online_fail(inv_no: str):
    return RedirectResponse(url=f"/payments?inv_no={inv_no}&status=failed")


@router.get("/api/v1/payments/online/cancel")
def online_cancel(inv_no: str):
    return RedirectResponse(url=f"/payments?inv_no={inv_no}&status=cancelled")


@router.get("/api/v1/accounts/vouchers")
def list_vouchers(current_user: CurrentUser, db: DBSession,
                  limit: int = Query(50, ge=1, le=200), offset: int = Query(0, ge=0)):
    query = db.query(DayBookEntry).filter(DayBookEntry.institution_id == current_user.institution_id)
    total = query.count()
    rows = query.order_by(DayBookEntry.id.desc()).limit(limit).offset(offset).all()
    return {"items": [{"id": r.id, "voucher_no": r.voucher_no, "entry_date": r.entry_date,
                       "entry_type": r.entry_type, "debit_amount": r.debit_amount,
                       "credit_amount": r.credit_amount} for r in rows],
            "total": total, "limit": limit, "offset": offset}


@router.get("/api/v1/accounts/vouchers/{voucher_id}")
def get_voucher(voucher_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, DayBookEntry, voucher_id, current_user.institution_id)
    return {"id": row.id, "voucher_no": row.voucher_no, "entry_date": row.entry_date,
            "entry_type": row.entry_type, "description": row.description,
            "debit_amount": row.debit_amount, "credit_amount": row.credit_amount}


@router.post("/api/v1/accounts/vouchers/{voucher_id}/cancel")
def cancel_voucher(voucher_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, DayBookEntry, voucher_id, current_user.institution_id)
    row.entry_type = "Cancelled"
    db.commit()
    _audit(db, current_user, "cancel", "voucher", voucher_id)
    return {"id": row.id, "entry_type": row.entry_type}


@router.get("/api/v1/accounts/ledger-accounts/{account_id}")
def get_ledger_account(account_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, LedgerAccount, account_id, current_user.institution_id)
    return {"id": row.id, "name": row.name, "account_type": row.account_type,
            "current_balance": row.current_balance, "is_active": row.is_active}


@router.get("/api/v1/accounts/ledger-accounts/{account_id}/statement")
def ledger_statement(account_id: int, current_user: CurrentUser, db: DBSession):
    _get_scoped(db, LedgerAccount, account_id, current_user.institution_id)
    rows = db.query(DayBookEntry).filter(
        DayBookEntry.institution_id == current_user.institution_id,
        DayBookEntry.ledger_account_id == account_id,
    ).order_by(DayBookEntry.entry_date.asc()).all()
    return [{"id": r.id, "entry_date": r.entry_date, "voucher_no": r.voucher_no,
             "debit_amount": r.debit_amount, "credit_amount": r.credit_amount,
             "description": r.description} for r in rows]


@router.patch("/api/v1/accounts/ledger-accounts/{account_id}")
def patch_ledger_account(account_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, LedgerAccount, account_id, current_user.institution_id)
    _update(db, row, body)
    return {"id": row.id, **body}


@router.patch("/api/v1/hr/employees/{employee_id}")
def patch_employee(employee_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, Employee, employee_id, current_user.institution_id)
    _update(db, row, body)
    _audit(db, current_user, "update", "employee", employee_id, body)
    return {"id": row.id, **body}


@router.get("/api/v1/hr/payroll/{payroll_id}")
def get_payroll(payroll_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, PayrollRecord, payroll_id, current_user.institution_id)
    return {"id": row.id, "employee_id": row.employee_id, "salary_year": row.salary_year,
            "salary_month": row.salary_month, "basic_salary": row.basic_salary,
            "allowances": row.allowances, "deductions": row.deductions,
            "net_salary": row.net_salary, "status": row.status}


@router.patch("/api/v1/hr/payroll/{payroll_id}")
def patch_payroll(payroll_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, PayrollRecord, payroll_id, current_user.institution_id)
    if row.status == "paid":
        raise HTTPException(status_code=409, detail="Paid payroll cannot be edited")
    _update(db, row, body)
    row.net_salary = row.basic_salary + row.allowances - row.deductions
    db.commit()
    return {"id": row.id, "net_salary": row.net_salary}


@router.get("/api/v1/hr/payroll/{payroll_id}/payslip/pdf")
def payroll_payslip(payroll_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, PayrollRecord, payroll_id, current_user.institution_id)
    employee = _get_scoped(db, Employee, row.employee_id, current_user.institution_id)
    from io import BytesIO
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    output = BytesIO()
    pdf = canvas.Canvas(output, pagesize=A4)
    pdf.drawString(40, 800, "PAYSLIP")
    pdf.drawString(40, 760, f"Employee: {employee.name}")
    pdf.drawString(40, 740, f"Period: {row.salary_month}/{row.salary_year}")
    pdf.drawString(40, 720, f"Net Salary: {row.net_salary}")
    pdf.save()
    return Response(content=output.getvalue(), media_type="application/pdf")


@router.get("/api/v1/inventory/items/{item_id}")
def get_inventory_item(item_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, InventoryItem, item_id, current_user.institution_id)
    return {"id": row.id, "sku": row.sku, "name": row.name, "stock_quantity": row.stock_quantity,
            "reorder_level": row.reorder_level, "unit_price": row.unit_price}


@router.patch("/api/v1/inventory/items/{item_id}")
def patch_inventory_item(item_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, InventoryItem, item_id, current_user.institution_id)
    _update(db, row, body)
    return {"id": row.id, **body}


@router.post("/api/v1/inventory/items/{item_id}/stock-in")
def stock_in(item_id: int,
             current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
             db: DBSession,
             quantity: int = Query(..., gt=0)):
    row = _get_scoped(db, InventoryItem, item_id, current_user.institution_id)
    row.stock_quantity += quantity
    db.commit()
    _audit(db, current_user, "stock_in", "inventory_item", item_id, {"quantity": quantity})
    return {"id": row.id, "stock_quantity": row.stock_quantity}


@router.get("/api/v1/inventory/sales")
def list_inventory_sales(current_user: CurrentUser, db: DBSession,
                         limit: int = Query(50, ge=1, le=200), offset: int = Query(0, ge=0)):
    query = db.query(InventorySale).filter(InventorySale.institution_id == current_user.institution_id)
    total = query.count()
    rows = query.order_by(InventorySale.id.desc()).limit(limit).offset(offset).all()
    return {"items": [{"id": r.id, "item_id": r.item_id, "quantity": r.quantity,
                       "total_amount": r.total_amount, "sale_date": r.sale_date} for r in rows],
            "total": total, "limit": limit, "offset": offset}


@router.get("/api/v1/inventory/sales/{sale_id}")
def get_inventory_sale(sale_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, InventorySale, sale_id, current_user.institution_id)
    return {"id": row.id, "item_id": row.item_id, "buyer_name": row.buyer_name,
            "quantity": row.quantity, "total_amount": row.total_amount}


@router.get("/api/v1/notices/{notice_id}")
def get_notice(notice_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, Notice, notice_id, current_user.institution_id)
    return {"id": row.id, "title": row.title, "content": row.content,
            "is_published": row.is_published, "target_audience": row.target_audience}


@router.patch("/api/v1/notices/{notice_id}")
def patch_notice(notice_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, Notice, notice_id, current_user.institution_id)
    _update(db, row, body)
    return {"id": row.id, **body}


@router.get("/api/v1/sms/balance")
def sms_balance(current_user: CurrentUser, db: DBSession):
    settings = db.query(InstitutionSetting).filter(
        InstitutionSetting.institution_id == current_user.institution_id
    ).first()
    config = settings.sms_config if settings else {}
    return {"balance": (config or {}).get("balance", 0), "currency": "BDT"}


@router.get("/api/v1/institutions")
def list_institutions(current_user: Annotated[User, Depends(require_roles("super_admin"))], db: DBSession):
    rows = db.query(Institution).order_by(Institution.id.asc()).all()
    return [{"id": r.id, "name": r.name, "code": r.code, "is_active": r.is_active} for r in rows]


@router.patch("/api/v1/institutions/{institution_id}")
def patch_institution(institution_id: int, body: dict[str, Any], current_user: Annotated[User, Depends(require_roles("super_admin"))], db: DBSession):
    row = db.query(Institution).filter(Institution.id == institution_id).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    _update(db, row, body)
    return {"id": row.id, **body}


@router.post("/api/v1/mobile/devices")
def register_device(body: PushDeviceIn, current_user: CurrentUser, db: DBSession):
    existing = db.query(PushDevice).filter(PushDevice.token == body.token).first()
    if existing:
        existing.platform = body.platform
        existing.user_id = current_user.id
        db.commit()
        return {"id": existing.id, "token": existing.token}
    row = PushDevice(institution_id=current_user.institution_id, user_id=current_user.id, **body.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "token": row.token}


@router.get("/api/v1/mobile/student/routine")
def mobile_student_routine(current_user: CurrentUser, db: DBSession):
    if current_user.student_profile_id is None:
        raise HTTPException(status_code=404, detail="Student profile not linked")
    student = _get_scoped(db, Student, current_user.student_profile_id, current_user.institution_id)
    rows = db.query(ClassRoutine).filter(
        ClassRoutine.institution_id == current_user.institution_id,
        ClassRoutine.class_id == student.class_id,
    ).all()
    return [{"id": r.id, "day_of_week": r.day_of_week, "period_no": r.period_no,
             "start_time": r.start_time, "end_time": r.end_time, "subject_id": r.subject_id} for r in rows]


@router.get("/api/v1/mobile/student/attendance")
def mobile_student_attendance(current_user: CurrentUser, db: DBSession):
    if current_user.student_profile_id is None:
        raise HTTPException(status_code=404, detail="Student profile not linked")
    rows = db.query(StudentAttendance).filter(
        StudentAttendance.institution_id == current_user.institution_id,
        StudentAttendance.student_id == current_user.student_profile_id,
    ).order_by(StudentAttendance.attendance_date.desc()).limit(100).all()
    return [{"id": r.id, "attendance_date": r.attendance_date, "status": r.status} for r in rows]


@router.get("/api/v1/mobile/student/results")
def mobile_student_results(current_user: CurrentUser, db: DBSession):
    if current_user.student_profile_id is None:
        raise HTTPException(status_code=404, detail="Student profile not linked")
    rows = db.query(ResultSnapshot).filter(ResultSnapshot.student_id == current_user.student_profile_id).all()
    return [{"id": r.id, "exam_id": r.exam_id, "gpa": r.gpa,
             "letter_grade": r.letter_grade, "is_passed": r.is_passed} for r in rows]


@router.get("/api/v1/mobile/student/fees")
def mobile_student_fees(current_user: CurrentUser, db: DBSession):
    if current_user.student_profile_id is None:
        raise HTTPException(status_code=404, detail="Student profile not linked")
    rows = db.query(StudentFeeBill).filter(
        StudentFeeBill.institution_id == current_user.institution_id,
        StudentFeeBill.student_id == current_user.student_profile_id,
    ).all()
    return [{"id": r.id, "billing_label": r.billing_label, "due_amount": r.due_amount,
             "status": r.status} for r in rows]


@router.get("/api/v1/mobile/student/notices")
def mobile_student_notices(current_user: CurrentUser, db: DBSession):
    rows = db.query(Notice).filter(
        Notice.institution_id == current_user.institution_id,
        Notice.is_published.is_(True),
    ).order_by(Notice.published_at.desc()).limit(50).all()
    return [{"id": r.id, "title": r.title, "content": r.content} for r in rows]


@router.get("/api/v1/mobile/teacher/classes")
def mobile_teacher_classes(current_user: CurrentUser, db: DBSession):
    if current_user.employee_profile_id is None:
        raise HTTPException(status_code=404, detail="Employee profile not linked")
    rows = db.query(ClassRoutine).filter(
        ClassRoutine.institution_id == current_user.institution_id,
        ClassRoutine.teacher_employee_id == current_user.employee_profile_id,
    ).all()
    return [{"id": r.id, "class_id": r.class_id, "section_id": r.section_id,
             "day_of_week": r.day_of_week, "subject_id": r.subject_id} for r in rows]


@router.get("/api/v1/mobile/teacher/routine")
def mobile_teacher_routine(current_user: CurrentUser, db: DBSession):
    return mobile_teacher_classes(current_user, db)


@router.get("/api/v1/mobile/app-version")
def mobile_app_version():
    return {"latest_version": "1.0.0", "minimum_version": "1.0.0", "force_update": False}


@router.patch("/api/v1/mobile/me")
def mobile_update_me(body: dict[str, Any], current_user: CurrentUser, db: DBSession):
    allowed = {"phone", "full_name", "email"}
    _update(db, current_user, {k: v for k, v in body.items() if k in allowed})
    return {"id": current_user.id, "full_name": current_user.full_name, "phone": current_user.phone}


@router.get("/api/v1/academic/routines/teacher/{employee_id}")
def teacher_routine(employee_id: int, current_user: CurrentUser, db: DBSession):
    rows = db.query(ClassRoutine).filter(
        ClassRoutine.institution_id == current_user.institution_id,
        ClassRoutine.teacher_employee_id == employee_id,
    ).all()
    return [{"id": r.id, "day_of_week": r.day_of_week, "period_no": r.period_no,
             "class_id": r.class_id, "subject_id": r.subject_id,
             "start_time": r.start_time, "end_time": r.end_time} for r in rows]


@router.get("/api/v1/academic/auto-promote/batches")
def promotion_batches(current_user: CurrentUser, db: DBSession):
    rows = db.query(PromotionBatch).filter(
        PromotionBatch.institution_id == current_user.institution_id
    ).order_by(PromotionBatch.id.desc()).all()
    return [{"id": r.id, "source_class_id": r.source_class_id,
             "target_class_id": r.target_class_id, "rolled_back": r.rolled_back} for r in rows]


@router.post("/api/v1/academic/auto-promote/{batch_id}/rollback")
def rollback_promotion(batch_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    batch = _get_scoped(db, PromotionBatch, batch_id, current_user.institution_id)
    if batch.rolled_back:
        raise HTTPException(status_code=409, detail="Batch already rolled back")
    for student_id in batch.student_ids or []:
        student = db.query(Student).filter(
            Student.id == student_id,
            Student.institution_id == current_user.institution_id,
        ).first()
        if student:
            student.academic_year_id = batch.source_academic_year_id
            student.class_id = batch.source_class_id
    batch.rolled_back = True
    db.commit()
    return {"id": batch.id, "rolled_back": True}


@router.get("/api/v1/students/{student_id}/guardians")
def get_guardians(student_id: int, current_user: CurrentUser, db: DBSession):
    _get_scoped(db, Student, student_id, current_user.institution_id)
    rows = db.query(GuardianLink).filter(
        GuardianLink.institution_id == current_user.institution_id,
        GuardianLink.student_id == student_id,
    ).all()
    return [{"id": r.id, "guardian_user_id": r.guardian_user_id,
             "relationship": r.relationship} for r in rows]


@router.post("/api/v1/students/{student_id}/guardians")
def add_guardian(student_id: int, body: GuardianLinkIn,
                 current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    _get_scoped(db, Student, student_id, current_user.institution_id)
    guardian = _get_scoped(db, User, body.guardian_user_id, current_user.institution_id)
    row = GuardianLink(institution_id=current_user.institution_id, student_id=student_id,
                       guardian_user_id=guardian.id, relationship=body.relationship)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "guardian_user_id": row.guardian_user_id}


@router.post("/api/v1/students/{student_id}/transfer")
def transfer_student(student_id: int, body: dict[str, Any],
                     current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    student = _get_scoped(db, Student, student_id, current_user.institution_id)
    allowed = {"class_id", "section_id", "academic_year_id", "is_active"}
    _update(db, student, {k: v for k, v in body.items() if k in allowed})
    _audit(db, current_user, "transfer", "student", student_id, body)
    return {"id": student.id, "class_id": student.class_id, "section_id": student.section_id}


@router.post("/api/v1/students/import")
def import_students(file: Annotated[UploadFile, File()],
                    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    rows = list(DictReader(StringIO(file.file.read().decode("utf-8-sig"))))
    created = 0
    for row in rows:
        data = {
            "student_code": row.get("student_code") or f"IMP-{uuid4().hex[:8].upper()}",
            "class_roll": int(row["class_roll"]),
            "name": row["name"],
            "father_name": row.get("father_name", ""),
            "mother_name": row.get("mother_name", ""),
            "mobile": row.get("mobile", ""),
            "academic_year_id": int(row["academic_year_id"]),
            "class_id": int(row["class_id"]),
        }
        db.add(Student(institution_id=current_user.institution_id, **data))
        created += 1
    db.commit()
    return {"created": created}


@router.get("/api/v1/students/export")
def export_students(current_user: CurrentUser, db: DBSession):
    rows = db.query(Student).filter(Student.institution_id == current_user.institution_id).all()
    output = StringIO()
    writer = __import__("csv").writer(output)
    writer.writerow(["student_code", "name", "class_roll", "mobile", "class_id"])
    for row in rows:
        writer.writerow([row.student_code, row.name, row.class_roll, row.mobile, row.class_id])
    return StreamingResponse(iter([output.getvalue()]), media_type="text/csv",
                             headers={"Content-Disposition": "attachment; filename=students.csv"})


@router.get("/api/v1/leaves/{leave_id}")
def get_leave(leave_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, LeaveApplication, leave_id, current_user.institution_id)
    return {"id": row.id, "employee_id": row.employee_id, "leave_type": row.leave_type,
            "leave_from": row.leave_from, "leave_to": row.leave_to,
            "leave_days": row.leave_days, "status": row.status, "reason": row.reason}


@router.get("/api/v1/leaves/balance")
def leave_balance(employee_id: int, current_user: CurrentUser, db: DBSession):
    approved = db.query(func.coalesce(func.sum(LeaveApplication.leave_days), 0)).filter(
        LeaveApplication.institution_id == current_user.institution_id,
        LeaveApplication.employee_id == employee_id,
        LeaveApplication.status == "approved",
    ).scalar()
    return {"employee_id": employee_id, "annual_allowance": 30, "used": approved,
            "remaining": max(0, 30 - approved)}


@router.get("/api/v1/attendance/employees/holidays")
def get_holidays(current_user: CurrentUser, db: DBSession):
    rows = db.query(Holiday).filter(Holiday.institution_id == current_user.institution_id).all()
    return [{"id": r.id, "holiday_date": r.holiday_date,
             "name": r.name, "is_weekly_off": r.is_weekly_off} for r in rows]


@router.post("/api/v1/attendance/employees/holidays")
def create_holiday(body: HolidayIn,
                   current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = Holiday(institution_id=current_user.institution_id, **body.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "holiday_date": row.holiday_date, "name": row.name}


@router.get("/api/v1/exams/{exam_id}/results/{student_id}")
def get_exam_result(exam_id: int, student_id: int, current_user: CurrentUser, db: DBSession):
    _get_scoped(db, Exam, exam_id, current_user.institution_id)
    row = db.query(ResultSnapshot).filter(
        ResultSnapshot.exam_id == exam_id,
        ResultSnapshot.student_id == student_id,
    ).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Result not found")
    return {"id": row.id, "exam_id": row.exam_id, "student_id": row.student_id,
            "gpa": row.gpa, "letter_grade": row.letter_grade, "is_passed": row.is_passed}


@router.get("/api/v1/students/{student_id}/results")
def get_student_results(student_id: int, current_user: CurrentUser, db: DBSession):
    _get_scoped(db, Student, student_id, current_user.institution_id)
    rows = db.query(ResultSnapshot).filter(ResultSnapshot.student_id == student_id).all()
    return [{"id": r.id, "exam_id": r.exam_id, "gpa": r.gpa,
             "letter_grade": r.letter_grade, "is_passed": r.is_passed} for r in rows]


@router.get("/api/v1/fees/reports/due-list")
def due_list(current_user: CurrentUser, db: DBSession,
             class_id: int | None = None, month: int | None = None):
    query = db.query(StudentFeeBill).filter(
        StudentFeeBill.institution_id == current_user.institution_id,
        StudentFeeBill.due_amount > 0,
    )
    if month is not None:
        query = query.filter(StudentFeeBill.billing_month == month)
    if class_id is not None:
        query = query.join(Student, StudentFeeBill.student_id == Student.id).filter(Student.class_id == class_id)
    return [{"id": r.id, "student_id": r.student_id, "billing_label": r.billing_label,
             "due_amount": r.due_amount} for r in query.all()]


@router.get("/api/v1/students/{student_id}/fee-statement")
def fee_statement(student_id: int, current_user: CurrentUser, db: DBSession):
    _get_scoped(db, Student, student_id, current_user.institution_id)
    rows = db.query(StudentFeeBill).filter(
        StudentFeeBill.institution_id == current_user.institution_id,
        StudentFeeBill.student_id == student_id,
    ).all()
    return [{"id": r.id, "billing_label": r.billing_label, "fee_amount": r.fee_amount,
             "paid_amount": r.paid_amount, "due_amount": r.due_amount,
             "status": r.status} for r in rows]


@router.get("/api/v1/fees/structures")
def get_fee_structures(current_user: CurrentUser, db: DBSession,
                       class_id: int | None = None):
    query = db.query(FeeStructure).filter(FeeStructure.institution_id == current_user.institution_id)
    if class_id is not None:
        query = query.filter(FeeStructure.class_id == class_id)
    return [{"id": r.id, "class_id": r.class_id, "fee_head_id": r.fee_head_id,
             "amount": r.amount, "billing_month": r.billing_month} for r in query.all()]


@router.post("/api/v1/fees/structures")
def create_fee_structure(body: dict[str, Any],
                         current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = FeeStructure(institution_id=current_user.institution_id,
                       class_id=int(body["class_id"]), fee_head_id=int(body["fee_head_id"]),
                       amount=Decimal(str(body["amount"])), billing_month=body.get("billing_month"))
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "amount": row.amount}


@router.get("/api/v1/accounts/summary")
def account_summary(current_user: CurrentUser, db: DBSession):
    income = db.query(func.coalesce(func.sum(DayBookEntry.debit_amount), 0)).filter(
        DayBookEntry.institution_id == current_user.institution_id,
        DayBookEntry.entry_type == "Cash Receipt",
    ).scalar()
    expense = db.query(func.coalesce(func.sum(DayBookEntry.credit_amount), 0)).filter(
        DayBookEntry.institution_id == current_user.institution_id,
        DayBookEntry.entry_type == "Expense",
    ).scalar()
    return {"income": income, "expense": expense, "trial_balance": income - expense}


@router.post("/api/v1/accounts/day-book/close")
def close_day_book(body: dict[str, Any],
                   current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    _audit(db, current_user, "close", "day_book", None, body)
    return {"message": "Day book closed", "date": body.get("entry_date")}


@router.get("/api/v1/accounts/day-book/pdf")
def day_book_pdf(current_user: CurrentUser, db: DBSession):
    rows = db.query(DayBookEntry).filter(
        DayBookEntry.institution_id == current_user.institution_id
    ).order_by(DayBookEntry.entry_date.desc()).limit(500).all()
    from io import BytesIO
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    output = BytesIO()
    pdf = canvas.Canvas(output, pagesize=A4)
    pdf.drawString(40, 800, "DAY BOOK")
    y = 760
    for row in rows:
        pdf.drawString(40, y, f"{row.entry_date} {row.voucher_no} {row.entry_type} "
                       f"{row.debit_amount}/{row.credit_amount}")
        y -= 18
        if y < 40:
            pdf.showPage()
            y = 800
    pdf.save()
    return Response(content=output.getvalue(), media_type="application/pdf")


@router.get("/api/v1/hr/designations")
def get_designations(current_user: CurrentUser, db: DBSession):
    rows = db.query(Designation).filter(Designation.institution_id == current_user.institution_id).all()
    return [{"id": r.id, "name": r.name} for r in rows]


@router.post("/api/v1/hr/designations")
def create_designation(body: dict[str, Any],
                       current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = Designation(institution_id=current_user.institution_id, name=body["name"])
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "name": row.name}


@router.get("/api/v1/hr/departments")
def get_departments(current_user: CurrentUser, db: DBSession):
    rows = db.query(Department).filter(Department.institution_id == current_user.institution_id).all()
    return [{"id": r.id, "name": r.name} for r in rows]


@router.post("/api/v1/hr/departments")
def create_department(body: dict[str, Any],
                      current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = Department(institution_id=current_user.institution_id, name=body["name"])
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "name": row.name}


@router.get("/api/v1/inventory/items/low-stock")
def low_stock(current_user: CurrentUser, db: DBSession):
    rows = db.query(InventoryItem).filter(
        InventoryItem.institution_id == current_user.institution_id,
        InventoryItem.stock_quantity <= InventoryItem.reorder_level,
    ).all()
    return [{"id": r.id, "name": r.name, "stock_quantity": r.stock_quantity,
             "reorder_level": r.reorder_level} for r in rows]


@router.post("/api/v1/inventory/sales/{sale_id}/return")
def return_sale(sale_id: int, current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    sale = _get_scoped(db, InventorySale, sale_id, current_user.institution_id)
    item = _get_scoped(db, InventoryItem, sale.item_id, current_user.institution_id)
    item.stock_quantity += sale.quantity
    sale.day_book_head = "Inventory Sale Return"
    db.commit()
    return {"id": sale.id, "status": "returned"}


@router.get("/api/v1/assets/{asset_id}")
def get_asset(asset_id: int, current_user: CurrentUser, db: DBSession):
    row = _get_scoped(db, AssetItem, asset_id, current_user.institution_id)
    return {"id": row.id, "asset_code": row.asset_code, "name": row.name,
            "condition": row.condition, "location": row.location,
            "assigned_to": row.assigned_to}


@router.patch("/api/v1/assets/{asset_id}")
def patch_asset(asset_id: int, body: dict[str, Any],
                current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, AssetItem, asset_id, current_user.institution_id)
    _update(db, row, body)
    return {"id": row.id, **body}


@router.get("/api/v1/sms/templates")
def get_sms_templates(current_user: CurrentUser, db: DBSession):
    rows = db.query(SMSTemplate).filter(SMSTemplate.institution_id == current_user.institution_id).all()
    return [{"id": r.id, "name": r.name, "message_text": r.message_text,
             "category": r.category} for r in rows]


@router.post("/api/v1/sms/templates")
def create_sms_template(body: dict[str, Any],
                        current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = SMSTemplate(institution_id=current_user.institution_id,
                      name=body["name"], message_text=body["message_text"],
                      category=body.get("category", "general"))
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "name": row.name}


@router.post("/api/v1/sms/delivery-callback")
def sms_delivery_callback(body: dict[str, Any], db: DBSession):
    row = db.query(SMSLog).filter(SMSLog.id == int(body["sms_log_id"])).first()
    if row is None:
        raise HTTPException(status_code=404, detail="SMS log not found")
    row.status = body["status"]
    db.commit()
    return {"id": row.id, "status": row.status}


@router.get("/api/v1/documents/exams/{exam_id}/admit-card/class/{class_id}/pdf")
def bulk_admit_cards(exam_id: int, class_id: int, current_user: CurrentUser, db: DBSession):
    exam = _get_scoped(db, Exam, exam_id, current_user.institution_id)
    students = db.query(Student).filter(
        Student.institution_id == current_user.institution_id,
        Student.class_id == class_id,
    ).all()
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    from io import BytesIO
    output = BytesIO()
    pdf = canvas.Canvas(output, pagesize=A4)
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(40, 800, f"ADMIT CARDS — {exam.name}")
    y = 760
    for student in students:
        pdf.setFont("Helvetica", 10)
        pdf.drawString(40, y, f"{student.student_code} | {student.name} | Roll {student.class_roll}")
        y -= 22
        if y < 40:
            pdf.showPage()
            y = 800
    pdf.save()
    return Response(content=output.getvalue(), media_type="application/pdf")


@router.get("/api/v1/documents/exams/{exam_id}/report-card/class/{class_id}/pdf")
def bulk_report_cards(exam_id: int, class_id: int, current_user: CurrentUser, db: DBSession):
    _get_scoped(db, Exam, exam_id, current_user.institution_id)
    rows = db.query(ResultSnapshot).filter(
        ResultSnapshot.exam_id == exam_id,
        ResultSnapshot.class_id == class_id,
    ).all()
    from io import BytesIO
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    output = BytesIO()
    pdf = canvas.Canvas(output, pagesize=A4)
    pdf.drawString(40, 800, "CLASS REPORT CARDS")
    y = 760
    for row in rows:
        pdf.drawString(40, y, f"Student {row.student_id}: GPA {row.gpa} ({row.letter_grade})")
        y -= 18
    pdf.save()
    return Response(content=output.getvalue(), media_type="application/pdf")


@router.get("/api/v1/documents/students/id-cards/pdf")
def bulk_id_cards(class_id: int, current_user: CurrentUser, db: DBSession):
    from io import BytesIO
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas

    students = db.query(Student).filter(
        Student.institution_id == current_user.institution_id,
        Student.class_id == class_id,
    ).all()
    output = BytesIO()
    pdf = canvas.Canvas(output, pagesize=A4)
    pdf.drawString(40, 800, "STUDENT ID CARDS")
    y = 760
    for student in students:
        pdf.drawString(40, y, f"{student.student_code} | {student.name} | Roll {student.class_roll}")
        y -= 22
    pdf.save()
    return Response(content=output.getvalue(), media_type="application/pdf")


@router.patch("/api/v1/documents/certificates/{certificate_id}")
def patch_certificate(certificate_id: int, body: dict[str, Any],
                      current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))], db: DBSession):
    row = _get_scoped(db, CertificateRecord, certificate_id, current_user.institution_id)
    allowed = {"body_text", "conduct_remark", "leaving_reason", "is_void"}
    _update(db, row, {k: v for k, v in body.items() if k in allowed})
    return {"id": row.id, "is_void": row.is_void}


@router.get("/api/v1/institutions/public/{institution_code}/teachers")
def public_teachers(institution_code: str, db: DBSession):
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if inst is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    rows = db.query(Employee).filter(Employee.institution_id == inst.id, Employee.is_active.is_(True)).all()
    return [{"id": r.id, "name": r.name, "designation": r.designation,
             "department": r.department, "photo_url": r.photo_url} for r in rows]


@router.get("/api/v1/institutions/public/{institution_code}/gallery")
def public_gallery(institution_code: str, db: DBSession):
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if inst is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    return {"gallery": inst.photo_galleries or []}


@router.get("/api/v1/institutions/public/{institution_code}/routine")
def public_routine(institution_code: str, db: DBSession):
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if inst is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    rows = db.query(ClassRoutine).filter(ClassRoutine.institution_id == inst.id).all()
    return [{"id": r.id, "class_id": r.class_id, "day_of_week": r.day_of_week,
             "period_no": r.period_no, "subject_id": r.subject_id} for r in rows]


@router.get("/api/v1/institutions/public/{institution_code}/results")
def public_results(institution_code: str, exam_id: int, db: DBSession):
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if inst is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    rows = db.query(ResultSnapshot).filter(
        ResultSnapshot.exam_id == exam_id,
    ).join(Exam, ResultSnapshot.exam_id == Exam.id).filter(
        Exam.institution_id == inst.id,
        Exam.is_published.is_(True),
    ).all()
    return [{"student_id": r.student_id, "gpa": r.gpa,
             "letter_grade": r.letter_grade, "is_passed": r.is_passed} for r in rows]


@router.post("/api/v1/institutions/public/{institution_code}/contact")
def public_contact(institution_code: str, body: dict[str, Any], db: DBSession):
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if inst is None:
        raise HTTPException(status_code=404, detail="Institution not found")
    row = PublicContact(institution_id=inst.id, name=body["name"],
                        email=body.get("email"), phone=body.get("phone"),
                        message=body["message"])
    db.add(row)
    db.commit()
    return {"message": "Contact request received"}
