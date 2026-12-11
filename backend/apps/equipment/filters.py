import django_filters

from .models import Equipment, UserEquipment


class CatalogFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug")

    class Meta:
        model = Equipment
        fields = ("category",)


class UserEquipmentFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug")
    location = django_filters.NumberFilter(field_name="location_links__location_id")

    class Meta:
        model = UserEquipment
        fields = ("category", "is_available", "location")
