"""Tests for Inventory sales -> Day Book, Assets, Certificates/PDFs, Notices/SMS, and Mobile APIs."""

from fastapi.testclient import TestClient

from tests.conftest import auth_headers


def test_inventory_sale_assets_documents_and_mobile(client: TestClient) -> None:
    admin_hdr = auth_headers(client, "admin", "admin123")
    teacher_hdr = auth_headers(client, "teacher", "teacher123")
    student_hdr = auth_headers(client, "student", "student123")

    students = client.get("/api/v1/students", headers=admin_hdr).json()
    employees = client.get("/api/v1/hr/employees", headers=admin_hdr).json()
    accounts = client.get("/api/v1/accounts/ledger-accounts", headers=admin_hdr).json()
    years = client.get("/api/v1/academic/years", headers=admin_hdr).json()
    student = students[0]
    emp = employees[0]

    # Inventory item + sale posting to Day Book
    item = client.post(
        "/api/v1/inventory/items",
        headers=admin_hdr,
        json={"sku": "LOGO-01", "name": "School Crest Badge", "unit_price": 120, "stock_quantity": 50},
    ).json()
    sale = client.post(
        "/api/v1/inventory/sales",
        headers=admin_hdr,
        json={
            "item_id": item["id"],
            "student_id": student["id"],
            "buyer_name": student["name"],
            "quantity": 2,
            "ledger_account_id": accounts[0]["id"],
            "day_book_head": "Logo Sale",
        },
    )
    assert sale.status_code == 201
    assert sale.json()["total_amount"] == "240.00"

    # Fixed asset
    asset = client.post(
        "/api/v1/assets",
        headers=admin_hdr,
        json={"asset_code": "AST-001", "name": "Smart Projector", "category": "IT"},
    )
    assert asset.status_code == 201

    # Certificate + PDF
    cert = client.post(
        "/api/v1/documents/certificates",
        headers=admin_hdr,
        json={
            "student_id": student["id"],
            "certificate_type": "Testimonial",
            "ssc_board": "Chattogram",
            "ssc_gpa": "5.00",
        },
    ).json()
    cert_pdf = client.get(f"/api/v1/documents/certificates/{cert['id']}/pdf", headers=admin_hdr)
    assert cert_pdf.status_code == 200
    assert cert_pdf.content.startswith(b"%PDF")

    # Exam Admit Card & Seat Plan 4-up PDF
    exam = client.post(
        "/api/v1/exams",
        headers=admin_hdr,
        json={"academic_year_id": years[0]["id"], "name": "Mid Term"},
    ).json()
    admit_pdf = client.get(
        f"/api/v1/documents/exams/{exam['id']}/admit-card/{student['id']}/pdf",
        headers=admin_hdr,
    )
    seat_pdf = client.get(
        f"/api/v1/documents/exams/{exam['id']}/seat-plan/{student['class_id']}/pdf",
        headers=admin_hdr,
    )
    st_id_pdf = client.get(f"/api/v1/documents/students/{student['id']}/id-card/pdf", headers=admin_hdr)
    emp_id_pdf = client.get(f"/api/v1/documents/employees/{emp['id']}/id-card/pdf", headers=admin_hdr)
    assert admit_pdf.content.startswith(b"%PDF")
    assert seat_pdf.content.startswith(b"%PDF")
    assert st_id_pdf.content.startswith(b"%PDF")
    assert emp_id_pdf.content.startswith(b"%PDF")

    # Mobile Teacher & Student Dashboards
    t_dash = client.get(f"/api/v1/mobile/teacher/dashboard?class_id={student['class_id']}", headers=teacher_hdr)
    s_dash = client.get("/api/v1/mobile/student/dashboard", headers=student_hdr)
    assert t_dash.status_code == 200
    assert s_dash.status_code == 200
    assert s_dash.json()["student"]["student_code"] == student["student_code"]
