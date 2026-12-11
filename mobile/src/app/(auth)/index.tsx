import { StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';

import { Button, Screen, Text } from '@/components/ui';
import { colors, radius, spacing } from '@/theme';

const FEATURES = [
  { icon: 'dumbbell', text: 'Соберите свой спортзал из реального оборудования' },
  { icon: 'map-marker-radius', text: 'Тренируйтесь дома, на улице, в зале и в поездках' },
  { icon: 'chart-line', text: 'Записывайте подходы и следите за прогрессом' },
] as const;

export default function Welcome() {
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <>
          <Button title="Создать аккаунт" onPress={() => router.push('/register')} />
          <Button
            title="У меня уже есть аккаунт"
            variant="ghost"
            onPress={() => router.push('/login')}
          />
        </>
      }>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <MaterialCommunityIcons name="dumbbell" size={40} color={colors.onAccent} />
        </View>
        <Text variant="display">HomeFit</Text>
        <Text variant="subheading" tone="accent">
          Your Space. Your Equipment. Your Training.
        </Text>
      </View>
      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.icon} style={styles.feature}>
            <MaterialCommunityIcons name={f.icon} size={24} color={colors.accent} />
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, justifyContent: 'flex-end', gap: spacing.sm, paddingTop: spacing.xxxl },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  features: { gap: spacing.lg, marginTop: spacing.xxl, marginBottom: spacing.xl },
  feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  featureText: { flex: 1 },
});
