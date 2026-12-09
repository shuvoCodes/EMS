"""Exam grading, Paper I+II aggregation, 4th-subject bonus, and ranking engine."""

from collections import defaultdict
from datetime import UTC, datetime
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy.orm import Session

from app.models.academic import Subject
from app.models.exam import Exam, ExamMark, ResultSnapshot
from app.models.student import Student

# 7-Tier Grading Scale observed in Edu Expert PDF (Page 12)
GRADE_SCALE: list[tuple[Decimal, str, Decimal]] = [
    (Decimal("80"), "A+", Decimal("5.00")),
    (Decimal("70"), "A", Decimal("4.00")),
    (Decimal("60"), "A-", Decimal("3.50")),
    (Decimal("50"), "B", Decimal("3.00")),
    (Decimal("40"), "C", Decimal("2.00")),
    (Decimal("33"), "D", Decimal("1.00")),
    (Decimal("0"), "F", Decimal("0.00")),
]


def percentage_to_grade(percentage: Decimal) -> tuple[str, Decimal]:
    """Map a percentage score (0-100) to (letter_grade, grade_point) per 7-tier scale."""
    for threshold, letter, gp in GRADE_SCALE:
        if percentage >= threshold:
            return letter, gp
    return "F", Decimal("0.00")


def gpa_to_letter_grade(gpa: Decimal, is_passed: bool) -> str:
    """Convert overall GPA to overall letter grade."""
    if not is_passed or gpa < Decimal("1.00"):
        return "F"
    if gpa >= Decimal("5.00"):
        return "A+"
    if gpa >= Decimal("4.00"):
        return "A"
    if gpa >= Decimal("3.50"):
        return "A-"
    if gpa >= Decimal("3.00"):
        return "B"
    if gpa >= Decimal("2.00"):
        return "C"
    return "D"


def _round2(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def publish_exam_results(db: Session, exam: Exam, class_id: int) -> list[ResultSnapshot]:
    """Calculate, rank, and persist deterministic ResultSnapshot rows for a class in an exam."""
    students = (
        db.query(Student)
        .filter(
            Student.institution_id == exam.institution_id,
            Student.class_id == class_id,
            Student.is_active.is_(True),
        )
        .order_by(Student.class_roll.asc())
        .all()
    )
    if not students:
        return []

    student_ids = [s.id for s in students]
    marks = (
        db.query(ExamMark)
        .filter(
            ExamMark.exam_id == exam.id,
            ExamMark.student_id.in_(student_ids),
        )
        .all()
    )
    subjects_by_id = {
        subj.id: subj
        for subj in db.query(Subject).filter(Subject.class_id == class_id).all()
    }

    # Highest mark per subject across the class
    subject_highest: dict[int, Decimal] = defaultdict(lambda: Decimal("0.00"))
    marks_by_student: dict[int, list[ExamMark]] = defaultdict(list)
    for m in marks:
        marks_by_student[m.student_id].append(m)
        if not m.is_absent and Decimal(m.total_obtained) > subject_highest[m.subject_id]:
            subject_highest[m.subject_id] = Decimal(m.total_obtained)

    # Remove old snapshots for this exam & class before writing fresh deterministic ones
    db.query(ResultSnapshot).filter(
        ResultSnapshot.exam_id == exam.id,
        ResultSnapshot.class_id == class_id,
    ).delete(synchronize_session=False)

    snapshots_data: list[tuple[Student, ResultSnapshot]] = []

    for student in students:
        student_marks = marks_by_student.get(student.id, [])
        if not student_marks:
            continue

        total_full = Decimal("0.00")
        total_obtained = Decimal("0.00")
        breakdown: list[dict] = []

        # Group Paper I + Paper II subjects by paper_group
        paper_groups: dict[str, list[tuple[Subject, ExamMark]]] = defaultdict(list)
        standalone_items: list[tuple[Subject, ExamMark]] = []

        for mark in student_marks:
            subj = subjects_by_id.get(mark.subject_id)
            if subj is None:
                continue
            if subj.paper_group:
                paper_groups[subj.paper_group].append((subj, mark))
            else:
                standalone_items.append((subj, mark))

        compulsory_gps: list[Decimal] = []
        fourth_gp: Decimal | None = None
        is_passed = True

        # Process combined Paper I + Paper II groups
        for group_name, items in paper_groups.items():
            group_full = sum((Decimal(m.full_marks) for _, m in items), Decimal("0.00"))
            group_obt = sum(
                (Decimal("0.00") if m.is_absent else Decimal(m.total_obtained) for _, m in items),
                Decimal("0.00"),
            )
            any_absent = any(m.is_absent for _, m in items)
            pct = _round2((group_obt / group_full * Decimal("100")) if group_full > 0 else Decimal("0"))
            letter, gp = ("F", Decimal("0.00")) if any_absent else percentage_to_grade(pct)

            is_fourth = any(
                s.is_fourth_subject or student.fourth_subject_id == s.id for s, _ in items
            )
            if is_fourth:
                fourth_gp = gp
            else:
                compulsory_gps.append(gp)
                if letter == "F":
                    is_passed = False

            total_full += group_full
            total_obtained += group_obt

            for s, m in items:
                breakdown.append(
                    {
                        "subject_id": s.id,
                        "subject_name": s.name,
                        "paper_group": group_name,
                        "is_fourth_subject": is_fourth,
                        "full_marks": float(m.full_marks),
                        "tutorial": float(m.tutorial_marks),
                        "written": float(m.written_marks),
                        "mcq": float(m.mcq_marks),
                        "practical": float(m.practical_marks),
                        "obtained": 0.0 if m.is_absent else float(m.total_obtained),
                        "is_absent": m.is_absent,
                        "highest_marks": float(subject_highest.get(s.id, Decimal("0.00"))),
                        "combined_percentage": float(pct),
                        "letter_grade": letter,
                        "grade_point": float(gp),
                    }
                )

        # Process standalone subjects
        for s, m in standalone_items:
            full_m = Decimal(m.full_marks)
            obt_m = Decimal("0.00") if m.is_absent else Decimal(m.total_obtained)
            pct = _round2((obt_m / full_m * Decimal("100")) if full_m > 0 else Decimal("0"))
            letter, gp = ("F", Decimal("0.00")) if m.is_absent else percentage_to_grade(pct)

            is_fourth = s.is_fourth_subject or (student.fourth_subject_id == s.id)
            if is_fourth:
                fourth_gp = gp
            else:
                compulsory_gps.append(gp)
                if letter == "F":
                    is_passed = False

            total_full += full_m
            total_obtained += obt_m

            breakdown.append(
                {
                    "subject_id": s.id,
                    "subject_name": s.name,
                    "paper_group": None,
                    "is_fourth_subject": is_fourth,
                    "full_marks": float(full_m),
                    "tutorial": float(m.tutorial_marks),
                    "written": float(m.written_marks),
                    "mcq": float(m.mcq_marks),
                    "practical": float(m.practical_marks),
                    "obtained": float(obt_m),
                    "is_absent": m.is_absent,
                    "highest_marks": float(subject_highest.get(s.id, Decimal("0.00"))),
                    "combined_percentage": float(pct),
                    "letter_grade": letter,
                    "grade_point": float(gp),
                }
            )

        overall_pct = _round2(
            (total_obtained / total_full * Decimal("100")) if total_full > 0 else Decimal("0")
        )
        compulsory_count = len(compulsory_gps)
        if not is_passed or compulsory_count == 0:
            gpa_without_fourth = Decimal("0.00")
            final_gpa = Decimal("0.00")
        else:
            gpa_sum = sum(compulsory_gps, Decimal("0.00"))
            gpa_without_fourth = _round2(gpa_sum / Decimal(compulsory_count))
            bonus = (
                max(Decimal("0.00"), fourth_gp - Decimal("2.00"))
                if fourth_gp is not None
                else Decimal("0.00")
            )
            final_gpa = min(
                Decimal("5.00"),
                _round2((gpa_sum + bonus) / Decimal(compulsory_count)),
            )

        overall_letter = gpa_to_letter_grade(final_gpa, is_passed)

        snapshot = ResultSnapshot(
            institution_id=exam.institution_id,
            exam_id=exam.id,
            student_id=student.id,
            class_id=student.class_id,
            section_id=student.section_id,
            group_id=student.group_id,
            total_exam_marks=_round2(total_full),
            obtained_total_marks=_round2(total_obtained),
            percentage=overall_pct,
            gpa=final_gpa,
            gpa_without_fourth=gpa_without_fourth,
            letter_grade=overall_letter,
            is_passed=is_passed,
            subject_breakdown=breakdown,
        )
        snapshots_data.append((student, snapshot))

    # Deterministic ranking: Passed first, GPA desc, Obtained marks desc, Roll asc
    def _rank_key(item: tuple[Student, ResultSnapshot]):
        st, snap = item
        return (
            0 if snap.is_passed else 1,
            -float(snap.gpa),
            -float(snap.obtained_total_marks),
            st.class_roll,
        )

    ranked = sorted(snapshots_data, key=_rank_key)
    group_counters: dict[int | None, int] = defaultdict(int)
    section_counters: dict[int | None, int] = defaultdict(int)

    saved_snapshots: list[ResultSnapshot] = []
    for idx, (st, snap) in enumerate(ranked, start=1):
        snap.class_rank = idx
        if st.group_id is not None:
            group_counters[st.group_id] += 1
            snap.group_rank = group_counters[st.group_id]
        if st.section_id is not None:
            section_counters[st.section_id] += 1
            snap.section_rank = section_counters[st.section_id]
        db.add(snap)
        saved_snapshots.append(snap)

    exam.is_published = True
    exam.published_at = datetime.now(UTC)
    db.commit()
    for snap in saved_snapshots:
        db.refresh(snap)
    return saved_snapshots
