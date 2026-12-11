import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { UserEquipment } from '@/api/types';
import { Text } from '@/components/ui';
import { categoryIcon, formatWeight } from '@/lib/labels';
import { colors, radius, spacing } from '@/theme';

export function EquipmentCard({ item, onPress }: { item: UserEquipment; onPress: () => void }) {
  const meta = [
    item.category_detail.name_ru,
    formatWeight(item),
    item.quantity > 1 ? `× ${item.quantity}` : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
        !item.is_available && styles.off,
      ]}>
      <View style={styles.thumb}>
        {item.photo ? (
          <Image source={item.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <MaterialCommunityIcons
            name={categoryIcon(item.category_detail.slug)}
            size={26}
            color={colors.accent}
          />
        )}
      </View>
      <View style={styles.body}>
        <Text variant="subheading" numberOfLines={1}>
          {item.name}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          {meta}
        </Text>
      </View>
      {!item.is_available && (
        <View style={styles.badge}>
          <Text variant="caption" tone="secondary">
            Отключено
          </Text>
        </View>
      )}
      {item.is_custom && item.is_available && (
        <MaterialCommunityIcons name="pencil-ruler" size={16} color={colors.textMuted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  pressed: { backgroundColor: colors.surfaceSecondary },
  off: { opacity: 0.55 },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  body: { flex: 1, gap: 2 },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSecondary,
  },
});
