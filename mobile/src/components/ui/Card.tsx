import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  variant?: 'surface' | 'secondary';
};

export function Card({ children, onPress, style, variant = 'surface' }: Props) {
  const base = [styles.card, variant === 'secondary' && styles.secondary, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [...base, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  secondary: { backgroundColor: colors.surfaceSecondary },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
