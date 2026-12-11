import uuid
from pathlib import Path


def _path(prefix, instance, filename):
    ext = Path(filename).suffix.lower()[:10]
    owner = getattr(instance, "owner_id", None) or getattr(instance, "user_id", None) or "shared"
    return f"{prefix}/{owner}/{uuid.uuid4().hex}{ext}"


def avatar_upload_to(instance, filename):
    return _path("avatars", instance, filename)


def equipment_upload_to(instance, filename):
    return _path("equipment", instance, filename)


def location_upload_to(instance, filename):
    return _path("locations", instance, filename)
