import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMyEquipment } from '@/api/hooks';
import { Button, Text } from '@/components/ui';
import { categoryIcon, formatWeight } from '@/lib/labels';
import { colors, radius, spacing } from '@/theme';

export function EquipmentMultiSelect({
  value,
  onChange,
}: {
  value: number[];
  onChange: (ids: number[]) => void;
}) {
  const equipment = useMyEquipment();
  const toggle = (id: number) =>
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);

  if (equipment.isPending) return <Text tone="secondary">Загружаем оборудование…</Text>;
  if (!equipment.data?.length) {
    return (
      <View style={styles.empty}>
        <Text tone="secondary">В вашем спортзале пока нет оборудования.</Text>
        <Button
          title="Добавить оборудование"
          size="sm"
          variant="secondary"
          onPress={() => router.push('/equipment/add')}
        />
      </View>
    );
  }

  const all = equipment.data.map((e) => e.id);
  const allSelected = all.every((id) => value.includes(id));

  return (
    <View style={styles.wrap}>
      <Text
        tone="accent"
        variant="label"
        onPress={() => onChange(allSelected ? [] : all)}
        style={styles.selectAll}>
        {allSelected ? 'Снять все' : 'Выбрать все'}
      </Text>
      {equipment.data.map((item) => {
        const selected = value.includes(item.id);
        return (
          <Pressable
            key={item.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            onPress={() => toggle(item.id)}
            style={[styles.row, selected && styles.rowSelected]}>
            <MaterialCommunityIcons
              name={categoryIcon(item.category_detail.slug)}
              size={20}
              color={colors.textSecondary}
            />
            <View style={{ flex: 1 }}>
              <Text variant="subheading">{item.name}</Text>
              <Text variant="caption" tone="secondary">
                {[item.category_detail.name_ru, formatWeight(item)].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <MaterialCommunityIcons
              name={selected ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={24}
              color={selected ? colors.accent : colors.textMuted}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  selectAll: { alignSelf: 'flex-end' },
  empty: { gap: spacing.md, alignItems: 'flex-start' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  rowSelected: { borderColor: colors.accent },
});
