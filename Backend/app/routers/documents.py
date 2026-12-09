"""Official printable PDF document services (TC, Testimonial, Prottoyon Potro, Admit Card, Seat Plan, ID Cards, Marksheet, Tabulation)."""

from datetime import date
from typing import Annotated
import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.core.deps import ADMIN_ROLES, CurrentUser, DBSession, require_roles
from app.models.academic import SchoolClass, Subject
from app.models.auth_tenant import Institution, User
from app.models.documents import CertificateRecord
from app.models.exam import Exam, ExamSchedule, ResultSnapshot
from app.models.hr import Employee
from app.models.student import Student
from app.schemas.documents import CertificateCreate, CertificateOut
from app.services.pdf_service import (
    build_admit_card_pdf,
    build_certificate_pdf,
    build_id_card_pdf,
    build_report_card_pdf,
    build_seat_plan_4up_pdf,
    build_tabulation_sheet_pdf,
)

router = APIRouter(prefix="/api/v1/documents", tags=["Official Documents & PDF Rendering"])


@router.post("/certificates", response_model=CertificateOut, status_code=status.HTTP_201_CREATED)
def issue_certificate(
    body: CertificateCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> CertificateOut:
    """Issue a Transfer Certificate (TC), Testimonial, or Prottoyon Potro record."""
    student = (
        db.query(Student)
        .filter(Student.id == body.student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    data = body.model_dump()
    if not data.get("issue_date"):
        data["issue_date"] = date.today()
    cert = CertificateRecord(
        institution_id=current_user.institution_id,
        serial_no=f"CERT-{uuid.uuid4().hex[:8].upper()}",
        **data,
    )
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return CertificateOut.model_validate(cert)


@router.get("/certificates", response_model=list[CertificateOut])
def list_certificates(
    current_user: CurrentUser,
    db: DBSession,
    student_id: int | None = None,
    certificate_type: str | None = None,
) -> list[CertificateOut]:
    query = db.query(CertificateRecord).filter(
        CertificateRecord.institution_id == current_user.institution_id
    )
    if student_id is not None:
        query = query.filter(CertificateRecord.student_id == student_id)
    if certificate_type:
        query = query.filter(CertificateRecord.certificate_type == certificate_type)
    return [CertificateOut.model_validate(c) for c in query.order_by(CertificateRecord.id.desc()).all()]


@router.get("/certificates/{cert_id}/pdf")
def download_certificate_pdf(cert_id: int, current_user: CurrentUser, db: DBSession) -> Response:
    """Render Transfer Certificate, Testimonial, or Prottoyon Potro PDF."""
    cert = (
        db.query(CertificateRecord)
        .filter(
            CertificateRecord.id == cert_id,
            CertificateRecord.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not cert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certificate not found")
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    student = db.query(Student).filter(Student.id == cert.student_id).first()
    cls = db.query(SchoolClass).filter(SchoolClass.id == student.class_id).first() if student else None
    pdf_bytes = build_certificate_pdf(inst, student, cert, cls.name if cls else "N/A")
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{cert.certificate_type}_{cert.serial_no}.pdf"'},
    )


@router.get("/exams/{exam_id}/admit-card/{student_id}/pdf")
def download_admit_card_pdf(
    exam_id: int,
    student_id: int,
    current_user: CurrentUser,
    db: DBSession,
) -> Response:
    """Generate automated Admit Card PDF for a student in an exam."""
    exam = (
        db.query(Exam)
        .filter(Exam.id == exam_id, Exam.institution_id == current_user.institution_id)
        .first()
    )
    student = (
        db.query(Student)
        .filter(Student.id == student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not exam or not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam or student not found")

    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    cls = db.query(SchoolClass).filter(SchoolClass.id == student.class_id).first()
    sched_rows = (
        db.query(ExamSchedule, Subject.name)
        .join(Subject, Subject.id == ExamSchedule.subject_id)
        .filter(ExamSchedule.exam_id == exam.id, ExamSchedule.class_id == student.class_id)
        .order_by(ExamSchedule.exam_date.asc())
        .all()
    )
    pdf_bytes = build_admit_card_pdf(inst, student, exam, cls.name if cls else "N/A", sched_rows)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="admit_card_{student.student_code}.pdf"'},
    )


@router.get("/exams/{exam_id}/seat-plan/{class_id}/pdf")
def download_seat_plan_pdf(
    exam_id: int,
    class_id: int,
    current_user: CurrentUser,
    db: DBSession,
) -> Response:
    """Generate 4-up Seat Plan Token PDF for all active students in a class."""
    exam = (
        db.query(Exam)
        .filter(Exam.id == exam_id, Exam.institution_id == current_user.institution_id)
        .first()
    )
    cls = (
        db.query(SchoolClass)
        .filter(SchoolClass.id == class_id, SchoolClass.institution_id == current_user.institution_id)
        .first()
    )
    if not exam or not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam or class not found")

    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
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
    pdf_bytes = build_seat_plan_4up_pdf(inst, exam, cls.name, students)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="seat_plan_exam_{exam_id}_class_{class_id}.pdf"'},
    )


@router.get("/students/{student_id}/id-card/pdf")
def download_student_id_card(student_id: int, current_user: CurrentUser, db: DBSession) -> Response:
    """Generate Student ID Card PDF."""
    student = (
        db.query(Student)
        .filter(Student.id == student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    cls = db.query(SchoolClass).filter(SchoolClass.id == student.class_id).first()
    pdf_bytes = build_id_card_pdf(
        inst=inst,
        holder_type="Student",
        code=student.student_code,
        name=student.name,
        subtitle=f"Class: {cls.name if cls else 'N/A'} | Roll: {student.class_roll}",
        blood_group=student.blood_group,
        mobile=student.mobile,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="student_id_{student.student_code}.pdf"'},
    )


@router.get("/employees/{employee_id}/id-card/pdf")
def download_employee_id_card(employee_id: int, current_user: CurrentUser, db: DBSession) -> Response:
    """Generate Employee ID Card PDF."""
    emp = (
        db.query(Employee)
        .filter(Employee.id == employee_id, Employee.institution_id == current_user.institution_id)
        .first()
    )
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    pdf_bytes = build_id_card_pdf(
        inst=inst,
        holder_type="Employee",
        code=emp.employee_code,
        name=emp.name,
        subtitle=f"Designation: {emp.designation}",
        blood_group=emp.blood_group,
        mobile=emp.mobile,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="employee_id_{emp.employee_code}.pdf"'},
    )


@router.get("/exams/{exam_id}/report-card/{student_id}/pdf")
def download_report_card_pdf(
    exam_id: int,
    student_id: int,
    current_user: CurrentUser,
    db: DBSession,
) -> Response:
    """Generate Academic Transcript / Marksheet PDF from published ResultSnapshot."""
    exam = (
        db.query(Exam)
        .filter(Exam.id == exam_id, Exam.institution_id == current_user.institution_id)
        .first()
    )
    student = (
        db.query(Student)
        .filter(Student.id == student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    snap = (
        db.query(ResultSnapshot)
        .filter(
            ResultSnapshot.exam_id == exam_id,
            ResultSnapshot.student_id == student_id,
            ResultSnapshot.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not exam or not student or not snap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Published result snapshot not found")

    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    cls = db.query(SchoolClass).filter(SchoolClass.id == student.class_id).first()
    pdf_bytes = build_report_card_pdf(inst, student, exam, cls.name if cls else "N/A", snap)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="marksheet_{student.student_code}.pdf"'},
    )


@router.get("/exams/{exam_id}/tabulation-sheet/{class_id}/pdf")
def download_tabulation_sheet_pdf(
    exam_id: int,
    class_id: int,
    current_user: CurrentUser,
    db: DBSession,
) -> Response:
    """Generate Landscape Tabulation Sheet PDF for a published class exam."""
    exam = (
        db.query(Exam)
        .filter(Exam.id == exam_id, Exam.institution_id == current_user.institution_id)
        .first()
    )
    cls = (
        db.query(SchoolClass)
        .filter(SchoolClass.id == class_id, SchoolClass.institution_id == current_user.institution_id)
        .first()
    )
    if not exam or not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam or class not found")

    rows = (
        db.query(Student, ResultSnapshot)
        .join(ResultSnapshot, ResultSnapshot.student_id == Student.id)
        .filter(ResultSnapshot.exam_id == exam_id, ResultSnapshot.class_id == class_id)
        .order_by(ResultSnapshot.class_rank.asc())
        .all()
    )
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    pdf_bytes = build_tabulation_sheet_pdf(inst, exam, cls.name, rows)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="tabulation_exam_{exam_id}_class_{class_id}.pdf"'},
    )
