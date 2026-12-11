from rest_framework import generics
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.common.viewsets import OwnedModelViewSet

from .filters import CatalogFilter, UserEquipmentFilter
from .models import Equipment, EquipmentCategory, UserEquipment
from .serializers import (
    CatalogItemSerializer,
    EquipmentCategorySerializer,
    UserEquipmentSerializer,
)


class CategoryListView(generics.ListAPIView):
    queryset = EquipmentCategory.objects.all()
    serializer_class = EquipmentCategorySerializer
    pagination_class = None


class CatalogListView(generics.ListAPIView):
    queryset = Equipment.objects.select_related("category")
    serializer_class = CatalogItemSerializer
    filterset_class = CatalogFilter
    search_fields = ("name", "name_ru", "description")


class UserEquipmentViewSet(OwnedModelViewSet):
    queryset = UserEquipment.objects.select_related("category").prefetch_related("location_links")
    serializer_class = UserEquipmentSerializer
    filterset_class = UserEquipmentFilter
    search_fields = ("name", "manufacturer", "description")
    ordering_fields = ("created_at", "name")
    parser_classes = (JSONParser, MultiPartParser, FormParser)

    def perform_destroy(self, instance):
        if instance.photo:
            instance.photo.delete(save=False)
        instance.delete()
