from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models

from apps.common.models import TimeStampedModel
from apps.common.uploads import equipment_upload_to


class EquipmentCategory(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=64)  # English name, e.g. "Free Weights"
    name_ru = models.CharField(max_length=64)
    icon = models.CharField(max_length=48, blank=True)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "equipment_categories"
        ordering = ("order", "id")
        verbose_name_plural = "equipment categories"

    def __str__(self):
        return self.name_ru


class Equipment(models.Model):
    """Shared catalog item, managed by admins."""

    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    name_ru = models.CharField(max_length=120)
    category = models.ForeignKey(EquipmentCategory, on_delete=models.PROTECT, related_name="items")
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="catalog/", null=True, blank=True)
    has_weight = models.BooleanField(default=False)
    is_adjustable = models.BooleanField(default=False)
    default_attributes = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = "equipment"
        ordering = ("category__order", "name_ru")

    def __str__(self):
        return self.name_ru


class UserEquipment(TimeStampedModel):
    """An item in a user's personal gym: from the catalog or fully custom."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="equipment"
    )
    catalog_item = models.ForeignKey(
        Equipment, on_delete=models.SET_NULL, null=True, blank=True, related_name="user_items"
    )
    name = models.CharField(max_length=120)
    category = models.ForeignKey(EquipmentCategory, on_delete=models.PROTECT, related_name="+")
    photo = models.ImageField(upload_to=equipment_upload_to, null=True, blank=True)
    description = models.TextField(blank=True)
    manufacturer = models.CharField(max_length=120, blank=True)
    weight_kg = models.DecimalField(
        max_digits=6, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(0)]
    )
    weight_min_kg = models.DecimalField(
        max_digits=6, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(0)]
    )
    weight_max_kg = models.DecimalField(
        max_digits=6, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(0)]
    )
    quantity = models.PositiveSmallIntegerField(default=1, validators=[MinValueValidator(1)])
    # Free-form specs, e.g. {"bar_weight_kg": 12, "plates": [{"kg": 5, "count": 2}]}
    attributes = models.JSONField(default=dict, blank=True)
    storage_place = models.CharField(max_length=120, blank=True)
    is_available = models.BooleanField(default=True)

    class Meta:
        db_table = "user_equipment"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=("owner", "is_available"))]

    def __str__(self):
        return self.name

    @property
    def is_custom(self):
        return self.catalog_item_id is None

    def clean(self):
        if (
            self.weight_min_kg is not None
            and self.weight_max_kg is not None
            and self.weight_min_kg > self.weight_max_kg
        ):
            raise ValidationError({"weight_max_kg": "Максимальный вес меньше минимального."})
