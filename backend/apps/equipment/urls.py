from django.urls import path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter()
router.register("", views.UserEquipmentViewSet, basename="equipment")

urlpatterns = [
    path("catalog/", views.CatalogListView.as_view(), name="equipment-catalog"),
    path("categories/", views.CategoryListView.as_view(), name="equipment-categories"),
    *router.urls,
]
