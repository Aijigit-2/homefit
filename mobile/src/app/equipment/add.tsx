import { useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { useCatalog } from '@/api/hooks';
import { Card, EmptyState, ErrorState, Input, ListItem, LoadingState, Text } from '@/components/ui';
import { CategoryFilter } from '@/features/equipment/CategoryFilter';
import { categoryIcon } from '@/lib/labels';
import { useDebounced } from '@/lib/useDebounced';
import { colors, spacing } from '@/theme';

export default function AddEquipment() {
  const [category, setCategory] = useState<string>();
  const [search, setSearch] = useState('');
  const debounced = useDebounced(search.trim());
  const catalog = useCatalog({ category, search: debounced || undefined });

  return (
    <View style={styles.root}>
      <FlatList
        data={catalog.data ?? []}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Card onPress={() => router.push('/equipment/form')} style={styles.custom}>
              <MaterialCommunityIcons name="pencil-ruler" size={28} color={colors.onAccent} />
              <View style={{ flex: 1 }}>
                <Text variant="subheading" tone="onAccent">
                  Своё оборудование
                </Text>
                <Text variant="caption" tone="onAccent">
                  Самодельная штанга, нестандартный тренажёр — всё, чего нет в каталоге
                </Text>
              </View>
            </Card>
            <Text variant="heading">Каталог</Text>
            <Input placeholder="Поиск в каталоге" value={search} onChangeText={setSearch} />
            <CategoryFilter value={category} onChange={setCategory} />
          </View>
        }
        renderItem={({ item }) => (
          <ListItem
            title={item.name_ru}
            subtitle={item.category.name_ru}
            icon={categoryIcon(item.category.slug)}
            onPress={() =>
              router.push({ pathname: '/equipment/form', params: { catalogId: item.id } })
            }
            right={<MaterialCommunityIcons name="plus" size={22} color={colors.accent} />}
          />
        )}
        ListEmptyComponent={
          catalog.isPending ? (
            <LoadingState />
          ) : catalog.isError ? (
            <ErrorState message={catalog.error.message} onRetry={() => catalog.refetch()} />
          ) : (
            <EmptyState
              icon="magnify"
              title="В каталоге не нашлось"
              description="Создайте своё оборудование — это займёт минуту."
              actionLabel="Создать своё"
              onAction={() => router.push('/equipment/form')}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.xl, flexGrow: 1 },
  header: { gap: spacing.md, marginBottom: spacing.md },
  custom: {
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
