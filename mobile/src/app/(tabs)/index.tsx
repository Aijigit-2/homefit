import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocations, useProfile, useStatistics } from '@/api/hooks';
import { Button, Card, Section, Text } from '@/components/ui';
import { label, WEEKDAYS } from '@/lib/labels';
import { colors, radius, spacing } from '@/theme';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}

function nextTrainingDay(weekdays: number[]) {
  if (!weekdays.length) return undefined;
  const today = (new Date().getDay() + 6) % 7; // Monday = 0
  for (let i = 0; i < 7; i++) {
    const d = (today + i) % 7;
    if (weekdays.includes(d)) return i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : WEEKDAYS[d];
  }
}

export default function Home() {
  const profile = useProfile();
  const stats = useStatistics();
  const locations = useLocations();
  const p = profile.data;
  const defaultLocation = locations.data?.find((l) => l.is_default) ?? locations.data?.[0];
  const next = nextTrainingDay(p?.training_weekdays ?? []);

  const refresh = () => Promise.all([profile.refetch(), stats.refetch(), locations.refetch()]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={stats.isRefetching}
            onRefresh={() => void refresh()}
            tintColor={colors.accent}
          />
        }>
        <View>
          <Text tone="secondary">{greeting()},</Text>
          <Text variant="title">{p?.user.first_name || 'атлет'}</Text>
        </View>

        <Card style={styles.hero}>
          <Text variant="label" tone="onAccent">
            СЛЕДУЮЩАЯ ТРЕНИРОВКА
          </Text>
          <Text variant="heading" tone="onAccent">
            {next ? `${next} · ${p?.workout_duration_min ?? 45} мин` : 'Дни не выбраны'}
          </Text>
          <Text tone="onAccent">
            {label.goal(p?.goal) ?? 'Цель не выбрана'}
            {defaultLocation ? ` · ${defaultLocation.name}` : ''}
          </Text>
          <Button
            title="Начать тренировку"
            variant="secondary"
            icon="play"
            disabled
            style={styles.heroButton}
          />
          <Text variant="caption" tone="onAccent">
            Конструктор и запуск тренировок появятся в следующем обновлении.
          </Text>
        </Card>

        <Section title="Эта неделя">
          <View style={styles.statsRow}>
            <Stat value={stats.data?.workouts_this_week ?? 0} caption="тренировок" />
            <Stat value={stats.data?.active_equipment_count ?? 0} caption="снарядов" />
            <Stat value={stats.data?.locations_count ?? 0} caption="локаций" />
          </View>
        </Section>

        <Section title="Быстрый доступ">
          <View style={styles.quickRow}>
            <Quick
              icon="map-marker-radius"
              title="Локации"
              onPress={() => router.push('/locations')}
            />
            <Quick
              icon="plus-circle"
              title="Добавить снаряд"
              onPress={() => router.push('/equipment/add')}
            />
          </View>
          <View style={styles.quickRow}>
            <Quick icon="robot-outline" title="AI-тренер" soon />
            <Quick icon="calendar-month" title="Календарь" soon />
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, caption }: { value: number; caption: string }) {
  return (
    <Card style={styles.stat}>
      <Text variant="title">{value}</Text>
      <Text variant="caption" tone="secondary">
        {caption}
      </Text>
    </Card>
  );
}

function Quick({
  icon,
  title,
  onPress,
  soon,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  onPress?: () => void;
  soon?: boolean;
}) {
  return (
    <Card style={styles.quick} onPress={onPress}>
      <MaterialCommunityIcons
        name={icon}
        size={26}
        color={soon ? colors.textMuted : colors.accent}
      />
      <Text variant="subheading" tone={soon ? 'muted' : 'primary'}>
        {title}
      </Text>
      {soon && (
        <Text variant="caption" tone="muted">
          Скоро
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.xl },
  hero: { backgroundColor: colors.accent, borderRadius: radius.xl, padding: spacing.xl },
  heroButton: { marginTop: spacing.sm },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'flex-start' },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  quick: { flex: 1, minHeight: 104 },
});
