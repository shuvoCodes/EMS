"""Idempotent seed bootstrap for Edu Expert EMS demo institution, taxonomy, accounts, and OAuth2 users."""

from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.academic import (
    AcademicCalendarEvent,
    AcademicGroup,
    AcademicYear,
    Medium,
    SchoolClass,
    Section,
    Shift,
    Subject,
)
from app.models.auth_tenant import Institution, User
from app.models.documents import Notice
from app.models.finance import FeeHead, LedgerAccount
from app.models.hr import Employee
from app.models.student import Student

OBSERVED_FEE_HEADS = [
    ("Tuition Fee", "TUITION", Decimal("1500.00"), True),
    ("Tiffin Fee", "TIFFIN", Decimal("300.00"), True),
    ("Admission Fee", "ADMISSION", Decimal("5000.00"), False),
    ("Photocopy Fee", "PHOTOCOPY", Decimal("100.00"), False),
    ("IPS Fee", "IPS", Decimal("150.00"), True),
    ("Sports Fee", "SPORTS", Decimal("200.00"), False),
    ("Extra Curricular Fee", "EXTRA_CURR", Decimal("250.00"), False),
    ("Maintenance Fee", "MAINT", Decimal("200.00"), False),
    ("Logo Sale", "LOGO_SALE", Decimal("120.00"), False),
    ("Inventory Sale", "INV_SALE", Decimal("0.00"), False),
    ("Development Fee", "DEV", Decimal("1000.00"), False),
    ("Hifz Admission Fee", "HIFZ_ADM", Decimal("3500.00"), False),
    ("Pre Hifz Tuition Fee", "PRE_HIFZ", Decimal("1200.00"), True),
]


def seed_initial_data(db: Session) -> None:
    """Populate initial institution, users, taxonomy, fee heads, and ledger accounts if empty."""
    existing_inst = db.query(Institution).first()
    if existing_inst is not None:
        return

    inst = Institution(
        name="Edu Expert Model School & College",
        short_name="Edu Expert Model",
        code="EDU-EXPERT-DEMO",
        eiin="104599",
        estd_year=2007,
        address="792 No. Bakar Manson, 18 No. Zakir Hossain Road, Khulshi, Chattogram",
        email="info@eduexpert24.com",
        phone="+88 01839 30 41 61",
        website_url="https://www.eduexpert24.com",
        google_play_url="https://play.google.com/store/apps/details?id=com.eduexpert24.app",
        hero_banners=[{"title": "Welcome to Edu Expert", "subtitle": "Complete Education Management System"}],
        chairman_speech="Committed to excellence in digital education management.",
        principal_speech="Empowering students, teachers, and guardians through transparency.",
    )
    db.add(inst)
    db.flush()

    year = AcademicYear(
        institution_id=inst.id,
        name="2026",
        start_date=date(2026, 1, 1),
        end_date=date(2026, 12, 31),
        is_current=True,
    )
    db.add(year)

    eng_med = Medium(institution_id=inst.id, name="English")
    bng_med = Medium(institution_id=inst.id, name="Bangla")
    morning_shift = Shift(institution_id=inst.id, name="Morning")
    day_shift = Shift(institution_id=inst.id, name="Day")
    sci_group = AcademicGroup(institution_id=inst.id, name="Science")
    arts_group = AcademicGroup(institution_id=inst.id, name="Arts")
    com_group = AcademicGroup(institution_id=inst.id, name="Commerce")
    class_9 = SchoolClass(institution_id=inst.id, name="Class 9", numeric_level=9)
    class_10 = SchoolClass(institution_id=inst.id, name="Class 10", numeric_level=10)
    db.add_all([eng_med, bng_med, morning_shift, day_shift, sci_group, arts_group, com_group, class_9, class_10])
    db.flush()

    sec_a = Section(institution_id=inst.id, class_id=class_10.id, name="A")
    sec_b = Section(institution_id=inst.id, class_id=class_10.id, name="B")
    db.add_all([sec_a, sec_b])
    db.flush()

    # Sample subjects including Paper I+II (Bengali) and 4th Subject (Higher Math)
    subjects = [
        Subject(
            institution_id=inst.id,
            class_id=class_10.id,
            name="Bengali 1st Paper",
            code="BEN-101",
            paper_group="Bengali",
            paper_number=1,
            full_marks=100,
        ),
        Subject(
            institution_id=inst.id,
            class_id=class_10.id,
            name="Bengali 2nd Paper",
            code="BEN-102",
            paper_group="Bengali",
            paper_number=2,
            full_marks=100,
        ),
        Subject(
            institution_id=inst.id,
            class_id=class_10.id,
            name="Mathematics",
            code="MATH-109",
            full_marks=100,
        ),
        Subject(
            institution_id=inst.id,
            class_id=class_10.id,
            group_id=sci_group.id,
            name="Higher Mathematics",
            code="HMATH-126",
            is_fourth_subject=True,
            full_marks=100,
        ),
    ]
    db.add_all(subjects)
    db.flush()

    emp = Employee(
        institution_id=inst.id,
        employee_code="e200750001",
        name="Md. Rafiqul Islam",
        designation="Assistant Teacher",
        department="Science",
        blood_group="O+",
        nid = 2691234567890,
        mobile="01711000001",
        email="teacher@eduexpert24.com",
        work_status="On Duty",
        base_salary=Decimal("32000.00"),
    )
    db.add(emp)
    db.flush()

    student = Student(
        institution_id=inst.id,
        student_code="S2026-0001",
        user_code="u20260001",
        class_roll=1,
        name="Arafat Rahman",
        father_name="Habibur Rahman",
        mother_name="Salma Begum",
        dob=date(2010, 5, 14),
        birth_certificate_no = 20010912166100145,
        gender="Male",
        religion="Islam",
        blood_group="A+",
        mobile="01811000001",
        email="student@eduexpert24.com",
        academic_year_id=year.id,
        medium_id=eng_med.id,
        shift_id=morning_shift.id,
        class_id=class_10.id,
        section_id=sec_a.id,
        group_id=sci_group.id,
        fourth_subject_id=subjects[-1].id,
    )
    db.add(student)
    db.flush()

    users = [
        User(
            institution_id=inst.id,
            username="admin",
            email="admin@eduexpert24.com",
            full_name="System Administrator",
            hashed_password=hash_password("admin123"),
            role="admin",
        ),
        User(
            institution_id=inst.id,
            username="principal",
            email="principal@eduexpert24.com",
            full_name="Principal Head Teacher",
            hashed_password=hash_password("principal123"),
            role="principal",
        ),
        User(
            institution_id=inst.id,
            username="accountant",
            email="accountant@eduexpert24.com",
            full_name="Senior Accountant",
            hashed_password=hash_password("accountant123"),
            role="accountant",
        ),
        User(
            institution_id=inst.id,
            username="teacher",
            email="teacher@eduexpert24.com",
            full_name=emp.name,
            hashed_password=hash_password("teacher123"),
            role="teacher",
            employee_profile_id=emp.id,
        ),
        User(
            institution_id=inst.id,
            username="student",
            email="student@eduexpert24.com",
            full_name=student.name,
            hashed_password=hash_password("student123"),
            role="student",
            student_profile_id=student.id,
        ),
    ]
    db.add_all(users)

    for name, code, amt, is_monthly in OBSERVED_FEE_HEADS:
        db.add(
            FeeHead(
                institution_id=inst.id,
                name=name,
                code=code,
                default_amount=amt,
                is_monthly=is_monthly,
            )
        )

    db.add_all(
        [
            LedgerAccount(
                institution_id=inst.id,
                name="Cash In Hand",
                account_type="cash",
                opening_balance=Decimal("25000.00"),
                current_balance=Decimal("25000.00"),
            ),
            LedgerAccount(
                institution_id=inst.id,
                name="Cash at Bank — Sonali Bank Ltd.",
                account_type="bank",
                account_number="0012-3456789",
                opening_balance=Decimal("150000.00"),
                current_balance=Decimal("150000.00"),
            ),
            LedgerAccount(
                institution_id=inst.id,
                name="bKash Merchant Wallet",
                account_type="bkash",
                account_number="01839304161",
                opening_balance=Decimal("10000.00"),
                current_balance=Decimal("10000.00"),
            ),
        ]
    )

    db.add(
        AcademicCalendarEvent(
            institution_id=inst.id,
            academic_year_id=year.id,
            start_event_date=date(2026, 12, 16),
            title="Victory Day",
            event_code="H",
            is_open_day=False,
            description="National Holiday — Victory Day",
        )
    )
    db.add(
        Notice(
            institution_id=inst.id,
            title="Welcome to Edu Expert 2026 Academic Session",
            content="Online fee payment via bKash, Nagad, CellFin, and SSLCommerz is now active.",
            target_audience="all",
            is_ticker=True,
            published_by="System Administrator",
        )
    )
    db.commit()
