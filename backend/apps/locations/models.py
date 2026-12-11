from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from apps.common.models import TimeStampedModel
from apps.common.uploads import location_upload_to


class Location(TimeStampedModel):
    class Type(models.TextChoices):
        HOME = "home", "Дом"
        OUTDOOR = "outdoor", "Улица"
        GYM = "gym", "Фитнес-зал"
        TRAVEL = "travel", "Поездка"
        CUSTOM = "custom", "Другое"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="locations"
    )
    name = models.CharField(max_length=120)
    type = models.CharField(max_length=16, choices=Type.choices, default=Type.HOME)
    photo = models.ImageField(upload_to=location_upload_to, null=True, blank=True)
    address = models.CharField(max_length=255, blank=True)
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        validators=[MinValueValidator(-90), MaxValueValidator(90)],
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
        validators=[MinValueValidator(-180), MaxValueValidator(180)],
    )
    description = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    is_available = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)
    equipment = models.ManyToManyField(
        "equipment.UserEquipment", through="LocationEquipment", related_name="locations"
    )

    class Meta:
        db_table = "locations"
        ordering = ("-is_default", "name")

    def __str__(self):
        return self.name


class LocationEquipment(models.Model):
    location = models.ForeignKey(Location, on_delete=models.CASCADE, related_name="equipment_links")
    user_equipment = models.ForeignKey(
        "equipment.UserEquipment", on_delete=models.CASCADE, related_name="location_links"
    )
    # Lets a user switch an item off for one location only (scenario C).
    is_available = models.BooleanField(default=True)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "location_equipment"
        constraints = [
            models.UniqueConstraint(
                fields=("location", "user_equipment"), name="uniq_location_equipment"
            )
        ]

    def __str__(self):
        return f"{self.location_id}:{self.user_equipment_id}"
