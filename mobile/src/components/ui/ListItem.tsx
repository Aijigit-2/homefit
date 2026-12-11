import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { colors, radius, spacing } from '@/theme';

import { Text } from './Text';

type Props = {
  title: string;
  subtitle?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress?: () => void;
  right?: ReactNode;
  destructive?: boolean;
};

export function ListItem({ title, subtitle, icon, onPress, right, destructive }: Props) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {icon && (
        <View style={styles.icon}>
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={destructive ? colors.error : colors.text}
          />
        </View>
      )}
      <View style={styles.body}>
        <Text variant="subheading" tone={destructive ? 'error' : 'primary'}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="caption" tone="secondary">
            {subtitle}
          </Text>
        )}
      </View>
      {right ??
        (onPress && (
          <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
        ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  pressed: { backgroundColor: colors.surfaceSecondary },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
});
