from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from apps.users.urls import auth_urlpatterns, profile_urlpatterns


def health(_request):
    return JsonResponse({"status": "ok"})


api_v1 = [
    path("auth/", include(auth_urlpatterns)),
    path("profile/", include(profile_urlpatterns)),
    path("equipment/", include("apps.equipment.urls")),
    path("locations/", include("apps.locations.urls")),
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health/", health),
    path("api/v1/", include(api_v1)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
