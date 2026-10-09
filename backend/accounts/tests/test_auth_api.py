import pytest
from rest_framework.test import APIClient

from accounts.models import User

pytestmark = pytest.mark.django_db


def test_registration_always_creates_a_veteran_even_if_role_is_submitted():
    response = APIClient().post(
        "/api/v1/auth/register/",
        {
            "display_name": "Asha Kulkarni",
            "email": "ASHA@example.com",
            "phone_number": "+91 98765 43210",
            "password": "S!nky-2026-Cloud-River-882",
            "role": "admin",
        },
        format="json",
    )

    assert response.status_code == 201
    user = User.objects.get(email="asha@example.com")
    assert user.role == User.Role.VETERAN
    assert user.check_password("S!nky-2026-Cloud-River-882")
    assert "password" not in response.json()["data"]["user"]


def test_duplicate_email_returns_field_error():
    User.objects.create_user(email="asha@example.com", password="Some-Strong-Password!2026")

    response = APIClient().post(
        "/api/v1/auth/register/",
        {"display_name": "Asha", "email": "ASHA@example.com", "password": "Another-Strong-Password!2026"},
        format="json",
    )

    assert response.status_code == 400
    assert response.json()["success"] is False
    assert "email" in response.json()["error"]["fields"]


def test_profile_endpoint_requires_authentication_and_returns_current_user():
    user = User.objects.create_user(email="veteran@example.com", display_name="Veteran", password="Some-Strong-Password!2026")
    client = APIClient()

    assert client.get("/api/v1/auth/me/").status_code == 401
    token = client.post(
        "/api/v1/auth/token/",
        {"email": user.email, "password": "Some-Strong-Password!2026"},
        format="json",
    )
    assert token.status_code == 200
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token.json()['access']}")
    profile = client.get("/api/v1/auth/me/")

    assert profile.status_code == 200
    assert profile.json()["data"]["user"]["email"] == user.email


def test_invalid_bearer_token_is_rejected():
    client = APIClient()
    client.credentials(HTTP_AUTHORIZATION="Bearer invalid-token")

    response = client.get("/api/v1/auth/me/")

    assert response.status_code == 401
    assert response.json()["success"] is False


def test_refresh_rotates_token_and_logout_blacklists_it():
    user = User.objects.create_user(email="rotate@example.com", password="Some-Strong-Password!2026")
    client = APIClient()
    pair = client.post(
        "/api/v1/auth/token/",
        {"email": user.email, "password": "Some-Strong-Password!2026"},
        format="json",
    ).json()

    refreshed = client.post("/api/v1/auth/token/refresh/", {"refresh": pair["refresh"]}, format="json")
    assert refreshed.status_code == 200
    assert refreshed.json()["refresh"] != pair["refresh"]

    logout = client.post("/api/v1/auth/logout/", {"refresh": refreshed.json()["refresh"]}, format="json")
    assert logout.status_code == 200
    rejected = client.post("/api/v1/auth/token/refresh/", {"refresh": refreshed.json()["refresh"]}, format="json")
    assert rejected.status_code == 401
