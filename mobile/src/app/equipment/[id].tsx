import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useDeleteEquipment, useEquipmentItem, useLocations, useSaveEquipment } from '@/api/hooks';
import {
  Button,
  Card,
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
import { colors, radius, spacing } from '@/theme';

export default function EquipmentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const itemId = Number(id);
  const query = useEquipmentItem(itemId);
  const locations = useLocations();
  const save = useSaveEquipment();
  const remove = useDeleteEquipment();

  if (query.isPending) return <LoadingState />;
  if (query.isError)
    return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  const item = query.data;
  const inLocations = locations.data?.filter((l) => item.location_ids.includes(l.id)) ?? [];

  const confirmDelete = () =>
    confirmDestructive(
      'Удалить оборудование?',
      `«${item.name}» пропадёт из всех локаций.`,
      'Удалить',
      () => remove.mutate(item.id, { onSuccess: () => router.back() }),
    );

  const specs = [
    { label: 'Категория', value: item.category_detail.name_ru },
    { label: 'Вес', value: formatWeight(item) },
    { label: 'Количество', value: String(item.quantity) },
    { label: 'Производитель', value: item.manufacturer },
    { label: 'Место хранения', value: item.storage_place },
  ].filter((s) => s.value);

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <Text
              tone="accent"
              variant="subheading"
              onPress={() => router.push({ pathname: '/equipment/form', params: { id: item.id } })}>
              Изменить
            </Text>
          ),
        }}
      />
      <View style={styles.hero}>
        {item.photo ? (
          <Image source={item.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <MaterialCommunityIcons
            name={categoryIcon(item.category_detail.slug)}
            size={56}
            color={colors.accent}
          />
        )}
      </View>
      <View style={{ gap: spacing.xs }}>
        <Text variant="title">{item.name}</Text>
        {item.is_custom && (
          <Text variant="caption" tone="accent">
            Своё оборудование
          </Text>
        )}
      </View>

      <ListItem
        title="Доступно"
        subtitle={item.is_available ? 'Используется в тренировках' : 'Временно отключено'}
        right={
          <Switch
            value={item.is_available}
            disabled={save.isPending}
            onValueChange={(v) => save.mutate({ id: item.id, body: { is_available: v } })}
          />
        }
      />

      <Card>
        {specs.map((s) => (
          <View key={s.label} style={styles.spec}>
            <Text tone="secondary">{s.label}</Text>
            <Text variant="subheading">{s.value}</Text>
          </View>
        ))}
      </Card>

      {!!item.description && (
        <Section title="Описание">
          <Text tone="secondary">{item.description}</Text>
        </Section>
      )}

      <Section title="В локациях">
        {inLocations.length ? (
          inLocations.map((l) => (
            <ListItem
              key={l.id}
              title={l.name}
              icon={label.locationType(l.type)?.icon}
              onPress={() => router.push(`/locations/${l.id}`)}
            />
          ))
        ) : (
          <Text tone="secondary">Пока не привязано ни к одной локации.</Text>
        )}
      </Section>

      <Button
        title="Удалить"
        variant="danger"
        icon="trash-can-outline"
        loading={remove.isPending}
        onPress={confirmDelete}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 180,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  spec: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
});
