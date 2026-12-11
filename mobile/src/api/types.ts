export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type User = {
  id: number;
  email: string;
  first_name: string;
  plan: 'free' | 'premium';
  language: string;
  date_joined: string;
};

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type Gender = 'male' | 'female';
export type Goal =
  'muscle_growth' | 'strength' | 'endurance' | 'weight_loss' | 'general_fitness' | 'mobility';

export type Profile = {
  user: User;
  avatar: string | null;
  age: number | null;
  height_cm: string | null;
  weight_kg: string | null;
  fitness_level: FitnessLevel | '';
  gender: Gender | '';
  goal: Goal | '';
  training_days_per_week: number | null;
  training_weekdays: number[];
  workout_duration_min: number | null;
  limitations: string;
  onboarding_completed: boolean;
  updated_at: string;
};

export type ProfileUpdate = Partial<Omit<Profile, 'user' | 'avatar' | 'updated_at'>> & {
  user?: Partial<Pick<User, 'first_name' | 'language'>>;
};

export type ProfileStatistics = {
  equipment_count: number;
  active_equipment_count: number;
  locations_count: number;
  workouts_completed: number;
  workouts_this_week: number;
  total_volume_kg: number;
};

export type AuthResponse = { access: string; refresh: string; user: User };

export type EquipmentCategory = {
  id: number;
  slug: string;
  name: string;
  name_ru: string;
  icon: string;
};

export type CatalogItem = {
  id: number;
  slug: string;
  name: string;
  name_ru: string;
  category: EquipmentCategory;
  description: string;
  image: string | null;
  has_weight: boolean;
  is_adjustable: boolean;
  default_attributes: Record<string, unknown>;
};

export type UserEquipment = {
  id: number;
  catalog_item: number | null;
  is_custom: boolean;
  name: string;
  category: number;
  category_detail: EquipmentCategory;
  photo: string | null;
  description: string;
  manufacturer: string;
  weight_kg: string | null;
  weight_min_kg: string | null;
  weight_max_kg: string | null;
  quantity: number;
  attributes: Record<string, unknown>;
  storage_place: string;
  is_available: boolean;
  location_ids: number[];
  created_at: string;
  updated_at: string;
};

export type UserEquipmentInput = Partial<
  Pick<
    UserEquipment,
    | 'catalog_item'
    | 'name'
    | 'category'
    | 'description'
    | 'manufacturer'
    | 'weight_kg'
    | 'weight_min_kg'
    | 'weight_max_kg'
    | 'quantity'
    | 'attributes'
    | 'storage_place'
    | 'is_available'
  >
>;

export type LocationType = 'home' | 'outdoor' | 'gym' | 'travel' | 'custom';

export type LocationEquipmentItem = {
  id: number;
  name: string;
  category: EquipmentCategory;
  photo: string | null;
  weight_kg: string | null;
  quantity: number;
  is_available_here: boolean;
  is_available_globally: boolean;
};

export type Location = {
  id: number;
  name: string;
  type: LocationType;
  photo: string | null;
  address: string;
  latitude: string | null;
  longitude: string | null;
  description: string;
  notes: string;
  is_available: boolean;
  is_default: boolean;
  equipment: LocationEquipmentItem[];
  equipment_count: number;
  created_at: string;
  updated_at: string;
};

export type LocationInput = Partial<
  Pick<
    Location,
    'name' | 'type' | 'address' | 'description' | 'notes' | 'is_available' | 'is_default'
  >
> & { equipment_ids?: number[] };
