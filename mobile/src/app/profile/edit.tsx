import { useMemo, useState } from 'react';
import { router } from 'expo-router';

import { useProfile, useUpdateProfile } from '@/api/hooks';
import { Button, Screen, Section, Text } from '@/components/ui';
import {
  BodyFields,
  GoalField,
  LevelField,
  LimitationsField,
  ScheduleFields,
} from '@/features/profile/ProfileFields';
import {
  draftFromProfile,
  draftToUpdate,
  type ProfileDraft,
  validateBody,
} from '@/lib/profileForm';

export default function EditProfile() {
  const profile = useProfile();
  const update = useUpdateProfile();
  const [draft, setDraft] = useState<ProfileDraft>(() => draftFromProfile(profile.data));
  const errors = useMemo(() => validateBody(draft), [draft]);
  const set = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const submit = () => update.mutate(draftToUpdate(draft), { onSuccess: () => router.back() });

  return (
    <Screen
      edges={['bottom']}
      footer={
        <>
          {update.isError && <Text tone="error">{update.error.message}</Text>}
          <Button
            title="Сохранить"
            loading={update.isPending}
            disabled={Object.keys(errors).length > 0}
            onPress={submit}
          />
        </>
      }>
      <Section title="Параметры">
        <BodyFields draft={draft} set={set} errors={errors} />
        <LimitationsField draft={draft} set={set} />
      </Section>
      <Section title="Цель">
        <GoalField draft={draft} set={set} />
      </Section>
      <Section title="Уровень подготовки">
        <LevelField draft={draft} set={set} />
      </Section>
      <Section title="Расписание">
        <ScheduleFields draft={draft} set={set} />
      </Section>
    </Screen>
  );
}
