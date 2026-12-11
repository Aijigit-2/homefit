from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .permissions import IsOwner


class OwnedModelViewSet(viewsets.ModelViewSet):
    """ModelViewSet whose objects are always scoped to request.user."""

    permission_classes = (IsAuthenticated, IsOwner)
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]

    def get_queryset(self):
        return super().get_queryset().filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
