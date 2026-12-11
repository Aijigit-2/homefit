import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useLocation, useSaveLocation } from '@/api/hooks';
import type { Location, LocationType } from '@/api/types';
import {
  Button,
  Chip,
  Input,
  ListItem,
  LoadingState,
  Screen,
  Section,
  Switch,
  Text,
} from '@/components/ui';
import { EquipmentMultiSelect } from '@/features/equipment/EquipmentMultiSelect';
import { LOCATION_TYPES } from '@/lib/labels';
import { spacing } from '@/theme';

export default function LocationForm() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const existing = useLocation(id ?? NaN);
  if (id && !existing.data) return <LoadingState />;
  return <Form id={id} initial={existing.data} />;
}

function Form({ id, initial }: { id?: number; initial?: Location }) {
  const save = useSaveLocation();
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<LocationType>(initial?.type ?? 'home');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [isDefault, setIsDefault] = useState(initial?.is_default ?? false);
  const [isAvailable, setIsAvailable] = useState(initial?.is_available ?? true);
  const [equipmentIds, setEquipmentIds] = useState<number[]>(
    initial?.equipment.map((e) => e.id) ?? [],
  );
  const [error, setError] = useState<string>();

  const submit = async () => {
    if (!name.trim()) return setError('Укажите название');
    setError(undefined);
    try {
      const saved = await save.mutateAsync({
        id,
        body: {
          name: name.trim(),
          type,
          address: address.trim(),
          description: description.trim(),
          notes: notes.trim(),
          is_default: isDefault,
          is_available: isAvailable,
          equipment_ids: equipmentIds,
        },
      });
      if (id) router.back();
      else router.replace(`/locations/${saved.id}`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : (e as Error).message);
    }
  };

  return (
    <Screen
      edges={['bottom']}
      footer={
        <>
          {error && <Text tone="error">{error}</Text>}
          <Button
            title={id ? 'Сохранить' : 'Создать локацию'}
            loading={save.isPending}
            onPress={submit}
          />
        </>
      }>
      <Stack.Screen options={{ title: id ? 'Редактирование' : 'Новая локация' }} />
      <Input
        label="Название"
        placeholder="Мой домашний спортзал"
        value={name}
        onChangeText={setName}
      />
      <View style={styles.chips}>
        {LOCATION_TYPES.map((t) => (
          <Chip
            key={t.value}
            label={t.title}
            icon={t.icon}
            selected={type === t.value}
            onPress={() => setType(t.value)}
          />
        ))}
      </View>
      <Input label="Адрес (необязательно)" value={address} onChangeText={setAddress} />
      <Input
        label="Описание (необязательно)"
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Input
        label="Заметки (необязательно)"
        placeholder="Часы работы, где ключи…"
        multiline
        value={notes}
        onChangeText={setNotes}
      />
      <ListItem
        title="Основная локация"
        subtitle="Используется по умолчанию"
        right={<Switch value={isDefault} onValueChange={setIsDefault} />}
      />
      <ListItem
        title="Доступна сейчас"
        subtitle="Отключите, если временно не можете там заниматься"
        right={<Switch value={isAvailable} onValueChange={setIsAvailable} />}
      />
      <Section title={`Оборудование · ${equipmentIds.length}`}>
        <EquipmentMultiSelect value={equipmentIds} onChange={setEquipmentIds} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
