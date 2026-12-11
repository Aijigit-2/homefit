import { useState } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  useCopyLocationEquipment,
  useDeleteLocation,
  useLocation,
  useLocationEquipmentAvailability,
  useLocations,
  useRemoveLocationEquipment,
} from '@/api/hooks';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  ListItem,
  LoadingState,
  Screen,
  Section,
  Switch,
  Text,
} from '@/components/ui';
import { confirmDestructive } from '@/lib/confirm';
import { categoryIcon, formatWeight, label } from '@/lib/labels';
import { colors, spacing } from '@/theme';

export default function LocationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const locationId = Number(id);
  const query = useLocation(locationId);
  const all = useLocations();
  const toggle = useLocationEquipmentAvailability(locationId);
  const detach = useRemoveLocationEquipment(locationId);
  const copy = useCopyLocationEquipment(locationId);
  const remove = useDeleteLocation();
  const [copyOpen, setCopyOpen] = useState(false);
  const [copied, setCopied] = useState<string>();

  if (query.isPending) return <LoadingState />;
  if (query.isError)
    return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  const loc = query.data;
  const type = label.locationType(loc.type);
  const others = all.data?.filter((l) => l.id !== loc.id) ?? [];

  const edit = () => router.push({ pathname: '/locations/form', params: { id: loc.id } });

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Text tone="accent" variant="subheading" onPress={edit}>
              Изменить
            </Text>
          ),
        }}
      />
      <View style={{ gap: spacing.xs }}>
        <Text variant="title">{loc.name}</Text>
        <Text tone="secondary">
          {type?.title}
          {loc.is_default ? ' · основная' : ''}
          {!loc.is_available ? ' · недоступна' : ''}
        </Text>
      </View>

      {(!!loc.address || !!loc.description || !!loc.notes) && (
        <Card>
          {!!loc.address && <Text>{loc.address}</Text>}
          {!!loc.description && <Text tone="secondary">{loc.description}</Text>}
          {!!loc.notes && <Text tone="muted">{loc.notes}</Text>}
        </Card>
      )}

      <Section
        title={`Оборудование · ${loc.equipment_count}`}
        action={
          <Text tone="accent" variant="label" onPress={edit}>
            Изменить состав
          </Text>
        }>
        {loc.equipment.length === 0 ? (
          <EmptyState
            icon="dumbbell"
            title="Здесь пока пусто"
            description="Добавьте оборудование, которое доступно в этом месте."
            actionLabel="Выбрать оборудование"
            onAction={edit}
          />
        ) : (
          loc.equipment.map((e) => (
            <View key={e.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <ListItem
                  title={e.name}
                  subtitle={[
                    e.category.name_ru,
                    formatWeight(e),
                    !e.is_available_globally && 'отключено везде',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  icon={categoryIcon(e.category.slug)}
                  onPress={() => router.push(`/equipment/${e.id}`)}
                  right={
                    <Switch
                      accessibilityLabel={`Доступно здесь: ${e.name}`}
                      value={e.is_available_here}
                      onValueChange={(v) => toggle.mutate({ equipmentId: e.id, isAvailable: v })}
                    />
                  }
                />
              </View>
              <Pressable
                accessibilityLabel={`Убрать ${e.name} из локации`}
                hitSlop={8}
                onPress={() => detach.mutate(e.id)}
                style={styles.remove}>
                <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
              </Pressable>
            </View>
          ))
        )}
      </Section>

      {loc.equipment.length > 0 && others.length > 0 && (
        <Section title="Скопировать оборудование">
          {!copyOpen ? (
            <Button
              title="Скопировать в другую локацию"
              variant="secondary"
              icon="content-copy"
              onPress={() => setCopyOpen(true)}
            />
          ) : (
            others.map((o) => (
              <ListItem
                key={o.id}
                title={o.name}
                subtitle={label.locationType(o.type)?.title}
                icon="arrow-right"
                onPress={() =>
                  copy.mutate(o.id, {
                    onSuccess: () => {
                      setCopyOpen(false);
                      setCopied(`Оборудование скопировано в «${o.name}»`);
                    },
                  })
                }
              />
            ))
          )}
          {copied && <Text tone="success">{copied}</Text>}
        </Section>
      )}

      <Button
        title="Удалить локацию"
        variant="danger"
        icon="trash-can-outline"
        loading={remove.isPending}
        onPress={() =>
          confirmDestructive(
            'Удалить локацию?',
            'Само оборудование останется в вашем спортзале.',
            'Удалить',
            () => remove.mutate(loc.id, { onSuccess: () => router.back() }),
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  remove: { padding: spacing.sm },
});
