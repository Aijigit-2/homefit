from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

auth_urlpatterns = [
    path("register/", views.RegisterView.as_view(), name="auth-register"),
    path("login/", views.LoginView.as_view(), name="auth-login"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("logout/", views.LogoutView.as_view(), name="auth-logout"),
    path("password-reset/", views.PasswordResetView.as_view(), name="auth-password-reset"),
    path(
        "password-reset/confirm/",
        views.PasswordResetConfirmView.as_view(),
        name="auth-password-reset-confirm",
    ),
    path("change-password/", views.ChangePasswordView.as_view(), name="auth-change-password"),
    path("delete-account/", views.DeleteAccountView.as_view(), name="auth-delete-account"),
]

profile_urlpatterns = [
    path("", views.ProfileView.as_view(), name="profile"),
    path("statistics/", views.ProfileStatisticsView.as_view(), name="profile-statistics"),
]
