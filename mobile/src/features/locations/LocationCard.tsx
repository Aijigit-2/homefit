import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, View } from 'react-native';

import type { Location } from '@/api/types';
import { Card, Text } from '@/components/ui';
import { label, pluralRu } from '@/lib/labels';
import { colors, radius, spacing } from '@/theme';

export function LocationCard({ location, onPress }: { location: Location; onPress: () => void }) {
  const type = label.locationType(location.type);
  const n = location.equipment_count;
  return (
    <Card onPress={onPress} style={!location.is_available ? styles.off : undefined}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <MaterialCommunityIcons
            name={type?.icon ?? 'map-marker'}
            size={24}
            color={colors.accent}
          />
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text variant="subheading" numberOfLines={1} style={{ flexShrink: 1 }}>
              {location.name}
            </Text>
            {location.is_default && (
              <MaterialCommunityIcons name="star" size={16} color={colors.accent} />
            )}
          </View>
          <Text variant="caption" tone="secondary">
            {type?.title} · {n} {pluralRu(n, 'снаряд', 'снаряда', 'снарядов')}
          </Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
      </View>
      {n > 0 && (
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {location.equipment.map((e) => e.name).join(', ')}
        </Text>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  off: { opacity: 0.55 },
});
