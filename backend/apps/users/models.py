from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from apps.common.models import TimeStampedModel
from apps.common.uploads import avatar_upload_to


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email).lower()
        user = self.model(email=email, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        return self._create_user(email, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    class Plan(models.TextChoices):
        FREE = "free", "Free"
        PREMIUM = "premium", "Premium"

    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=80, blank=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    plan = models.CharField(max_length=16, choices=Plan.choices, default=Plan.FREE)
    language = models.CharField(max_length=8, default="ru")
    consent_accepted_at = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    class Meta:
        db_table = "users"

    def __str__(self):
        return self.email

    @property
    def is_premium(self):
        return self.plan == self.Plan.PREMIUM


class UserProfile(TimeStampedModel):
    class Level(models.TextChoices):
        BEGINNER = "beginner", "Начинающий"
        INTERMEDIATE = "intermediate", "Средний"
        ADVANCED = "advanced", "Продвинутый"

    class Gender(models.TextChoices):
        MALE = "male", "Мужской"
        FEMALE = "female", "Женский"

    class Goal(models.TextChoices):
        MUSCLE_GROWTH = "muscle_growth", "Набор мышечной массы"
        STRENGTH = "strength", "Сила"
        ENDURANCE = "endurance", "Выносливость"
        WEIGHT_LOSS = "weight_loss", "Снижение веса"
        GENERAL_FITNESS = "general_fitness", "Общая физическая форма"
        MOBILITY = "mobility", "Мобильность и гибкость"

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    avatar = models.ImageField(upload_to=avatar_upload_to, null=True, blank=True)
    age = models.PositiveSmallIntegerField(
        null=True, blank=True, validators=[MinValueValidator(12), MaxValueValidator(100)]
    )
    height_cm = models.DecimalField(
        max_digits=5,
        decimal_places=1,
        null=True,
        blank=True,
        validators=[MinValueValidator(100), MaxValueValidator(250)],
    )
    weight_kg = models.DecimalField(
        max_digits=5,
        decimal_places=1,
        null=True,
        blank=True,
        validators=[MinValueValidator(25), MaxValueValidator(350)],
    )
    fitness_level = models.CharField(max_length=16, choices=Level.choices, blank=True)
    gender = models.CharField(max_length=8, choices=Gender.choices, blank=True)
    goal = models.CharField(max_length=24, choices=Goal.choices, blank=True)
    training_days_per_week = models.PositiveSmallIntegerField(
        null=True, blank=True, validators=[MinValueValidator(1), MaxValueValidator(7)]
    )
    # Preferred weekdays, 0 = Monday … 6 = Sunday.
    training_weekdays = models.JSONField(default=list, blank=True)
    workout_duration_min = models.PositiveSmallIntegerField(
        null=True, blank=True, validators=[MinValueValidator(10), MaxValueValidator(240)]
    )
    # Injuries / contraindications, used later by the AI validators.
    limitations = models.TextField(blank=True)
    onboarding_completed = models.BooleanField(default=False)

    class Meta:
        db_table = "user_profiles"

    def __str__(self):
        return f"Profile<{self.user_id}>"
