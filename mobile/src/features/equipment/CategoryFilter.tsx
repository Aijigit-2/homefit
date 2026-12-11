import { ScrollView, StyleSheet } from 'react-native';

import { useCategories } from '@/api/hooks';
import { Chip } from '@/components/ui';
import { categoryIcon } from '@/lib/labels';
import { spacing } from '@/theme';

export function CategoryFilter({
  value,
  onChange,
}: {
  value?: string;
  onChange: (slug?: string) => void;
}) {
  const categories = useCategories();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}>
      <Chip label="Все" selected={!value} onPress={() => onChange(undefined)} />
      {categories.data?.map((c) => (
        <Chip
          key={c.slug}
          label={c.name_ru}
          icon={categoryIcon(c.slug)}
          selected={value === c.slug}
          onPress={() => onChange(value === c.slug ? undefined : c.slug)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, marginHorizontal: -spacing.xl },
  row: { gap: spacing.sm, paddingHorizontal: spacing.xl },
});
