from django.conf import settings
from rest_framework import serializers

from .models import Equipment, EquipmentCategory, UserEquipment


class EquipmentCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EquipmentCategory
        fields = ("id", "slug", "name", "name_ru", "icon")


class CatalogItemSerializer(serializers.ModelSerializer):
    category = EquipmentCategorySerializer(read_only=True)

    class Meta:
        model = Equipment
        fields = (
            "id",
            "slug",
            "name",
            "name_ru",
            "category",
            "description",
            "image",
            "has_weight",
            "is_adjustable",
            "default_attributes",
        )


class UserEquipmentSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=EquipmentCategory.objects.all(), required=False
    )
    category_detail = EquipmentCategorySerializer(source="category", read_only=True)
    catalog_item = serializers.PrimaryKeyRelatedField(
        queryset=Equipment.objects.all(), required=False, allow_null=True
    )
    name = serializers.CharField(max_length=120, required=False)
    is_custom = serializers.BooleanField(read_only=True)
    location_ids = serializers.SerializerMethodField()

    class Meta:
        model = UserEquipment
        fields = (
            "id",
            "catalog_item",
            "is_custom",
            "name",
            "category",
            "category_detail",
            "photo",
            "description",
            "manufacturer",
            "weight_kg",
            "weight_min_kg",
            "weight_max_kg",
            "quantity",
            "attributes",
            "storage_place",
            "is_available",
            "location_ids",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("created_at", "updated_at")

    def get_location_ids(self, obj) -> list[int]:
        return [link.location_id for link in obj.location_links.all()]

    def validate_attributes(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Ожидается объект.")
        return value

    def validate(self, attrs):
        catalog_item = attrs.get("catalog_item", getattr(self.instance, "catalog_item", None))
        # Catalog items fill in name/category; custom items must provide them.
        if catalog_item is not None:
            attrs.setdefault("name", catalog_item.name_ru)
            attrs.setdefault("category", catalog_item.category)
        if self.instance is None:
            if not attrs.get("name"):
                raise serializers.ValidationError({"name": "Укажите название."})
            if not attrs.get("category"):
                raise serializers.ValidationError({"category": "Выберите категорию."})

        wmin = attrs.get("weight_min_kg", getattr(self.instance, "weight_min_kg", None))
        wmax = attrs.get("weight_max_kg", getattr(self.instance, "weight_max_kg", None))
        if wmin is not None and wmax is not None and wmin > wmax:
            raise serializers.ValidationError(
                {"weight_max_kg": "Максимальный вес меньше минимального."}
            )

        request = self.context.get("request")
        if self.instance is None and request and not request.user.is_premium:
            if request.user.equipment.count() >= settings.FREE_PLAN_MAX_EQUIPMENT:
                raise serializers.ValidationError(
                    {
                        "detail": "Достигнут лимит оборудования бесплатного плана.",
                        "code": "plan_limit",
                    }
                )
        return attrs
