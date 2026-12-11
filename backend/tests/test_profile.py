import pytest

pytestmark = pytest.mark.django_db
URL = "/api/v1/profile/"


def test_get_profile(auth, user):
    res = auth.get(URL)
    assert res.status_code == 200
    assert res.data["user"]["email"] == user.email
    assert res.data["onboarding_completed"] is False


def test_patch_profile(auth):
    payload = {
        "user": {"first_name": "Алиса"},
        "age": 28,
        "height_cm": "170.5",
        "weight_kg": "62",
        "fitness_level": "beginner",
        "goal": "strength",
        "training_days_per_week": 3,
        "training_weekdays": [4, 0, 2, 2],
        "workout_duration_min": 45,
        "onboarding_completed": True,
    }
    res = auth.patch(URL, payload, format="json")
    assert res.status_code == 200, res.data
    assert res.data["user"]["first_name"] == "Алиса"
    assert res.data["training_weekdays"] == [0, 2, 4]
    assert res.data["goal"] == "strength"


@pytest.mark.parametrize(
    "payload",
    [{"age": 5}, {"goal": "flying"}, {"training_days_per_week": 9}, {"training_weekdays": [7]}],
)
def test_patch_profile_validation(auth, payload):
    assert auth.patch(URL, payload, format="json").status_code == 400


def test_email_and_plan_are_read_only(auth, user):
    auth.patch(URL, {"user": {"email": "x@y.z", "plan": "premium"}}, format="json")
    user.refresh_from_db()
    assert user.email == "alice@example.com"
    assert user.plan == "free"


def test_statistics(auth):
    res = auth.get(URL + "statistics/")
    assert res.status_code == 200
    assert res.data["equipment_count"] == 0
