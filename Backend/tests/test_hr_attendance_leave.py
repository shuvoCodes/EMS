"""Tests for Student/Employee Attendance, Monthly Calendar, Leave workflow, and Payroll."""

from datetime import date, timedelta

from fastapi.testclient import TestClient

from tests.conftest import auth_headers


def test_student_attendance_and_calendar(client: TestClient) -> None:
    teacher_hdr = auth_headers(client, "teacher", "teacher123")
    years = client.get("/api/v1/academic/years", headers=teacher_hdr).json()
    students = client.get("/api/v1/students", headers=teacher_hdr).json()
    student = students[0]
    today = date.today()
    yesterday = today - timedelta(days=1)

    mark = client.post(
        "/api/v1/attendance/students/mark",
        headers=teacher_hdr,
        json={
            "academic_year_id": years[0]["id"],
            "class_id": student["class_id"],
            "attendance_date": str(yesterday),
            "records": [{"student_id": student["id"], "status": "Present", "is_late": True}],
        },
    )
    assert mark.status_code == 200
    assert mark.json()[0]["is_late"] is True

    prev3 = client.get(
        f"/api/v1/attendance/students/previous-3-days?class_id={student['class_id']}",
        headers=teacher_hdr,
    )
    assert prev3.status_code == 200
    assert prev3.json()[0]["present"] == 1

    cal = client.get(
        f"/api/v1/attendance/students/{student['id']}/monthly-calendar?year=2026&month=12",
        headers=teacher_hdr,
    )
    assert cal.status_code == 200
    victory_day = next(d for d in cal.json()["days"] if d["date"] == "2026-12-16")
    assert "H" in victory_day["event_codes"]
    assert victory_day["open_day"] is False


def test_employee_punch_leave_and_payroll(client: TestClient) -> None:
    teacher_hdr = auth_headers(client, "teacher", "teacher123")
    admin_hdr = auth_headers(client, "admin", "admin123")
    acct_hdr = auth_headers(client, "accountant", "accountant123")

    punch_in = client.post("/api/v1/attendance/employees/punch-in", headers=teacher_hdr, json={})
    assert punch_in.status_code == 200
    assert punch_in.json()["status"] == "Present"

    punch_out = client.post("/api/v1/attendance/employees/punch-out", headers=teacher_hdr, json={})
    assert punch_out.status_code == 200
    assert punch_out.json()["out_time"] is not None

    # Leave workflow
    leave = client.post(
        "/api/v1/leaves",
        headers=teacher_hdr,
        json={
            "leave_type": "Casual Leave (CL)",
            "leave_from": "2026-12-20",
            "leave_to": "2026-12-21",
            "reason": "Family function",
        },
    )
    assert leave.status_code == 201
    assert leave.json()["leave_days"] == 2

    reviewed = client.post(
        f"/api/v1/leaves/{leave.json()['id']}/review",
        headers=admin_hdr,
        json={"status": "approved", "review_note": "Approved"},
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["status"] == "approved"

    # Payroll generate + pay
    payroll = client.post(
        "/api/v1/hr/payroll/generate",
        headers=acct_hdr,
        json={"salary_year": 2026, "salary_month": 12, "allowances": 2000, "deductions": 0},
    )
    assert payroll.status_code == 201
    rec_id = payroll.json()[0]["id"]

    accounts = client.get("/api/v1/accounts/ledger-accounts", headers=acct_hdr).json()
    paid = client.post(
        f"/api/v1/hr/payroll/{rec_id}/pay",
        headers=acct_hdr,
        json={"ledger_account_id": accounts[0]["id"]},
    )
    assert paid.status_code == 200
    assert paid.json()["status"] == "paid"
    assert paid.json()["voucher_ref"].startswith("EX-")
