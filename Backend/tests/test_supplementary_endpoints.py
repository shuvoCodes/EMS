"""Smoke tests for newly added operational endpoints."""

from pathlib import Path

from fastapi.testclient import TestClient

from app.routers import additional
from tests.conftest import auth_headers


def test_upload_dashboard_settings_and_ready(client: TestClient) -> None:
    headers = auth_headers(client, "admin", "admin123")
    upload = client.post(
        "/api/v1/uploads",
        headers=headers,
        files={"file": ("photo.png", b"png-data", "image/png")},
    )
    assert upload.status_code == 200
    assert upload.json()["url"].startswith("/uploads/")
    Path("uploads", upload.json()["filename"]).unlink()

    dashboard = client.get("/api/v1/dashboard/admin", headers=headers)
    assert dashboard.status_code == 200
    assert "total_students" in dashboard.json()

    settings = client.patch(
        "/api/v1/settings",
        headers=headers,
        json={"weekly_off": ["Friday"], "auto_sms": {"absent": True}},
    )
    assert settings.status_code == 200
    assert settings.json()["weekly_off"] == ["Friday"]

    ready = client.get("/health/ready")
    assert ready.status_code == 200
    assert ready.json()["database"] == "ok"


def test_forgot_and_reset_password(client: TestClient, monkeypatch) -> None:
    monkeypatch.setattr(additional, "randbelow", lambda _: 123456)
    forgot = client.post("/api/v1/auth/forgot-password", json={"username": "admin"})
    assert forgot.status_code == 200

    reset = client.post(
        "/api/v1/auth/reset-password",
        json={"username": "admin", "otp": "123456", "new_password": "new-admin-password"},
    )
    assert reset.status_code == 200

    login = client.post(
        "/api/v1/auth/login",
        data={"username": "admin", "password": "new-admin-password"},
    )
    assert login.status_code == 200


def test_academic_taxonomy_patch_and_set_current(client: TestClient) -> None:
    headers = auth_headers(client, "admin", "admin123")
    patch = client.patch(
        "/api/v1/academic/classes/1",
        headers=headers,
        json={"name": "Class 10 Updated"},
    )
    assert patch.status_code == 200

    current = client.post(
        "/api/v1/academic/years/1/set-current",
        headers=headers,
    )
    assert current.status_code == 200
    assert current.json()["is_current"] is True
