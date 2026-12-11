import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import type { FitnessLevel, Gender, Goal, LocationType } from '@/api/types';

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

export const GOALS: { value: Goal; title: string; description: string; icon: Icon }[] = [
  {
    value: 'muscle_growth',
    title: 'Набор мышечной массы',
    description: 'Muscle Growth',
    icon: 'arm-flex',
  },
  { value: 'strength', title: 'Сила', description: 'Strength', icon: 'weight-lifter' },
  { value: 'endurance', title: 'Выносливость', description: 'Endurance', icon: 'run-fast' },
  {
    value: 'weight_loss',
    title: 'Снижение веса',
    description: 'Weight Loss',
    icon: 'scale-bathroom',
  },
  {
    value: 'general_fitness',
    title: 'Общая форма',
    description: 'General Fitness',
    icon: 'heart-pulse',
  },
  { value: 'mobility', title: 'Мобильность и гибкость', description: 'Mobility', icon: 'yoga' },
];

export const LEVELS: { value: FitnessLevel; title: string; description: string; icon: Icon }[] = [
  {
    value: 'beginner',
    title: 'Начинающий',
    description: 'Тренируюсь меньше 6 месяцев',
    icon: 'signal-cellular-1',
  },
  {
    value: 'intermediate',
    title: 'Средний',
    description: 'Регулярно тренируюсь 6–24 месяца',
    icon: 'signal-cellular-2',
  },
  {
    value: 'advanced',
    title: 'Продвинутый',
    description: 'Тренируюсь больше 2 лет',
    icon: 'signal-cellular-3',
  },
];

export const GENDERS: { value: Gender; title: string }[] = [
  { value: 'male', title: 'Мужской' },
  { value: 'female', title: 'Женский' },
];

export const LOCATION_TYPES: { value: LocationType; title: string; icon: Icon }[] = [
  { value: 'home', title: 'Дом', icon: 'home-variant' },
  { value: 'outdoor', title: 'Улица', icon: 'tree' },
  { value: 'gym', title: 'Фитнес-зал', icon: 'office-building' },
  { value: 'travel', title: 'Поездка', icon: 'airplane' },
  { value: 'custom', title: 'Другое', icon: 'map-marker' },
];

export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const DURATIONS = [20, 30, 45, 60, 75, 90];

export const label = {
  goal: (v?: string) => GOALS.find((g) => g.value === v)?.title,
  level: (v?: string) => LEVELS.find((l) => l.value === v)?.title,
  locationType: (v?: string) => LOCATION_TYPES.find((t) => t.value === v),
};

const CATEGORY_ICONS: Record<string, Icon> = {
  'free-weights': 'dumbbell',
  bodyweight: 'human-handsup',
  cardio: 'bike',
  machines: 'cog',
  resistance: 'vector-line',
  accessories: 'yoga',
};

export const categoryIcon = (slug?: string): Icon => CATEGORY_ICONS[slug ?? ''] ?? 'dumbbell';

/** "12.50" → "12.5 кг"; ranges → "2–24 кг". */
export function formatWeight(item: {
  weight_kg?: string | null;
  weight_min_kg?: string | null;
  weight_max_kg?: string | null;
}): string | undefined {
  const n = (v?: string | null) => (v == null ? undefined : String(Number(v)));
  if (item.weight_min_kg != null && item.weight_max_kg != null)
    return `${n(item.weight_min_kg)}–${n(item.weight_max_kg)} кг`;
  if (item.weight_kg != null) return `${n(item.weight_kg)} кг`;
  return undefined;
}

export function pluralRu(n: number, one: string, few: string, many: string) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
