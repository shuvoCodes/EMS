"""Tests for Exam Marks entry, Paper I+II aggregation, 4th-subject bonus, GPA & Ranking."""

from fastapi.testclient import TestClient

from tests.conftest import auth_headers


def test_exam_grading_paper_combine_and_fourth_subject(client: TestClient) -> None:
    admin_hdr = auth_headers(client, "admin", "admin123")
    teacher_hdr = auth_headers(client, "teacher", "teacher123")

    years = client.get("/api/v1/academic/years", headers=admin_hdr).json()
    students = client.get("/api/v1/students", headers=admin_hdr).json()
    student = students[0]
    subjects = client.get(
        f"/api/v1/academic/subjects?class_id={student['class_id']}",
        headers=admin_hdr,
    ).json()

    ben1 = next(s for s in subjects if s["code"] == "BEN-101")
    ben2 = next(s for s in subjects if s["code"] == "BEN-102")
    math = next(s for s in subjects if s["code"] == "MATH-109")
    hmath = next(s for s in subjects if s["code"] == "HMATH-126")

    exam = client.post(
        "/api/v1/exams",
        headers=admin_hdr,
        json={"academic_year_id": years[0]["id"], "name": "Annual Exam 2026"},
    ).json()

    # Enter marks:
    # Bengali I (85) + Bengali II (75) -> combined 160/200 = 80% -> A+ (GP 5.0)
    # Mathematics (72) -> A (GP 4.0)
    # Higher Math (4th subject, 88) -> A+ (GP 5.0) -> bonus = (5.0 - 2.0) = 3.0
    # Compulsory GPs: [5.0, 4.0] -> avg without 4th = 4.50; with bonus = min(5.00, (9.0 + 3.0)/2) = 5.00!
    for subj_id, written, mcq in [
        (ben1["id"], 60, 25),
        (ben2["id"], 55, 20),
        (math["id"], 50, 22),
        (hmath["id"], 63, 25),
    ]:
        r = client.post(
            "/api/v1/exams/marks",
            headers=teacher_hdr,
            json={
                "exam_id": exam["id"],
                "subject_id": subj_id,
                "entries": [
                    {
                        "student_id": student["id"],
                        "full_marks": 100,
                        "written_marks": written,
                        "mcq_marks": mcq,
                    }
                ],
            },
        )
        assert r.status_code == 200

    # Mark list CSV export
    csv_resp = client.get(
        f"/api/v1/exams/{exam['id']}/mark-list?subject_id={math['id']}&download_csv=true",
        headers=teacher_hdr,
    )
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]

    # Publish results
    pub = client.post(
        f"/api/v1/exams/{exam['id']}/publish?class_id={student['class_id']}",
        headers=admin_hdr,
    )
    assert pub.status_code == 200
    snap = pub.json()[0]
    assert snap["is_passed"] is True
    assert float(snap["gpa_without_fourth"]) == 4.5
    assert float(snap["gpa"]) == 5.0
    assert snap["letter_grade"] == "A+"
    assert snap["class_rank"] == 1

    # Public Online Result lookup
    online = client.get(
        f"/api/v1/exams/{exam['id']}/online-result?student_code={student['student_code']}",
    )
    assert online.status_code == 200
    assert float(online.json()["gpa"]) == 5.0
