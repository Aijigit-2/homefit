import type { FitnessLevel, Gender, Goal, Profile, ProfileUpdate } from '@/api/types';

/** Editable shape shared by onboarding and the profile editor. */
export type ProfileDraft = {
  first_name: string;
  age: string;
  height_cm: string;
  weight_kg: string;
  gender: Gender | '';
  goal: Goal | '';
  fitness_level: FitnessLevel | '';
  training_weekdays: number[];
  workout_duration_min: number;
  limitations: string;
};

export function draftFromProfile(p?: Profile): ProfileDraft {
  return {
    first_name: p?.user.first_name ?? '',
    age: p?.age != null ? String(p.age) : '',
    height_cm: p?.height_cm != null ? String(Number(p.height_cm)) : '',
    weight_kg: p?.weight_kg != null ? String(Number(p.weight_kg)) : '',
    gender: p?.gender ?? '',
    goal: p?.goal ?? '',
    fitness_level: p?.fitness_level ?? '',
    training_weekdays: p?.training_weekdays ?? [],
    workout_duration_min: p?.workout_duration_min ?? 45,
    limitations: p?.limitations ?? '',
  };
}

const num = (v: string) => {
  const n = Number(v.replace(',', '.'));
  return v.trim() === '' || Number.isNaN(n) ? null : n;
};

export type DraftErrors = Partial<Record<'age' | 'height_cm' | 'weight_kg', string>>;

export function validateBody(d: ProfileDraft): DraftErrors {
  const errors: DraftErrors = {};
  const age = num(d.age);
  const height = num(d.height_cm);
  const weight = num(d.weight_kg);
  if (d.age && (age === null || age < 12 || age > 100)) errors.age = 'От 12 до 100 лет';
  if (d.height_cm && (height === null || height < 100 || height > 250))
    errors.height_cm = 'От 100 до 250 см';
  if (d.weight_kg && (weight === null || weight < 25 || weight > 350))
    errors.weight_kg = 'От 25 до 350 кг';
  return errors;
}

export function draftToUpdate(d: ProfileDraft): ProfileUpdate {
  const age = num(d.age);
  const height = num(d.height_cm);
  const weight = num(d.weight_kg);
  return {
    user: { first_name: d.first_name.trim() },
    age: age === null ? null : Math.round(age),
    height_cm: height === null ? null : height.toFixed(1),
    weight_kg: weight === null ? null : weight.toFixed(1),
    gender: d.gender,
    goal: d.goal,
    fitness_level: d.fitness_level,
    training_weekdays: d.training_weekdays,
    training_days_per_week: d.training_weekdays.length || null,
    workout_duration_min: d.workout_duration_min,
    limitations: d.limitations.trim(),
  };
}
