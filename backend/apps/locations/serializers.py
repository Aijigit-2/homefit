from django.conf import settings
from django.db import transaction
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.equipment.models import UserEquipment
from apps.equipment.serializers import EquipmentCategorySerializer

from .models import Location, LocationEquipment


class LocationEquipmentItemSerializer(serializers.ModelSerializer):
    """An equipment item as seen inside one location."""

    id = serializers.IntegerField(source="user_equipment.id", read_only=True)
    name = serializers.CharField(source="user_equipment.name", read_only=True)
    category = EquipmentCategorySerializer(source="user_equipment.category", read_only=True)
    photo = serializers.ImageField(source="user_equipment.photo", read_only=True)
    weight_kg = serializers.DecimalField(
        source="user_equipment.weight_kg", max_digits=6, decimal_places=2, read_only=True
    )
    quantity = serializers.IntegerField(source="user_equipment.quantity", read_only=True)
    is_available_here = serializers.BooleanField(source="is_available", read_only=True)
    is_available_globally = serializers.BooleanField(
        source="user_equipment.is_available", read_only=True
    )

    class Meta:
        model = LocationEquipment
        fields = (
            "id",
            "name",
            "category",
            "photo",
            "weight_kg",
            "quantity",
            "is_available_here",
            "is_available_globally",
        )


@extend_schema_field(OpenApiTypes.INT)
class OwnedEquipmentField(serializers.PrimaryKeyRelatedField):
    """Only accepts equipment that belongs to the requesting user."""

    def get_queryset(self):
        request = self.context.get("request")
        if request is None:
            return UserEquipment.objects.none()
        return UserEquipment.objects.filter(owner=request.user)


class LocationSerializer(serializers.ModelSerializer):
    equipment = LocationEquipmentItemSerializer(source="equipment_links", many=True, read_only=True)
    equipment_ids = OwnedEquipmentField(many=True, write_only=True, required=False)
    equipment_count = serializers.SerializerMethodField()

    class Meta:
        model = Location
        fields = (
            "id",
            "name",
            "type",
            "photo",
            "address",
            "latitude",
            "longitude",
            "description",
            "notes",
            "is_available",
            "is_default",
            "equipment",
            "equipment_ids",
            "equipment_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")

    def get_equipment_count(self, obj) -> int:
        return len(obj.equipment_links.all())

    def validate(self, attrs):
        request = self.context.get("request")
        if self.instance is None and request and not request.user.is_premium:
            if request.user.locations.count() >= settings.FREE_PLAN_MAX_LOCATIONS:
                raise serializers.ValidationError(
                    {
                        "detail": "Достигнут лимит локаций бесплатного плана.",
                        "code": "plan_limit",
                    }
                )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop("equipment_ids", [])
        location = super().create(validated_data)
        self._apply_default(location)
        set_location_equipment(location, items)
        return location

    @transaction.atomic
    def update(self, instance, validated_data):
        items = validated_data.pop("equipment_ids", None)
        location = super().update(instance, validated_data)
        self._apply_default(location)
        if items is not None:
            set_location_equipment(location, items)
        return location

    def _apply_default(self, location):
        if location.is_default:
            Location.objects.filter(owner=location.owner, is_default=True).exclude(
                pk=location.pk
            ).update(is_default=False)


def set_location_equipment(location, items):
    wanted = {item.id for item in items}
    location.equipment_links.exclude(user_equipment_id__in=wanted).delete()
    existing = set(location.equipment_links.values_list("user_equipment_id", flat=True))
    LocationEquipment.objects.bulk_create(
        [LocationEquipment(location=location, user_equipment_id=i) for i in wanted - existing]
    )


class EquipmentIdsSerializer(serializers.Serializer):
    equipment_ids = OwnedEquipmentField(many=True)


class EquipmentAvailabilitySerializer(serializers.Serializer):
    is_available = serializers.BooleanField()


class CopyEquipmentSerializer(serializers.Serializer):
    target_location = serializers.PrimaryKeyRelatedField(queryset=Location.objects.none())

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get("request")
        if request is not None:
            self.fields["target_location"].queryset = Location.objects.filter(owner=request.user)
