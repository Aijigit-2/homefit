import { router } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { useLocations, useProfile } from '@/api/hooks';
import { Button, EmptyState, ErrorState, LoadingState, Text } from '@/components/ui';
import { LocationCard } from '@/features/locations/LocationCard';
import { colors, spacing } from '@/theme';

export default function Locations() {
  const query = useLocations();
  const profile = useProfile();
  const isFree = profile.data?.user.plan !== 'premium';

  if (query.isPending) return <LoadingState />;
  if (query.isError)
    return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;

  return (
    <View style={styles.root}>
      <FlatList
        data={query.data}
        keyExtractor={(l) => String(l.id)}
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
          <LocationCard location={item} onPress={() => router.push(`/locations/${item.id}`)} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="map-marker-radius"
            title="Нет локаций"
            description="Дом, уличная площадка, зал или отель — у каждого места свой набор оборудования."
            actionLabel="Создать локацию"
            onAction={() => router.push('/locations/form')}
          />
        }
        ListFooterComponent={
          query.data.length ? (
            <View style={styles.footer}>
              <Button
                title="Новая локация"
                icon="plus"
                variant="secondary"
                onPress={() => router.push('/locations/form')}
              />
              {isFree && (
                <Text variant="caption" tone="muted" center>
                  В бесплатном плане число локаций ограничено. В Premium — без ограничений.
                </Text>
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.xl, flexGrow: 1 },
  footer: { marginTop: spacing.xl, gap: spacing.sm },
});
