import { useState } from 'react';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/api/client';
import { useCatalog, useCategories, useEquipmentItem, useSaveEquipment } from '@/api/hooks';
import type { UserEquipment, UserEquipmentInput } from '@/api/types';
import {
  Button,
  Chip,
  Input,
  ListItem,
  LoadingState,
  Screen,
  Stepper,
  Switch,
  Text,
} from '@/components/ui';
import { categoryIcon } from '@/lib/labels';
import { spacing } from '@/theme';

type Draft = {
  name: string;
  category?: number;
  weightMode: 'none' | 'fixed' | 'range';
  weight_kg: string;
  weight_min_kg: string;
  weight_max_kg: string;
  quantity: number;
  manufacturer: string;
  storage_place: string;
  description: string;
  is_available: boolean;
};

const toStr = (v: string | null | undefined) => (v == null ? '' : String(Number(v)));
const toDec = (v: string) => {
  const n = Number(v.replace(',', '.'));
  return v.trim() === '' || Number.isNaN(n) ? null : n.toFixed(2);
};

function fromItem(item?: UserEquipment): Draft {
  return {
    name: item?.name ?? '',
    category: item?.category,
    weightMode:
      item?.weight_min_kg != null || item?.weight_max_kg != null
        ? 'range'
        : item?.weight_kg != null
          ? 'fixed'
          : 'none',
    weight_kg: toStr(item?.weight_kg),
    weight_min_kg: toStr(item?.weight_min_kg),
    weight_max_kg: toStr(item?.weight_max_kg),
    quantity: item?.quantity ?? 1,
    manufacturer: item?.manufacturer ?? '',
    storage_place: item?.storage_place ?? '',
    description: item?.description ?? '',
    is_available: item?.is_available ?? true,
  };
}

export default function EquipmentForm() {
  const params = useLocalSearchParams<{ id?: string; catalogId?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const catalogId = params.catalogId ? Number(params.catalogId) : undefined;

  const existing = useEquipmentItem(id ?? NaN);
  const catalog = useCatalog();
  const catalogItem = catalog.data?.find(
    (c) => c.id === (catalogId ?? existing.data?.catalog_item),
  );

  if (id) {
    if (!existing.data) return <LoadingState />;
    return <Form id={id} initial={fromItem(existing.data)} fromCatalog={!!catalogItem} />;
  }
  if (catalogId) {
    if (!catalogItem) return <LoadingState />;
    return (
      <Form
        catalogId={catalogId}
        fromCatalog
        initial={{
          ...fromItem(),
          name: catalogItem.name_ru,
          category: catalogItem.category.id,
          weightMode: catalogItem.has_weight
            ? catalogItem.is_adjustable
              ? 'range'
              : 'fixed'
            : 'none',
        }}
      />
    );
  }
  return <Form initial={fromItem()} fromCatalog={false} />;
}

function Form({
  id,
  catalogId,
  initial,
  fromCatalog,
}: {
  id?: number;
  catalogId?: number;
  initial: Draft;
  fromCatalog: boolean;
}) {
  const categories = useCategories();
  const save = useSaveEquipment();
  const [draft, setDraft] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const submit = async () => {
    const local: Record<string, string> = {};
    if (!draft.name.trim()) local.name = 'Укажите название';
    if (!draft.category) local.category = 'Выберите категорию';
    setErrors(local);
    if (Object.keys(local).length) return;

    const body: UserEquipmentInput = {
      name: draft.name.trim(),
      category: draft.category,
      quantity: draft.quantity,
      manufacturer: draft.manufacturer.trim(),
      storage_place: draft.storage_place.trim(),
      description: draft.description.trim(),
      is_available: draft.is_available,
      weight_kg: draft.weightMode === 'fixed' ? toDec(draft.weight_kg) : null,
      weight_min_kg: draft.weightMode === 'range' ? toDec(draft.weight_min_kg) : null,
      weight_max_kg: draft.weightMode === 'range' ? toDec(draft.weight_max_kg) : null,
    };
    if (!id && catalogId) body.catalog_item = catalogId;

    try {
      const saved = await save.mutateAsync({ id, body });
      if (id) router.back();
      else router.replace(`/equipment/${saved.id}`);
    } catch (e) {
      if (e instanceof ApiError) {
        const fe = e.fieldErrors;
        setErrors(Object.keys(fe).length ? { ...fe, root: fe.detail ?? '' } : { root: e.message });
      } else setErrors({ root: (e as Error).message });
    }
  };

  return (
    <Screen
      edges={['bottom']}
      footer={
        <>
          {!!errors.root && <Text tone="error">{errors.root}</Text>}
          <Button
            title={id ? 'Сохранить' : 'Добавить в спортзал'}
            loading={save.isPending}
            onPress={submit}
          />
        </>
      }>
      <Stack.Screen
        options={{
          title: id ? 'Редактирование' : fromCatalog ? 'Из каталога' : 'Своё оборудование',
        }}
      />

      <Input
        label="Название"
        placeholder="Например, самодельная штанга"
        value={draft.name}
        onChangeText={(v) => set('name', v)}
        error={errors.name}
      />

      {!fromCatalog && (
        <View style={styles.group}>
          <Text variant="label" tone="secondary">
            Категория
          </Text>
          <View style={styles.chips}>
            {categories.data?.map((c) => (
              <Chip
                key={c.id}
                label={c.name_ru}
                icon={categoryIcon(c.slug)}
                selected={draft.category === c.id}
                onPress={() => set('category', c.id)}
              />
            ))}
          </View>
          {!!errors.category && (
            <Text variant="caption" tone="error">
              {errors.category}
            </Text>
          )}
        </View>
      )}

      <View style={styles.group}>
        <Text variant="label" tone="secondary">
          Вес
        </Text>
        <View style={styles.chips}>
          <Chip
            label="Без веса"
            selected={draft.weightMode === 'none'}
            onPress={() => set('weightMode', 'none')}
          />
          <Chip
            label="Фиксированный"
            selected={draft.weightMode === 'fixed'}
            onPress={() => set('weightMode', 'fixed')}
          />
          <Chip
            label="Диапазон"
            selected={draft.weightMode === 'range'}
            onPress={() => set('weightMode', 'range')}
          />
        </View>
        {draft.weightMode === 'fixed' && (
          <Input
            placeholder="кг"
            keyboardType="decimal-pad"
            value={draft.weight_kg}
            onChangeText={(v) => set('weight_kg', v)}
            error={errors.weight_kg}
            hint="Для штанги — общий вес: гриф + блины"
          />
        )}
        {draft.weightMode === 'range' && (
          <View style={styles.row}>
            <View style={styles.flex}>
              <Input
                placeholder="от, кг"
                keyboardType="decimal-pad"
                value={draft.weight_min_kg}
                onChangeText={(v) => set('weight_min_kg', v)}
              />
            </View>
            <View style={styles.flex}>
              <Input
                placeholder="до, кг"
                keyboardType="decimal-pad"
                value={draft.weight_max_kg}
                onChangeText={(v) => set('weight_max_kg', v)}
                error={errors.weight_max_kg}
              />
            </View>
          </View>
        )}
      </View>

      <Stepper
        label="Количество"
        value={draft.quantity}
        min={1}
        max={99}
        onChange={(v) => set('quantity', v)}
      />

      <Input
        label="Где хранится (необязательно)"
        placeholder="Балкон, кладовка…"
        value={draft.storage_place}
        onChangeText={(v) => set('storage_place', v)}
      />
      <Input
        label="Производитель (необязательно)"
        value={draft.manufacturer}
        onChangeText={(v) => set('manufacturer', v)}
      />
      <Input
        label="Описание и характеристики (необязательно)"
        placeholder="Гриф 12 кг, блины 2 × 5 кг"
        multiline
        value={draft.description}
        onChangeText={(v) => set('description', v)}
      />
      <ListItem
        title="Доступно для тренировок"
        subtitle="Отключите, если снаряд временно недоступен"
        right={<Switch value={draft.is_available} onValueChange={(v) => set('is_available', v)} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
