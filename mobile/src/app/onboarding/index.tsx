import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  useCatalog,
  useCategories,
  useProfile,
  useSaveEquipment,
  useSaveLocation,
  useUpdateProfile,
} from '@/api/hooks';
import type { LocationType } from '@/api/types';
import { Button, Chip, Input, ProgressIndicator, Screen, Text } from '@/components/ui';
import {
  BodyFields,
  GoalField,
  LevelField,
  LimitationsField,
  ScheduleFields,
} from '@/features/profile/ProfileFields';
import { categoryIcon, LOCATION_TYPES } from '@/lib/labels';
import {
  draftToUpdate,
  type ProfileDraft,
  validateBody,
  draftFromProfile,
} from '@/lib/profileForm';
import { spacing } from '@/theme';

const STEPS = [
  { title: 'Расскажите о себе', subtitle: 'Это поможет подобрать нагрузку.' },
  { title: 'Какая у вас цель?', subtitle: 'Её можно поменять в любой момент.' },
  { title: 'Уровень подготовки', subtitle: 'Честный ответ — безопасные тренировки.' },
  { title: 'Когда тренируетесь?', subtitle: 'Выберите дни и длительность.' },
  { title: 'Что у вас есть?', subtitle: 'Отметьте оборудование. Можно пропустить.' },
  { title: 'Где тренируетесь?', subtitle: 'Создайте первую локацию.' },
] as const;

export default function Onboarding() {
  const profile = useProfile();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<ProfileDraft>(() => draftFromProfile(profile.data));
  const [picked, setPicked] = useState<number[]>([]);
  const [locationName, setLocationName] = useState('Мой домашний спортзал');
  const [locationType, setLocationType] = useState<LocationType>('home');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const updateProfile = useUpdateProfile();
  const saveEquipment = useSaveEquipment();
  const saveLocation = useSaveLocation();

  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const bodyErrors = useMemo(() => validateBody(draft), [draft]);
  const canContinue =
    (step === 0 && Object.keys(bodyErrors).length === 0) ||
    (step === 1 && !!draft.goal) ||
    (step === 2 && !!draft.fitness_level) ||
    (step === 3 && draft.training_weekdays.length > 0) ||
    step === 4 ||
    (step === 5 && locationName.trim().length > 0);

  const finish = async (withLocation: boolean) => {
    setSaving(true);
    setError(undefined);
    try {
      // Equipment first so the new location can include it.
      const created = [];
      for (const catalogId of picked) {
        created.push(await saveEquipment.mutateAsync({ body: { catalog_item: catalogId } }));
      }
      if (withLocation) {
        await saveLocation.mutateAsync({
          body: {
            name: locationName.trim(),
            type: locationType,
            is_default: true,
            equipment_ids: created.map((e) => e.id),
          },
        });
      }
      // Flipping onboarding_completed swaps the navigator to the main tabs.
      await updateProfile.mutateAsync({ ...draftToUpdate(draft), onboarding_completed: true });
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  };

  const next = () => (step < STEPS.length - 1 ? setStep(step + 1) : finish(true));

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <>
          {error && <Text tone="error">{error}</Text>}
          <Button
            title={step === STEPS.length - 1 ? 'Готово' : 'Далее'}
            disabled={!canContinue}
            loading={saving}
            onPress={next}
          />
          <View style={styles.footerRow}>
            {step > 0 && !saving && (
              <Button title="Назад" variant="ghost" size="sm" onPress={() => setStep(step - 1)} />
            )}
            {step === 5 && !saving && (
              <Button title="Пропустить" variant="ghost" size="sm" onPress={() => finish(false)} />
            )}
          </View>
        </>
      }>
      <ProgressIndicator step={step} total={STEPS.length} />
      <View style={styles.header}>
        <Text variant="title">{STEPS[step].title}</Text>
        <Text tone="secondary">{STEPS[step].subtitle}</Text>
      </View>

      {step === 0 && (
        <>
          <BodyFields draft={draft} set={set} errors={bodyErrors} />
          <LimitationsField draft={draft} set={set} />
        </>
      )}
      {step === 1 && <GoalField draft={draft} set={set} />}
      {step === 2 && <LevelField draft={draft} set={set} />}
      {step === 3 && <ScheduleFields draft={draft} set={set} />}
      {step === 4 && <EquipmentPicker picked={picked} onChange={setPicked} />}
      {step === 5 && (
        <View style={styles.group}>
          <Input label="Название" value={locationName} onChangeText={setLocationName} />
          <View style={styles.chips}>
            {LOCATION_TYPES.map((t) => (
              <Chip
                key={t.value}
                label={t.title}
                icon={t.icon}
                selected={locationType === t.value}
                onPress={() => setLocationType(t.value)}
              />
            ))}
          </View>
          {picked.length > 0 && (
            <Text tone="secondary">
              Выбранное оборудование ({picked.length}) будет добавлено в эту локацию.
            </Text>
          )}
        </View>
      )}
    </Screen>
  );
}

function EquipmentPicker({
  picked,
  onChange,
}: {
  picked: number[];
  onChange: (ids: number[]) => void;
}) {
  const categories = useCategories();
  const catalog = useCatalog();
  const toggle = (id: number) =>
    onChange(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);

  if (!categories.data || !catalog.data) return <Text tone="secondary">Загружаем каталог…</Text>;

  return (
    <View style={styles.group}>
      {categories.data.map((cat) => {
        const items = catalog.data.filter((i) => i.category.id === cat.id);
        if (!items.length) return null;
        return (
          <View key={cat.id} style={styles.group}>
            <Text variant="label" tone="secondary">
              {cat.name_ru}
            </Text>
            <View style={styles.chips}>
              {items.map((item) => (
                <Chip
                  key={item.id}
                  label={item.name_ru}
                  icon={picked.includes(item.id) ? 'check' : categoryIcon(cat.slug)}
                  selected={picked.includes(item.id)}
                  onPress={() => toggle(item.id)}
                />
              ))}
            </View>
          </View>
        );
      })}
      <Text variant="caption" tone="muted">
        Веса, количество и своё оборудование можно указать позже в разделе «Оборудование».
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs, marginBottom: spacing.sm },
  group: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between' },
});
