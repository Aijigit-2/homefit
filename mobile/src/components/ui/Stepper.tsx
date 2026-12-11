import { Pressable, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { colors, hitSize, radius, spacing } from '@/theme';

import { Text } from './Text';

type Props = {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
};

/** Big +/- control: fast numeric input without the keyboard. */
export function Stepper({ label, value, onChange, min = 0, max = 999, step = 1, suffix }: Props) {
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)));
  return (
    <View style={styles.wrap}>
      {label && (
        <Text variant="label" tone="secondary">
          {label}
        </Text>
      )}
      <View style={styles.row}>
        <Pressable
          accessibilityLabel="Уменьшить"
          style={styles.btn}
          onPress={() => set(value - step)}
          disabled={value <= min}>
          <MaterialCommunityIcons
            name="minus"
            size={22}
            color={value <= min ? colors.textMuted : colors.text}
          />
        </Pressable>
        <Text variant="heading" style={styles.value}>
          {value}
          {suffix ? ` ${suffix}` : ''}
        </Text>
        <Pressable
          accessibilityLabel="Увеличить"
          style={styles.btn}
          onPress={() => set(value + step)}
          disabled={value >= max}>
          <MaterialCommunityIcons
            name="plus"
            size={22}
            color={value >= max ? colors.textMuted : colors.text}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs + 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.xs,
  },
  btn: {
    width: hitSize,
    height: hitSize,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { flex: 1, textAlign: 'center' },
});
