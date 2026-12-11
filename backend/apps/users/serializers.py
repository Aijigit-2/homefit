from django.contrib.auth import password_validation
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, UserProfile


def tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "first_name", "plan", "language", "date_joined")
        read_only_fields = ("id", "email", "plan", "date_joined")


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=80, required=False, allow_blank=True)
    consent = serializers.BooleanField(
        help_text="Согласие на обработку персональных данных (обязательно)."
    )

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Пользователь с таким email уже существует.")
        return value

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("Необходимо согласие на обработку данных.")
        return value

    def validate(self, attrs):
        candidate = User(email=attrs["email"], first_name=attrs.get("first_name", ""))
        password_validation.validate_password(attrs["password"], candidate)
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            consent_accepted_at=timezone.now(),
        )


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        attrs[self.username_field] = attrs[self.username_field].lower()
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)


class DeleteAccountSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)


class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer()

    class Meta:
        model = UserProfile
        fields = (
            "user",
            "avatar",
            "age",
            "height_cm",
            "weight_kg",
            "fitness_level",
            "gender",
            "goal",
            "training_days_per_week",
            "training_weekdays",
            "workout_duration_min",
            "limitations",
            "onboarding_completed",
            "updated_at",
        )
        read_only_fields = ("updated_at",)

    def validate_training_weekdays(self, value):
        if not isinstance(value, list) or any(
            not isinstance(d, int) or d < 0 or d > 6 for d in value
        ):
            raise serializers.ValidationError("Ожидается список дней недели от 0 до 6.")
        return sorted(set(value))

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", None)
        if user_data:
            for field in ("first_name", "language"):
                if field in user_data:
                    setattr(instance.user, field, user_data[field])
            instance.user.save()
        return super().update(instance, validated_data)


class ProfileStatisticsSerializer(serializers.Serializer):
    equipment_count = serializers.IntegerField()
    active_equipment_count = serializers.IntegerField()
    locations_count = serializers.IntegerField()
    workouts_completed = serializers.IntegerField()
    workouts_this_week = serializers.IntegerField()
    total_volume_kg = serializers.FloatField()
