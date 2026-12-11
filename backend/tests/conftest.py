import pytest
from django.core.cache import cache
from rest_framework.test import APIClient

from apps.users.models import User


@pytest.fixture(autouse=True)
def _test_settings(settings):
    settings.SECURE_SSL_REDIRECT = False
    settings.EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
    cache.clear()


@pytest.fixture
def api():
    return APIClient()


def _make_user(email):
    return User.objects.create_user(email=email, password="Str0ng-pass!")


@pytest.fixture
def user(db):
    return _make_user("alice@example.com")


@pytest.fixture
def other_user(db):
    return _make_user("bob@example.com")


@pytest.fixture
def auth(api, user):
    api.force_authenticate(user)
    return api


@pytest.fixture
def other_auth(other_user):
    client = APIClient()
    client.force_authenticate(other_user)
    return client
