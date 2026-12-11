import pytest
from django.test import override_settings

from apps.equipment.models import Equipment, EquipmentCategory

pytestmark = pytest.mark.django_db
URL = "/api/v1/equipment/"


@pytest.fixture
def free_weights():
    return EquipmentCategory.objects.get(slug="free-weights")


def test_categories_and_catalog_are_seeded(auth):
    res = auth.get(URL + "categories/")
    assert [c["slug"] for c in res.data][:2] == ["free-weights", "bodyweight"]
    res = auth.get(URL + "catalog/", {"category": "bodyweight"})
    assert res.status_code == 200
    assert all(item["category"]["slug"] == "bodyweight" for item in res.data["results"])
    res = auth.get(URL + "catalog/", {"search": "гиря"})
    assert [i["slug"] for i in res.data["results"]] == ["kettlebell"]


def test_add_from_catalog_fills_name_and_category(auth):
    kb = Equipment.objects.get(slug="kettlebell")
    res = auth.post(URL, {"catalog_item": kb.id, "weight_kg": "16"}, format="json")
    assert res.status_code == 201, res.data
    assert res.data["name"] == "Гиря"
    assert res.data["category"] == kb.category_id
    assert res.data["is_custom"] is False


def test_create_custom_equipment(auth, free_weights):
    payload = {
        "name": "Самодельная штанга",
        "category": free_weights.id,
        "weight_kg": "22",
        "attributes": {"bar_weight_kg": 12, "plates": [{"kg": 5, "count": 2}]},
    }
    res = auth.post(URL, payload, format="json")
    assert res.status_code == 201, res.data
    assert res.data["is_custom"] is True
    assert res.data["attributes"]["bar_weight_kg"] == 12


def test_custom_requires_name_and_category(auth):
    assert auth.post(URL, {"weight_kg": "5"}, format="json").status_code == 400


def test_weight_range_validation(auth, free_weights):
    payload = {
        "name": "Гантели",
        "category": free_weights.id,
        "weight_min_kg": 10,
        "weight_max_kg": 2,
    }
    assert auth.post(URL, payload, format="json").status_code == 400


def test_update_disable_and_delete(auth, free_weights):
    item = auth.post(URL, {"name": "Гантели", "category": free_weights.id}, format="json").data
    res = auth.patch(f"{URL}{item['id']}/", {"is_available": False}, format="json")
    assert res.data["is_available"] is False
    assert auth.get(URL, {"is_available": "true"}).data["count"] == 0
    assert auth.delete(f"{URL}{item['id']}/").status_code == 204
    assert auth.get(URL).data["count"] == 0


def test_isolation_between_users(auth, other_auth, free_weights):
    item = auth.post(URL, {"name": "Гантели", "category": free_weights.id}, format="json").data
    assert other_auth.get(URL).data["count"] == 0
    assert other_auth.get(f"{URL}{item['id']}/").status_code == 404
    assert other_auth.patch(f"{URL}{item['id']}/", {"name": "x"}, format="json").status_code == 404
    assert other_auth.delete(f"{URL}{item['id']}/").status_code == 404


@override_settings(FREE_PLAN_MAX_EQUIPMENT=1)
def test_free_plan_equipment_limit(auth, user, free_weights):
    payload = {"name": "Гантели", "category": free_weights.id}
    assert auth.post(URL, payload, format="json").status_code == 201
    res = auth.post(URL, payload, format="json")
    assert res.status_code == 400
    user.plan = "premium"
    user.save()
    assert auth.post(URL, payload, format="json").status_code == 201
