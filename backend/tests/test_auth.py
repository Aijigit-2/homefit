import re

import pytest
from django.core import mail

from apps.users.models import User

pytestmark = pytest.mark.django_db
REGISTER = "/api/v1/auth/register/"
LOGIN = "/api/v1/auth/login/"


def register(api, **overrides):
    payload = {"email": "New@Example.com", "password": "Str0ng-pass!", "consent": True}
    payload.update(overrides)
    return api.post(REGISTER, payload, format="json")


def test_register_returns_tokens_and_creates_profile(api):
    res = register(api)
    assert res.status_code == 201, res.data
    assert {"access", "refresh", "user"} <= res.data.keys()
    user = User.objects.get(email="new@example.com")
    assert user.profile is not None
    assert user.consent_accepted_at is not None


def test_register_requires_consent(api):
    res = register(api, consent=False)
    assert res.status_code == 400
    assert "consent" in res.data


def test_register_rejects_duplicate_email_case_insensitive(api, user):
    res = register(api, email="ALICE@example.com")
    assert res.status_code == 400


def test_register_rejects_weak_password(api):
    res = register(api, password="12345678")
    assert res.status_code == 400


def test_login_refresh_logout_flow(api, user):
    res = api.post(LOGIN, {"email": "Alice@Example.com", "password": "Str0ng-pass!"}, format="json")
    assert res.status_code == 200, res.data
    refresh = res.data["refresh"]

    res = api.post("/api/v1/auth/refresh/", {"refresh": refresh}, format="json")
    assert res.status_code == 200
    new_refresh = res.data["refresh"]
    # Rotation blacklists the old refresh token.
    assert api.post("/api/v1/auth/refresh/", {"refresh": refresh}, format="json").status_code == 401

    api.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
    assert (
        api.post("/api/v1/auth/logout/", {"refresh": new_refresh}, format="json").status_code == 205
    )
    assert (
        api.post("/api/v1/auth/refresh/", {"refresh": new_refresh}, format="json").status_code
        == 401
    )


def test_login_wrong_password(api, user):
    res = api.post(LOGIN, {"email": user.email, "password": "nope"}, format="json")
    assert res.status_code == 401


def test_password_reset_flow(api, user):
    res = api.post("/api/v1/auth/password-reset/", {"email": user.email}, format="json")
    assert res.status_code == 200
    assert len(mail.outbox) == 1
    body = mail.outbox[0].body
    uid = re.search(r"uid: (\S+)", body).group(1)
    token = re.search(r"token: (\S+)", body).group(1)

    res = api.post(
        "/api/v1/auth/password-reset/confirm/",
        {"uid": uid, "token": token, "new_password": "An0ther-pass!"},
        format="json",
    )
    assert res.status_code == 200, res.data
    user.refresh_from_db()
    assert user.check_password("An0ther-pass!")
    # Token is single use: the password hash changed.
    res = api.post(
        "/api/v1/auth/password-reset/confirm/",
        {"uid": uid, "token": token, "new_password": "Th1rd-pass!!"},
        format="json",
    )
    assert res.status_code == 400


def test_password_reset_unknown_email_does_not_leak(api):
    res = api.post("/api/v1/auth/password-reset/", {"email": "ghost@example.com"}, format="json")
    assert res.status_code == 200
    assert len(mail.outbox) == 0


def test_delete_account_removes_data(auth, user):
    auth.post("/api/v1/locations/", {"name": "Дом"}, format="json")
    res = auth.post("/api/v1/auth/delete-account/", {"password": "wrong"}, format="json")
    assert res.status_code == 400
    res = auth.post("/api/v1/auth/delete-account/", {"password": "Str0ng-pass!"}, format="json")
    assert res.status_code == 204
    assert not User.objects.filter(pk=user.pk).exists()


def test_endpoints_require_auth(api):
    for url in ("/api/v1/profile/", "/api/v1/equipment/", "/api/v1/locations/"):
        assert api.get(url).status_code == 401
