from django.contrib import admin

from .models import Location, LocationEquipment


class LocationEquipmentInline(admin.TabularInline):
    model = LocationEquipment
    raw_id_fields = ("user_equipment",)
    extra = 0


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ("name", "owner", "type", "is_available", "is_default")
    list_filter = ("type", "is_available")
    search_fields = ("name", "owner__email")
    raw_id_fields = ("owner",)
    inlines = (LocationEquipmentInline,)
