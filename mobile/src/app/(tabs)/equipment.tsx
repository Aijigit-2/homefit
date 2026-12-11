import { useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useMyEquipment } from '@/api/hooks';
import { Button, EmptyState, ErrorState, Input, LoadingState, Text } from '@/components/ui';
import { CategoryFilter } from '@/features/equipment/CategoryFilter';
import { EquipmentCard } from '@/features/equipment/EquipmentCard';
import { useDebounced } from '@/lib/useDebounced';
import { colors, radius, spacing } from '@/theme';

export default function EquipmentTab() {
  const [category, setCategory] = useState<string>();
  const [search, setSearch] = useState('');
  const debounced = useDebounced(search.trim());
  const query = useMyEquipment({ category, search: debounced || undefined });
  const filtered = !!category || !!debounced;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text variant="title">Мой спортзал</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Локации"
            style={styles.iconBtn}
            onPress={() => router.push('/locations')}>
            <MaterialCommunityIcons name="map-marker-radius" size={22} color={colors.text} />
          </Pressable>
        </View>
        <Input
          placeholder="Поиск по оборудованию"
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        <CategoryFilter value={category} onChange={setCategory} />
      </View>

      {query.isPending ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : (
        <FlatList
          data={query.data}
          keyExtractor={(i) => String(i.id)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching}
              onRefresh={() => void query.refetch()}
              tintColor={colors.accent}
            />
          }
          renderItem={({ item }) => (
            <EquipmentCard item={item} onPress={() => router.push(`/equipment/${item.id}`)} />
          )}
          ListEmptyComponent={
            filtered ? (
              <EmptyState icon="magnify" title="Ничего не найдено" />
            ) : (
              <EmptyState
                icon="dumbbell"
                title="Спортзал пока пуст"
                description="Добавьте гантели, турник или любое своё оборудование — тренировки будут подбираться под него."
                actionLabel="Добавить"
                onAction={() => router.push('/equipment/add')}
              />
            )
          }
        />
      )}

      {!!query.data?.length && (
        <View style={styles.fab}>
          <Button title="Добавить" icon="plus" onPress={() => router.push('/equipment/add')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: spacing.xl, paddingBottom: 120, flexGrow: 1 },
  fab: { position: 'absolute', right: spacing.xl, bottom: spacing.xl },
});
