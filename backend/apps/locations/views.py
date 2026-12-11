from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from apps.common.viewsets import OwnedModelViewSet

from .models import Location, LocationEquipment
from .serializers import (
    CopyEquipmentSerializer,
    EquipmentAvailabilitySerializer,
    EquipmentIdsSerializer,
    LocationSerializer,
)


class LocationViewSet(OwnedModelViewSet):
    serializer_class = LocationSerializer
    filterset_fields = ("type", "is_available")
    search_fields = ("name", "address", "description")
    parser_classes = (JSONParser, MultiPartParser, FormParser)

    queryset = Location.objects.prefetch_related(
        Prefetch(
            "equipment_links",
            queryset=LocationEquipment.objects.select_related(
                "user_equipment", "user_equipment__category"
            ),
        )
    )

    def perform_destroy(self, instance):
        if instance.photo:
            instance.photo.delete(save=False)
        instance.delete()

    def _detail(self, location):
        location = self.get_queryset().get(pk=location.pk)
        return Response(self.get_serializer(location).data)

    @extend_schema(request=EquipmentIdsSerializer, responses=LocationSerializer)
    @action(detail=True, methods=["post"], url_path="equipment")
    def add_equipment(self, request, pk=None):
        """Attach equipment items to this location (idempotent)."""
        location = self.get_object()
        serializer = EquipmentIdsSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        existing = set(location.equipment_links.values_list("user_equipment_id", flat=True))
        LocationEquipment.objects.bulk_create(
            [
                LocationEquipment(location=location, user_equipment=item)
                for item in serializer.validated_data["equipment_ids"]
                if item.id not in existing
            ]
        )
        return self._detail(location)

    @extend_schema(request=EquipmentAvailabilitySerializer, responses=LocationSerializer)
    @action(
        detail=True,
        methods=["patch", "delete"],
        url_path=r"equipment/(?P<equipment_id>\d+)",
    )
    def equipment_item(self, request, pk=None, equipment_id=None):
        """PATCH toggles availability at this location, DELETE detaches the item."""
        location = self.get_object()
        link = get_object_or_404(location.equipment_links, user_equipment_id=equipment_id)
        if request.method == "DELETE":
            link.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        serializer = EquipmentAvailabilitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        link.is_available = serializer.validated_data["is_available"]
        link.save(update_fields=["is_available"])
        return self._detail(location)

    @extend_schema(request=CopyEquipmentSerializer, responses=LocationSerializer)
    @action(detail=True, methods=["post"], url_path="copy-equipment")
    def copy_equipment(self, request, pk=None):
        """Copy every equipment link from this location to another one of the user's."""
        source = self.get_object()
        serializer = CopyEquipmentSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        target = serializer.validated_data["target_location"]
        existing = set(target.equipment_links.values_list("user_equipment_id", flat=True))
        LocationEquipment.objects.bulk_create(
            [
                LocationEquipment(
                    location=target,
                    user_equipment_id=link.user_equipment_id,
                    is_available=link.is_available,
                )
                for link in source.equipment_links.all()
                if link.user_equipment_id not in existing
            ]
        )
        return self._detail(target)
