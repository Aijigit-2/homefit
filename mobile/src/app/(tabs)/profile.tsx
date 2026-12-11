import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useProfile } from '@/api/hooks';
import { Card, ListItem, Screen, Section, Text } from '@/components/ui';
import { confirmDestructive } from '@/lib/confirm';
import { label, WEEKDAYS } from '@/lib/labels';
import { useAuth } from '@/store/auth';
import { colors, radius, spacing } from '@/theme';

export default function ProfileTab() {
  const { data: p } = useProfile();
  const logout = useAuth((s) => s.logout);
  if (!p) return null;
  const initial = (p.user.first_name || p.user.email)[0]?.toUpperCase();

  const facts = [
    { k: 'Возраст', v: p.age ? `${p.age}` : '—' },
    { k: 'Рост', v: p.height_cm ? `${Number(p.height_cm)} см` : '—' },
    { k: 'Вес', v: p.weight_kg ? `${Number(p.weight_kg)} кг` : '—' },
  ];

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text variant="title" tone="onAccent">
            {initial}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="heading">{p.user.first_name || 'Без имени'}</Text>
          <Text tone="secondary" numberOfLines={1}>
            {p.user.email}
          </Text>
        </View>
        <View style={styles.plan}>
          <Text variant="caption" tone={p.user.plan === 'premium' ? 'accent' : 'secondary'}>
            {p.user.plan === 'premium' ? 'PREMIUM' : 'FREE'}
          </Text>
        </View>
      </View>

      <Card>
        <View style={styles.factsRow}>
          {facts.map((f) => (
            <View key={f.k} style={styles.fact}>
              <Text variant="heading">{f.v}</Text>
              <Text variant="caption" tone="secondary">
                {f.k}
              </Text>
            </View>
          ))}
        </View>
        <Text tone="secondary">
          {[
            label.goal(p.goal),
            label.level(p.fitness_level),
            p.training_weekdays.length
              ? p.training_weekdays.map((d) => WEEKDAYS[d]).join(', ')
              : undefined,
            p.workout_duration_min ? `${p.workout_duration_min} мин` : undefined,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      </Card>

      <Section title="Аккаунт">
        <ListItem
          icon="account-edit"
          title="Физический профиль"
          subtitle="Параметры, цель, расписание"
          onPress={() => router.push('/profile/edit')}
        />
        <ListItem
          icon="map-marker-radius"
          title="Мои локации"
          onPress={() => router.push('/locations')}
        />
        <ListItem
          icon="shield-lock-outline"
          title="Безопасность"
          subtitle="Пароль и удаление аккаунта"
          onPress={() => router.push('/profile/security')}
        />
      </Section>

      <Section title="Настройки">
        <ListItem icon="crown-outline" title="Подписка" subtitle="Скоро" />
        <ListItem icon="translate" title="Язык" subtitle="Русский" />
        <ListItem icon="bell-outline" title="Уведомления" subtitle="Скоро" />
      </Section>

      <ListItem
        icon="logout"
        title="Выйти"
        destructive
        onPress={() => confirmDestructive('Выйти из аккаунта?', '', 'Выйти', () => logout())}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plan: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  factsRow: { flexDirection: 'row' },
  fact: { flex: 1, gap: 2 },
});
