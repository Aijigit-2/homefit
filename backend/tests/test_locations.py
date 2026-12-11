import pytest
from django.test import override_settings

from apps.equipment.models import EquipmentCategory, UserEquipment

pytestmark = pytest.mark.django_db
URL = "/api/v1/locations/"


@pytest.fixture
def gear(user):
    cat = EquipmentCategory.objects.get(slug="bodyweight")
    return [
        UserEquipment.objects.create(owner=user, name=n, category=cat)
        for n in ("Турник", "Брусья", "Гантели")
    ]


def test_create_location_with_equipment(auth, gear):
    payload = {
        "name": "Мой домашний спортзал",
        "type": "home",
        "equipment_ids": [g.id for g in gear],
    }
    res = auth.post(URL, payload, format="json")
    assert res.status_code == 201, res.data
    assert res.data["equipment_count"] == 3
    assert {e["name"] for e in res.data["equipment"]} == {"Турник", "Брусья", "Гантели"}


def test_cannot_attach_someone_elses_equipment(auth, other_user):
    cat = EquipmentCategory.objects.first()
    foreign = UserEquipment.objects.create(owner=other_user, name="Чужая гиря", category=cat)
    res = auth.post(URL, {"name": "Дом", "equipment_ids": [foreign.id]}, format="json")
    assert res.status_code == 400
    loc = auth.post(URL, {"name": "Дом"}, format="json").data
    res = auth.post(f"{URL}{loc['id']}/equipment/", {"equipment_ids": [foreign.id]}, format="json")
    assert res.status_code == 400


def test_replace_add_toggle_and_remove_equipment(auth, gear):
    loc = auth.post(URL, {"name": "Улица", "type": "outdoor"}, format="json").data
    res = auth.patch(f"{URL}{loc['id']}/", {"equipment_ids": [gear[0].id]}, format="json")
    assert res.data["equipment_count"] == 1

    res = auth.post(
        f"{URL}{loc['id']}/equipment/", {"equipment_ids": [gear[0].id, gear[1].id]}, format="json"
    )
    assert res.data["equipment_count"] == 2

    res = auth.patch(
        f"{URL}{loc['id']}/equipment/{gear[1].id}/", {"is_available": False}, format="json"
    )
    assert res.status_code == 200
    item = next(e for e in res.data["equipment"] if e["id"] == gear[1].id)
    assert item["is_available_here"] is False

    assert auth.delete(f"{URL}{loc['id']}/equipment/{gear[1].id}/").status_code == 204
    assert auth.get(f"{URL}{loc['id']}/").data["equipment_count"] == 1


def test_copy_equipment_between_locations(auth, gear):
    home = auth.post(
        URL, {"name": "Дом", "equipment_ids": [g.id for g in gear]}, format="json"
    ).data
    trip = auth.post(URL, {"name": "Поездка", "type": "travel"}, format="json").data
    res = auth.post(
        f"{URL}{home['id']}/copy-equipment/", {"target_location": trip["id"]}, format="json"
    )
    assert res.status_code == 200, res.data
    assert res.data["id"] == trip["id"]
    assert res.data["equipment_count"] == 3


def test_copy_to_foreign_location_rejected(auth, other_auth):
    home = auth.post(URL, {"name": "Дом"}, format="json").data
    foreign = other_auth.post(URL, {"name": "Чужой"}, format="json").data
    res = auth.post(
        f"{URL}{home['id']}/copy-equipment/", {"target_location": foreign["id"]}, format="json"
    )
    assert res.status_code == 400


def test_filter_equipment_by_location(auth, gear):
    loc = auth.post(URL, {"name": "Дом", "equipment_ids": [gear[0].id]}, format="json").data
    res = auth.get("/api/v1/equipment/", {"location": loc["id"]})
    assert [e["id"] for e in res.data["results"]] == [gear[0].id]
    assert res.data["results"][0]["location_ids"] == [loc["id"]]


def test_single_default_location(auth):
    a = auth.post(URL, {"name": "A", "is_default": True}, format="json").data
    auth.post(URL, {"name": "B", "is_default": True}, format="json")
    assert auth.get(f"{URL}{a['id']}/").data["is_default"] is False


def test_isolation(auth, other_auth):
    loc = auth.post(URL, {"name": "Дом"}, format="json").data
    assert other_auth.get(URL).data["count"] == 0
    assert other_auth.get(f"{URL}{loc['id']}/").status_code == 404
    assert other_auth.delete(f"{URL}{loc['id']}/").status_code == 404
    assert (
        other_auth.post(
            f"{URL}{loc['id']}/equipment/", {"equipment_ids": []}, format="json"
        ).status_code
        == 404
    )


@override_settings(FREE_PLAN_MAX_LOCATIONS=2)
def test_free_plan_location_limit(auth):
    for name in ("A", "B"):
        assert auth.post(URL, {"name": name}, format="json").status_code == 201
    res = auth.post(URL, {"name": "C"}, format="json")
    assert res.status_code == 400
    assert res.data["code"][0] == "plan_limit"
