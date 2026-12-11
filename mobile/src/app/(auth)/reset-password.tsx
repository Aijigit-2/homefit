import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';

import { api } from '@/api/client';
import { Button, Input, Screen, Text } from '@/components/ui';

/** Opened from the email link homefit://reset-password?uid=…&token=… or manually. */
export default function ResetPassword() {
  const params = useLocalSearchParams<{ uid?: string; token?: string }>();
  const [uid, setUid] = useState(params.uid ?? '');
  const [token, setToken] = useState(params.token ?? '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (password.length < 8) return setError('Минимум 8 символов');
    setLoading(true);
    setError(undefined);
    try {
      await api('/auth/password-reset/confirm/', {
        method: 'POST',
        body: { uid: uid.trim(), token: token.trim(), new_password: password },
        auth: false,
      });
      setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <Screen
        edges={['bottom']}
        footer={<Button title="Войти" onPress={() => router.replace('/login')} />}>
        <Text variant="title">Пароль обновлён</Text>
        <Text tone="secondary">Теперь войдите с новым паролем.</Text>
      </Screen>
    );
  }

  const fromLink = !!(params.uid && params.token);
  return (
    <Screen
      edges={['bottom']}
      footer={<Button title="Сохранить пароль" loading={loading} onPress={submit} />}>
      <Text variant="title">Новый пароль</Text>
      {!fromLink && (
        <>
          <Input label="uid из письма" autoCapitalize="none" value={uid} onChangeText={setUid} />
          <Input
            label="token из письма"
            autoCapitalize="none"
            value={token}
            onChangeText={setToken}
          />
        </>
      )}
      <Input
        label="Новый пароль"
        secureTextEntry
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      {error && <Text tone="error">{error}</Text>}
    </Screen>
  );
}
