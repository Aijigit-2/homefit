from django.db import migrations


def forwards(apps, schema_editor):
    from apps.equipment.catalog_seed import seed

    seed(apps.get_model("equipment", "EquipmentCategory"), apps.get_model("equipment", "Equipment"))


class Migration(migrations.Migration):
    dependencies = [("equipment", "0002_initial")]
    operations = [migrations.RunPython(forwards, migrations.RunPython.noop)]
