import { useState } from 'react';

import { useChangePassword, useDeleteAccount } from '@/api/hooks';
import { Button, Card, Input, Screen, Section, Text } from '@/components/ui';
import { confirmDestructive } from '@/lib/confirm';

export default function Security() {
  const change = useChangePassword();
  const del = useDeleteAccount();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deletePassword, setDeletePassword] = useState('');

  return (
    <Screen edges={['bottom']}>
      <Section title="Смена пароля">
        <Input
          label="Текущий пароль"
          secureTextEntry
          value={oldPassword}
          onChangeText={setOldPassword}
        />
        <Input
          label="Новый пароль"
          secureTextEntry
          autoComplete="new-password"
          hint="Минимум 8 символов"
          value={newPassword}
          onChangeText={setNewPassword}
        />
        {change.isError && <Text tone="error">{change.error.message}</Text>}
        {change.isSuccess && <Text tone="success">Пароль обновлён</Text>}
        <Button
          title="Сменить пароль"
          variant="secondary"
          disabled={!oldPassword || newPassword.length < 8}
          loading={change.isPending}
          onPress={() =>
            change.mutate(
              { old_password: oldPassword, new_password: newPassword },
              {
                onSuccess: () => {
                  setOldPassword('');
                  setNewPassword('');
                },
              },
            )
          }
        />
      </Section>

      <Section title="Удаление аккаунта">
        <Card>
          <Text tone="secondary">
            Аккаунт и все связанные данные — профиль, оборудование, локации и фотографии — будут
            удалены безвозвратно.
          </Text>
        </Card>
        <Input
          label="Пароль для подтверждения"
          secureTextEntry
          value={deletePassword}
          onChangeText={setDeletePassword}
        />
        {del.isError && <Text tone="error">{del.error.message}</Text>}
        <Button
          title="Удалить аккаунт"
          variant="danger"
          disabled={!deletePassword}
          loading={del.isPending}
          onPress={() =>
            confirmDestructive(
              'Удалить аккаунт навсегда?',
              'Это действие нельзя отменить.',
              'Удалить',
              () => del.mutate(deletePassword),
            )
          }
        />
      </Section>
    </Screen>
  );
}
