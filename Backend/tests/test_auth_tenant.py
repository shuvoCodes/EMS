"""Tests for OAuth2PasswordRequestForm authentication, RBAC, and Website CMS."""

from pathlib import Path

from fastapi.testclient import TestClient

from app.core import uploads
from tests.conftest import auth_headers


def test_oauth2_login_username_and_email(client: TestClient) -> None:
    # Login with username via form-encoded OAuth2PasswordRequestForm
    resp = client.post("/api/v1/auth/login", data={"username": "admin", "password": "admin123"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["role"] == "admin"

    # Login with email
    resp_email = client.post(
        "/api/v1/auth/login",
        data={"username": "teacher@eduexpert24.com", "password": "teacher123"},
    )
    assert resp_email.status_code == 200
    assert resp_email.json()["user"]["role"] == "teacher"

    # Invalid password rejected
    bad = client.post("/api/v1/auth/login", data={"username": "admin", "password": "wrong"})
    assert bad.status_code == 401


def test_refresh_token_and_rbac(client: TestClient) -> None:
    login = client.post("/api/v1/auth/login", data={"username": "student", "password": "student123"})
    assert login.status_code == 200
    tokens = login.json()

    # Refresh token exchange
    refreshed = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert refreshed.status_code == 200
    assert refreshed.json()["access_token"]

    # Student cannot create admin user
    student_headers = {"Authorization": f"Bearer {tokens['access_token']}"}
    forbidden = client.post(
        "/api/v1/auth/users",
        headers=student_headers,
        json={"username": "hacker", "password": "1234", "full_name": "H", "role": "admin"},
    )
    assert forbidden.status_code == 403


def test_refresh_rotation_and_logout(client: TestClient) -> None:
    login = client.post("/api/v1/auth/login", data={"username": "admin", "password": "admin123"})
    tokens = login.json()

    refreshed = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert refreshed.status_code == 200

    reused = client.post("/api/v1/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert reused.status_code == 401

    current = refreshed.json()
    logout = client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {current['access_token']}"},
        json={"refresh_token": current["refresh_token"]},
    )
    assert logout.status_code == 200
    assert client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": current["refresh_token"]},
    ).status_code == 401


def test_login_lockout_after_five_failures(client: TestClient) -> None:
    for _ in range(5):
        response = client.post(
            "/api/v1/auth/login",
            data={"username": "admin", "password": "wrong"},
        )
        assert response.status_code == 401

    locked = client.post(
        "/api/v1/auth/login",
        data={"username": "admin", "password": "admin123"},
    )
    assert locked.status_code == 401


def test_admin_user_creation_uses_current_institution(client: TestClient) -> None:
    headers = auth_headers(client, "admin", "admin123")
    response = client.post(
        "/api/v1/auth/users",
        headers=headers,
        json={
            "username": "tenant-safe-user",
            "password": "1234",
            "full_name": "Tenant Safe",
            "role": "teacher",
            "institution_id": 999,
        },
    )
    assert response.status_code == 201
    assert response.json()["institution_id"] == 1


def test_user_can_update_profile_and_upload_image(
    client: TestClient,
    tmp_path: Path,
    monkeypatch,
) -> None:
    headers = auth_headers(client, "student", "student123")

    update = client.patch(
        "/api/v1/auth/me",
        headers=headers,
        json={"full_name": "Student Profile", "phone": "01700000000"},
    )
    assert update.status_code == 200
    assert update.json()["full_name"] == "Student Profile"
    assert update.json()["phone"] == "01700000000"

    monkeypatch.setattr(uploads, "UPLOAD_ROOT", tmp_path)
    png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    upload = client.post(
        "/api/v1/auth/me/profile-image",
        headers=headers,
        files={"file": ("avatar.png", png, "image/png")},
    )
    assert upload.status_code == 200
    assert upload.json()["profile_image_url"].startswith("/uploads/")
    assert (tmp_path / upload.json()["profile_image_url"].split("/")[-1]).exists()


def test_public_cms_and_visitor_analytics(client: TestClient) -> None:
    pub1 = client.get("/api/v1/institutions/public/EDU-EXPERT-DEMO")
    assert pub1.status_code == 200
    assert pub1.json()["visitor_today"] == 1
    assert pub1.json()["visitor_total"] == 1

    pub2 = client.get("/api/v1/institutions/public/EDU-EXPERT-DEMO")
    assert pub2.status_code == 200
    assert pub2.json()["visitor_total"] == 2

    admin_hdr = auth_headers(client, "admin", "admin123")
    upd = client.put(
        "/api/v1/institutions/current/cms",
        headers=admin_hdr,
        json={"principal_speech": "Updated speech for 2026"},
    )
    assert upd.status_code == 200
    assert upd.json()["principal_speech"] == "Updated speech for 2026"
