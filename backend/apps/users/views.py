from django.conf import settings
from django.contrib.auth import password_validation
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db import transaction
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User
from .serializers import (
    ChangePasswordSerializer,
    DeleteAccountSerializer,
    EmailTokenObtainPairSerializer,
    LogoutSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetSerializer,
    ProfileSerializer,
    ProfileStatisticsSerializer,
    RegisterSerializer,
    UserSerializer,
    tokens_for,
)


class AuthThrottleMixin:
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = "auth"


class RegisterView(AuthThrottleMixin, APIView):
    serializer_class = RegisterSerializer
    permission_classes = (AllowAny,)
    authentication_classes = ()

    @extend_schema(request=RegisterSerializer)
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {"user": UserSerializer(user).data, **tokens_for(user)},
            status=status.HTTP_201_CREATED,
        )


class LoginView(AuthThrottleMixin, TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer


class LogoutView(APIView):
    serializer_class = LogoutSerializer

    @extend_schema(request=LogoutSerializer, responses={205: None})
    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data["refresh"])
            if str(token.get("user_id")) != str(request.user.id):
                return Response(status=status.HTTP_400_BAD_REQUEST)
            token.blacklist()
        except TokenError:
            return Response(
                {"detail": "Недействительный токен."}, status=status.HTTP_400_BAD_REQUEST
            )
        return Response(status=status.HTTP_205_RESET_CONTENT)


class PasswordResetView(AuthThrottleMixin, APIView):
    """Sends a reset code by email. Always answers 200 so emails can't be enumerated."""

    serializer_class = PasswordResetSerializer

    permission_classes = (AllowAny,)
    authentication_classes = ()

    @extend_schema(request=PasswordResetSerializer)
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(
            email__iexact=serializer.validated_data["email"], is_active=True
        ).first()
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            send_mail(
                "HomeFit: восстановление пароля",
                "Чтобы задать новый пароль, откройте приложение HomeFit и введите код:\n\n"
                f"uid: {uid}\ntoken: {token}\n\n"
                f"Или перейдите по ссылке: homefit://reset-password?uid={uid}&token={token}\n\n"
                "Если вы не запрашивали восстановление, просто проигнорируйте письмо.",
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
            )
        return Response({"detail": "Если аккаунт существует, мы отправили письмо."})


class PasswordResetConfirmView(AuthThrottleMixin, APIView):
    serializer_class = PasswordResetConfirmSerializer
    permission_classes = (AllowAny,)
    authentication_classes = ()

    @extend_schema(request=PasswordResetConfirmSerializer)
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(data["uid"])))
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            user = None
        if user is None or not default_token_generator.check_token(user, data["token"]):
            return Response(
                {"detail": "Ссылка недействительна или устарела."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        password_validation.validate_password(data["new_password"], user)
        user.set_password(data["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Пароль обновлён."})


class ChangePasswordView(APIView):
    serializer_class = ChangePasswordSerializer

    @extend_schema(request=ChangePasswordSerializer)
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["old_password"]):
            return Response(
                {"old_password": ["Неверный пароль."]}, status=status.HTTP_400_BAD_REQUEST
            )
        password_validation.validate_password(serializer.validated_data["new_password"], user)
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Пароль обновлён."})


class DeleteAccountView(APIView):
    """Deletes the account and, via cascades, every piece of personal data."""

    serializer_class = DeleteAccountSerializer

    @extend_schema(request=DeleteAccountSerializer, responses={204: None})
    def post(self, request):
        serializer = DeleteAccountSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["password"]):
            return Response({"password": ["Неверный пароль."]}, status=status.HTTP_400_BAD_REQUEST)
        with transaction.atomic():
            # Remove uploaded files explicitly; cascades only remove rows.
            profile = getattr(user, "profile", None)
            if profile and profile.avatar:
                profile.avatar.delete(save=False)
            for item in user.equipment.exclude(photo=""):
                item.photo.delete(save=False)
            for loc in user.locations.exclude(photo=""):
                loc.photo.delete(save=False)
            user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = (IsAuthenticated,)
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return self.request.user.profile


class ProfileStatisticsView(APIView):
    serializer_class = ProfileStatisticsSerializer

    def get(self, request):
        user = request.user
        # Workout / progress counters arrive with stages 3–4.
        return Response(
            {
                "equipment_count": user.equipment.count(),
                "active_equipment_count": user.equipment.filter(is_available=True).count(),
                "locations_count": user.locations.count(),
                "workouts_completed": 0,
                "workouts_this_week": 0,
                "total_volume_kg": 0,
            }
        )
