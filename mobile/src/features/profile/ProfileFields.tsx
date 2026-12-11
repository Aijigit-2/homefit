import { StyleSheet, View } from 'react-native';

import { Chip, Input, OptionCard, Text } from '@/components/ui';
import { DURATIONS, GENDERS, GOALS, LEVELS, WEEKDAYS } from '@/lib/labels';
import type { DraftErrors, ProfileDraft } from '@/lib/profileForm';
import { spacing } from '@/theme';

type Props<K extends keyof ProfileDraft = keyof ProfileDraft> = {
  draft: ProfileDraft;
  set: (key: K, value: ProfileDraft[K]) => void;
  errors?: DraftErrors;
};

export function BodyFields({ draft, set, errors = {} }: Props) {
  return (
    <View style={styles.group}>
      <Input
        label="Имя"
        value={draft.first_name}
        onChangeText={(v) => set('first_name', v)}
        autoComplete="given-name"
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <Input
            label="Возраст"
            keyboardType="number-pad"
            maxLength={3}
            value={draft.age}
            onChangeText={(v) => set('age', v)}
            error={errors.age}
          />
        </View>
        <View style={styles.flex}>
          <Input
            label="Рост, см"
            keyboardType="decimal-pad"
            maxLength={5}
            value={draft.height_cm}
            onChangeText={(v) => set('height_cm', v)}
            error={errors.height_cm}
          />
        </View>
        <View style={styles.flex}>
          <Input
            label="Вес, кг"
            keyboardType="decimal-pad"
            maxLength={5}
            value={draft.weight_kg}
            onChangeText={(v) => set('weight_kg', v)}
            error={errors.weight_kg}
          />
        </View>
      </View>
      <Text variant="label" tone="secondary">
        Пол (необязательно)
      </Text>
      <View style={styles.chips}>
        {GENDERS.map((g) => (
          <Chip
            key={g.value}
            label={g.title}
            selected={draft.gender === g.value}
            onPress={() => set('gender', draft.gender === g.value ? '' : g.value)}
          />
        ))}
      </View>
    </View>
  );
}

export function GoalField({ draft, set }: Props) {
  return (
    <View style={styles.group}>
      {GOALS.map((g) => (
        <OptionCard
          key={g.value}
          title={g.title}
          description={g.description}
          icon={g.icon}
          selected={draft.goal === g.value}
          onPress={() => set('goal', g.value)}
        />
      ))}
    </View>
  );
}

export function LevelField({ draft, set }: Props) {
  return (
    <View style={styles.group}>
      {LEVELS.map((l) => (
        <OptionCard
          key={l.value}
          title={l.title}
          description={l.description}
          icon={l.icon}
          selected={draft.fitness_level === l.value}
          onPress={() => set('fitness_level', l.value)}
        />
      ))}
    </View>
  );
}

export function ScheduleFields({ draft, set }: Props) {
  const toggleDay = (day: number) => {
    const days = draft.training_weekdays.includes(day)
      ? draft.training_weekdays.filter((d) => d !== day)
      : [...draft.training_weekdays, day].sort();
    set('training_weekdays', days);
  };
  return (
    <View style={styles.group}>
      <Text variant="label" tone="secondary">
        Дни тренировок · {draft.training_weekdays.length} в неделю
      </Text>
      <View style={styles.chips}>
        {WEEKDAYS.map((name, i) => (
          <Chip
            key={name}
            label={name}
            selected={draft.training_weekdays.includes(i)}
            onPress={() => toggleDay(i)}
          />
        ))}
      </View>
      <Text variant="label" tone="secondary" style={{ marginTop: spacing.md }}>
        Длительность тренировки
      </Text>
      <View style={styles.chips}>
        {DURATIONS.map((m) => (
          <Chip
            key={m}
            label={`${m} мин`}
            selected={draft.workout_duration_min === m}
            onPress={() => set('workout_duration_min', m)}
          />
        ))}
      </View>
    </View>
  );
}

export function LimitationsField({ draft, set }: Props) {
  return (
    <Input
      label="Травмы и ограничения (необязательно)"
      hint="Учтём при подборе упражнений. HomeFit не ставит диагнозов."
      multiline
      value={draft.limitations}
      onChangeText={(v) => set('limitations', v)}
    />
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
