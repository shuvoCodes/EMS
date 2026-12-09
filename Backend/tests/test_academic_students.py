"""Tests for Admission workflow, Student directory, Routines, Calendar, and Auto Promotion."""

from fastapi.testclient import TestClient

from tests.conftest import auth_headers


def test_admission_approval_and_auto_promotion(client: TestClient) -> None:
    admin_hdr = auth_headers(client, "admin", "admin123")

    years = client.get("/api/v1/academic/years", headers=admin_hdr).json()
    classes = client.get("/api/v1/academic/classes", headers=admin_hdr).json()
    year_2026 = years[0]
    class_9 = next(c for c in classes if c["numeric_level"] == 9)
    class_10 = next(c for c in classes if c["numeric_level"] == 10)

    # Submit admission to Class 9
    adm = client.post(
        "/api/v1/admissions",
        headers=admin_hdr,
        json={
            "academic_year_id": year_2026["id"],
            "class_id": class_9["id"],
            "student_name": "Nadia Islam",
            "father_name": "Karim Islam",
            "mother_name": "Jahanara Begum",
            "mobile": "01799001122",
        },
    )
    assert adm.status_code == 201
    adm_id = adm.json()["id"]

    # Approve -> auto-enrolls Student
    dec = client.post(
        f"/api/v1/admissions/{adm_id}/decide",
        headers=admin_hdr,
        json={"status": "approved", "class_roll": 5},
    )
    assert dec.status_code == 200
    enrolled_id = dec.json()["enrolled_student_id"]
    assert enrolled_id is not None

    # Create Academic Year 2027 and auto-promote Class 9 -> Class 10
    year_2027 = client.post(
        "/api/v1/academic/years",
        headers=admin_hdr,
        json={"name": "2027", "is_current": False},
    ).json()

    promo = client.post(
        "/api/v1/academic/auto-promote",
        headers=admin_hdr,
        json={
            "source_academic_year_id": year_2026["id"],
            "source_class_id": class_9["id"],
            "target_academic_year_id": year_2027["id"],
            "target_class_id": class_10["id"],
            "promote_only_passed": False,
        },
    )
    assert promo.status_code == 200
    assert promo.json()["promoted_count"] == 1
    assert enrolled_id in promo.json()["promoted_student_ids"]
