"""Server-side PDF generation for official documents, mark sheets, tabulation sheets, and slips."""

from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

from app.models.auth_tenant import Institution
from app.models.documents import CertificateRecord
from app.models.exam import Exam, ExamSchedule, ResultSnapshot
from app.models.finance import PaymentTransaction
from app.models.hr import Employee
from app.models.student import Student


def _draw_header(c: canvas.Canvas, width: float, y_top: float, inst: Institution, title: str) -> float:
    c.setFont("Helvetica-Bold", 15)
    c.drawCentredString(width / 2, y_top, inst.name.upper())
    c.setFont("Helvetica", 9)
    sub = f"{inst.address or ''} | EIIN: {inst.eiin or 'N/A'} | ESTD: {inst.estd_year or 'N/A'}"
    c.drawCentredString(width / 2, y_top - 15, sub)
    c.setFont("Helvetica-Bold", 12)
    c.drawCentredString(width / 2, y_top - 36, title)
    c.line(20 * mm, y_top - 42, width - 20 * mm, y_top - 42)
    return y_top - 58


def build_certificate_pdf(
    inst: Institution,
    student: Student,
    cert: CertificateRecord,
    class_name: str,
) -> bytes:
    """Render Transfer Certificate, Testimonial, or Prottoyon Potro PDF."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    title_map = {
        "TC": "TRANSFER CERTIFICATE",
        "Testimonial": "TESTIMONIAL",
        "ProttoyonPotro": "TO WHOM IT MAY CONCERN (PROTTOYON POTRO)",
    }
    y = _draw_header(c, width, height - 25 * mm, inst, title_map.get(cert.certificate_type, "CERTIFICATE"))

    c.setFont("Helvetica", 10)
    c.drawString(22 * mm, y, f"Serial No: {cert.serial_no}")
    c.drawRightString(width - 22 * mm, y, f"Issue Date: {cert.issue_date}")
    y -= 24

    c.setFont("Helvetica", 11)
    lines = [
        f"This is to certify that {student.name} (Student ID: {student.student_code},",
        f"Class Roll: {student.class_roll}), son/daughter of {student.father_name}",
        f"and {student.mother_name}, is/was a bonafide student of {class_name} at {inst.name}.",
    ]
    if student.dob:
        lines.append(f"Date of Birth: {student.dob} | Blood Group: {student.blood_group or 'N/A'}")
    if cert.certificate_type == "Testimonial":
        lines.append(
            f"SSC Board: {cert.ssc_board or 'N/A'} | Center: {cert.ssc_center or 'N/A'} | "
            f"Roll: {cert.ssc_roll or 'N/A'} | Reg: {cert.ssc_reg_no or 'N/A'}"
        )
        lines.append(f"Session: {cert.ssc_session or 'N/A'} | GPA: {cert.ssc_gpa or 'N/A'}")
    if cert.leaving_reason:
        lines.append(f"Reason for Leaving: {cert.leaving_reason}")
    if cert.conduct_remark:
        lines.append(f"Conduct & Character: {cert.conduct_remark}")
    if cert.body_text:
        lines.append(cert.body_text)

    for line in lines:
        c.drawString(22 * mm, y, line)
        y -= 18

    c.line(width - 70 * mm, 38 * mm, width - 22 * mm, 38 * mm)
    c.drawCentredString(width - 46 * mm, 32 * mm, "Principal / Head Teacher")
    c.showPage()
    c.save()
    return buf.getvalue()


def build_admit_card_pdf(
    inst: Institution,
    student: Student,
    exam: Exam,
    class_name: str,
    schedules: list[tuple[ExamSchedule, str]],
) -> bytes:
    """Render an Exam Admit Card PDF with subject schedule."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    y = _draw_header(c, width, height - 22 * mm, inst, f"ADMIT CARD — {exam.name}")

    c.setFont("Helvetica-Bold", 10)
    c.drawString(22 * mm, y, f"Student Name: {student.name}")
    c.drawString(120 * mm, y, f"Student ID: {student.student_code}")
    y -= 16
    c.setFont("Helvetica", 10)
    c.drawString(22 * mm, y, f"Class: {class_name} | Roll: {student.class_roll}")
    c.drawString(120 * mm, y, f"Father's Name: {student.father_name}")
    y -= 24

    c.setFont("Helvetica-Bold", 10)
    c.drawString(22 * mm, y, "Exam Date")
    c.drawString(55 * mm, y, "Time")
    c.drawString(105 * mm, y, "Subject")
    c.drawString(165 * mm, y, "Room")
    y -= 6
    c.line(22 * mm, y, width - 22 * mm, y)
    y -= 14

    c.setFont("Helvetica", 9)
    for sched, subj_name in schedules:
        c.drawString(22 * mm, y, str(sched.exam_date))
        c.drawString(55 * mm, y, f"{sched.start_time} - {sched.end_time}")
        c.drawString(105 * mm, y, subj_name[:32])
        c.drawString(165 * mm, y, sched.room or "-")
        y -= 14
        if y < 35 * mm:
            c.showPage()
            y = height - 25 * mm

    c.line(width - 65 * mm, 25 * mm, width - 22 * mm, 25 * mm)
    c.drawCentredString(width - 43 * mm, 20 * mm, "Controller of Examinations")
    c.showPage()
    c.save()
    return buf.getvalue()


def build_seat_plan_4up_pdf(
    inst: Institution,
    exam: Exam,
    class_name: str,
    students: list[Student],
) -> bytes:
    """Render 4-up Seat Plan Tokens on A4 pages."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    box_w = (width - 30 * mm) / 2
    box_h = (height - 30 * mm) / 2

    for idx, student in enumerate(students):
        slot = idx % 4
        if idx > 0 and slot == 0:
            c.showPage()
        col = slot % 2
        row = 1 - (slot // 2)
        x0 = 12 * mm + col * (box_w + 6 * mm)
        y0 = 12 * mm + row * (box_h + 6 * mm)

        c.setStrokeColor(colors.grey)
        c.rect(x0, y0, box_w, box_h)
        c.setFont("Helvetica-Bold", 11)
        c.drawCentredString(x0 + box_w / 2, y0 + box_h - 18, inst.short_name or inst.name[:28])
        c.setFont("Helvetica-Bold", 10)
        c.drawCentredString(x0 + box_w / 2, y0 + box_h - 34, f"SEAT PLAN TOKEN — {exam.name[:26]}")
        c.setFont("Helvetica", 10)
        c.drawString(x0 + 10, y0 + box_h - 58, f"Student ID: {student.student_code}")
        c.drawString(x0 + 10, y0 + box_h - 74, f"Name: {student.name}")
        c.drawString(x0 + 10, y0 + box_h - 90, f"Class: {class_name}")
        c.setFont("Helvetica-Bold", 14)
        c.drawString(x0 + 10, y0 + box_h - 114, f"Roll No: {student.class_roll}")

    c.showPage()
    c.save()
    return buf.getvalue()


def build_id_card_pdf(
    inst: Institution,
    holder_type: str,
    code: str,
    name: str,
    subtitle: str,
    blood_group: str | None,
    mobile: str,
) -> bytes:
    """Render Student or Employee ID Card PDF."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    x0, y0, card_w, card_h = 60 * mm, 160 * mm, 86 * mm, 54 * mm
    c.setStrokeColor(colors.navy)
    c.setLineWidth(1.5)
    c.rect(x0, y0, card_w, card_h)
    c.setFont("Helvetica-Bold", 9)
    c.drawCentredString(x0 + card_w / 2, y0 + card_h - 12, inst.name[:38])
    c.setFont("Helvetica-Bold", 8)
    c.drawCentredString(x0 + card_w / 2, y0 + card_h - 23, f"{holder_type.upper()} IDENTITY CARD")
    c.setFont("Helvetica", 8)
    c.drawString(x0 + 8, y0 + card_h - 40, f"ID: {code}")
    c.drawString(x0 + 8, y0 + card_h - 52, f"Name: {name}")
    c.drawString(x0 + 8, y0 + card_h - 64, subtitle)
    c.drawString(x0 + 8, y0 + card_h - 76, f"Blood Group: {blood_group or 'N/A'} | Mobile: {mobile}")
    c.showPage()
    c.save()
    return buf.getvalue()


def build_report_card_pdf(
    inst: Institution,
    student: Student,
    exam: Exam,
    class_name: str,
    snapshot: ResultSnapshot,
) -> bytes:
    """Render individual Academic Transcript / Marksheet PDF."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4
    y = _draw_header(c, width, height - 22 * mm, inst, f"ACADEMIC TRANSCRIPT — {exam.name}")

    c.setFont("Helvetica-Bold", 10)
    c.drawString(22 * mm, y, f"Name: {student.name} ({student.student_code})")
    c.drawString(135 * mm, y, f"Class: {class_name} | Roll: {student.class_roll}")
    y -= 16
    c.setFont("Helvetica", 10)
    c.drawString(
        22 * mm,
        y,
        f"Total: {snapshot.obtained_total_marks}/{snapshot.total_exam_marks} ({snapshot.percentage}%) | "
        f"GPA: {snapshot.gpa} | Grade: {snapshot.letter_grade} | Class Rank: {snapshot.class_rank or '-'}",
    )
    y -= 24

    c.setFont("Helvetica-Bold", 9)
    c.drawString(22 * mm, y, "Subject")
    c.drawString(95 * mm, y, "Full")
    c.drawString(115 * mm, y, "Obtained")
    c.drawString(140 * mm, y, "Highest")
    c.drawString(165 * mm, y, "Grade")
    c.drawString(182 * mm, y, "GP")
    y -= 6
    c.line(22 * mm, y, width - 20 * mm, y)
    y -= 14

    c.setFont("Helvetica", 9)
    for row in snapshot.subject_breakdown:
        label = row["subject_name"] + (" (4th)" if row.get("is_fourth_subject") else "")
        c.drawString(22 * mm, y, label[:36])
        c.drawString(95 * mm, y, str(row["full_marks"]))
        c.drawString(115 * mm, y, "Ab" if row["is_absent"] else str(row["obtained"]))
        c.drawString(140 * mm, y, str(row["highest_marks"]))
        c.drawString(165 * mm, y, str(row["letter_grade"]))
        c.drawString(182 * mm, y, str(row["grade_point"]))
        y -= 14
        if y < 30 * mm:
            c.showPage()
            y = height - 25 * mm

    c.showPage()
    c.save()
    return buf.getvalue()


def build_tabulation_sheet_pdf(
    inst: Institution,
    exam: Exam,
    class_name: str,
    rows: list[tuple[Student, ResultSnapshot]],
) -> bytes:
    """Render Landscape A4 Tabulation Sheet PDF."""
    buf = BytesIO()
    pagesize = landscape(A4)
    c = canvas.Canvas(buf, pagesize=pagesize)
    width, height = pagesize
    y = _draw_header(c, width, height - 18 * mm, inst, f"TABULATION SHEET — {exam.name} ({class_name})")

    c.setFont("Helvetica-Bold", 9)
    c.drawString(18 * mm, y, "Roll")
    c.drawString(35 * mm, y, "Student Name")
    c.drawString(105 * mm, y, "Total Marks")
    c.drawString(138 * mm, y, "Obtained")
    c.drawString(168 * mm, y, "%")
    c.drawString(190 * mm, y, "GPA")
    c.drawString(212 * mm, y, "Grade")
    c.drawString(235 * mm, y, "Rank")
    c.drawString(255 * mm, y, "Status")
    y -= 5
    c.line(18 * mm, y, width - 18 * mm, y)
    y -= 13

    c.setFont("Helvetica", 9)
    for student, snap in rows:
        c.drawString(18 * mm, y, str(student.class_roll))
        c.drawString(35 * mm, y, student.name[:34])
        c.drawString(105 * mm, y, str(snap.total_exam_marks))
        c.drawString(138 * mm, y, str(snap.obtained_total_marks))
        c.drawString(168 * mm, y, f"{snap.percentage}%")
        c.drawString(190 * mm, y, str(snap.gpa))
        c.drawString(212 * mm, y, snap.letter_grade)
        c.drawString(235 * mm, y, str(snap.class_rank or "-"))
        c.drawString(255 * mm, y, "Passed" if snap.is_passed else "Failed")
        y -= 13
        if y < 22 * mm:
            c.showPage()
            y = height - 22 * mm

    c.showPage()
    c.save()
    return buf.getvalue()


def build_payment_slip_pdf(
    inst: Institution,
    student: Student,
    trx: PaymentTransaction,
    class_name: str,
) -> bytes:
    """Render dual-copy Payment Slip PDF (Office Copy + Student/Guardian Copy)."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    width, height = A4

    for copy_idx, copy_label in enumerate(("INSTITUTION COPY", "STUDENT / GUARDIAN COPY")):
        y_top = height - 18 * mm if copy_idx == 0 else height / 2 - 10 * mm
        c.setFont("Helvetica-Bold", 12)
        c.drawCentredString(width / 2, y_top, f"{inst.name} — MONEY RECEIPT ({copy_label})")
        c.setFont("Helvetica", 9)
        c.drawString(22 * mm, y_top - 18, f"Slip No: {trx.slip_no}")
        c.drawRightString(width - 22 * mm, y_top - 18, f"Date: {trx.payment_date}")
        c.drawString(22 * mm, y_top - 34, f"Student: {student.name} ({student.student_code}) | Class: {class_name} | Roll: {student.class_roll}")
        c.drawString(22 * mm, y_top - 50, f"Channel: {trx.payment_channel} | Paid By: {trx.paid_by} | Received By: {trx.received_by}")
        c.setFont("Helvetica-Bold", 11)
        c.drawString(22 * mm, y_top - 70, f"Paid Amount: BDT {trx.paid_amount}")
        c.setFont("Helvetica", 9)
        c.drawString(22 * mm, y_top - 86, f"In Words: {trx.in_words}")
        if copy_idx == 0:
            c.setDash(3, 3)
            c.line(15 * mm, height / 2 + 2 * mm, width - 15 * mm, height / 2 + 2 * mm)
            c.setDash()

    c.showPage()
    c.save()
    return buf.getvalue()
