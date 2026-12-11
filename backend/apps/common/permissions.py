from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """Object-level check: the object must belong to the requesting user.

    Querysets are already filtered by owner; this is a second line of defence
    so a missed filter never leaks another user's data.
    """

    def has_object_permission(self, request, view, obj):
        return getattr(obj, "owner_id", None) == request.user.id
