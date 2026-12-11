from django.contrib import admin

from .models import Equipment, EquipmentCategory, UserEquipment


@admin.register(EquipmentCategory)
class EquipmentCategoryAdmin(admin.ModelAdmin):
    list_display = ("name_ru", "name", "slug", "order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ("name_ru", "name", "category", "has_weight", "is_adjustable")
    list_filter = ("category",)
    search_fields = ("name", "name_ru")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(UserEquipment)
class UserEquipmentAdmin(admin.ModelAdmin):
    list_display = ("name", "owner", "category", "quantity", "is_available")
    list_filter = ("category", "is_available")
    search_fields = ("name", "owner__email")
    raw_id_fields = ("owner", "catalog_item")
