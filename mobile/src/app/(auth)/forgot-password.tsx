import { useState } from 'react';
import { router } from 'expo-router';

import { api } from '@/api/client';
import { Button, Input, Screen, Text } from '@/components/ui';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async () => {
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Введите корректный email');
    setLoading(true);
    setError(undefined);
    try {
      await api('/auth/password-reset/', { method: 'POST', body: { email }, auth: false });
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <Screen
        edges={['bottom']}
        footer={
          <>
            <Button title="Ввести код из письма" onPress={() => router.push('/reset-password')} />
            <Button
              title="Назад ко входу"
              variant="ghost"
              onPress={() => router.replace('/login')}
            />
          </>
        }>
        <Text variant="title">Проверьте почту</Text>
        <Text tone="secondary">
          Если аккаунт с адресом {email} существует, мы отправили письмо со ссылкой для
          восстановления пароля.
        </Text>
      </Screen>
    );
  }

  return (
    <Screen
      edges={['bottom']}
      footer={<Button title="Отправить письмо" loading={loading} onPress={submit} />}>
      <Text variant="title">Восстановление пароля</Text>
      <Text tone="secondary">Укажите email, с которым вы регистрировались.</Text>
      <Input
        label="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
        error={error}
      />
    </Screen>
  );
}
