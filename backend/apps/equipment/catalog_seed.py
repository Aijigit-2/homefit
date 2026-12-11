"""Initial equipment catalog. Used by a data migration and by tests."""

CATEGORIES = [
    ("free-weights", "Free Weights", "Свободные веса", "dumbbell"),
    ("bodyweight", "Bodyweight", "Собственный вес", "human"),
    ("cardio", "Cardio", "Кардио", "heart-pulse"),
    ("machines", "Machines", "Тренажёры", "cog"),
    ("resistance", "Resistance", "Резина и эспандеры", "vector-line"),
    ("accessories", "Accessories", "Аксессуары", "yoga"),
]

# slug, category, name, name_ru, has_weight, is_adjustable
ITEMS = [
    ("dumbbell", "free-weights", "Dumbbell", "Гантель", True, False),
    ("adjustable-dumbbell", "free-weights", "Adjustable Dumbbell", "Разборная гантель", True, True),
    ("kettlebell", "free-weights", "Kettlebell", "Гиря", True, False),
    ("barbell", "free-weights", "Barbell", "Штанга", True, True),
    ("ez-bar", "free-weights", "EZ Bar", "EZ-гриф", True, True),
    ("weight-plates", "free-weights", "Weight Plates", "Блины", True, False),
    ("weight-vest", "free-weights", "Weight Vest", "Утяжелительный жилет", True, True),
    ("pull-up-bar", "bodyweight", "Pull-up Bar", "Турник", False, False),
    ("dip-bars", "bodyweight", "Dip Bars", "Брусья", False, False),
    ("gymnastic-rings", "bodyweight", "Gymnastic Rings", "Гимнастические кольца", False, False),
    ("push-up-handles", "bodyweight", "Push-up Handles", "Упоры для отжиманий", False, False),
    ("parallettes", "bodyweight", "Parallettes", "Параллетсы", False, False),
    ("ab-wheel", "bodyweight", "Ab Wheel", "Ролик для пресса", False, False),
    ("exercise-bike", "cardio", "Exercise Bike", "Велотренажёр", False, False),
    ("treadmill", "cardio", "Treadmill", "Беговая дорожка", False, False),
    ("rowing-machine", "cardio", "Rowing Machine", "Гребной тренажёр", False, False),
    ("elliptical", "cardio", "Elliptical", "Эллипсоид", False, False),
    ("jump-rope", "cardio", "Jump Rope", "Скакалка", False, False),
    ("cable-machine", "machines", "Cable Machine", "Блочный тренажёр", True, True),
    ("smith-machine", "machines", "Smith Machine", "Машина Смита", True, True),
    ("leg-press", "machines", "Leg Press", "Жим ногами", True, True),
    ("lat-pulldown", "machines", "Lat Pulldown", "Верхняя тяга", True, True),
    ("power-rack", "machines", "Power Rack", "Силовая рама", False, False),
    ("resistance-band", "resistance", "Resistance Band", "Резинка-петля", False, False),
    ("tube-expander", "resistance", "Tube Expander", "Эспандер с ручками", False, False),
    ("mini-band", "resistance", "Mini Band", "Мини-резинка", False, False),
    ("flat-bench", "accessories", "Flat Bench", "Горизонтальная скамья", False, False),
    ("adjustable-bench", "accessories", "Adjustable Bench", "Регулируемая скамья", False, True),
    ("yoga-mat", "accessories", "Yoga Mat", "Коврик", False, False),
    ("foam-roller", "accessories", "Foam Roller", "Массажный ролик", False, False),
    ("step-platform", "accessories", "Step Platform", "Степ-платформа", False, False),
    ("medicine-ball", "accessories", "Medicine Ball", "Медбол", True, False),
]


def seed(EquipmentCategory, Equipment):
    cats = {}
    for order, (slug, name, name_ru, icon) in enumerate(CATEGORIES):
        cats[slug], _ = EquipmentCategory.objects.update_or_create(
            slug=slug, defaults={"name": name, "name_ru": name_ru, "icon": icon, "order": order}
        )
    for slug, cat, name, name_ru, has_weight, adjustable in ITEMS:
        Equipment.objects.update_or_create(
            slug=slug,
            defaults={
                "category": cats[cat],
                "name": name,
                "name_ru": name_ru,
                "has_weight": has_weight,
                "is_adjustable": adjustable,
            },
        )
