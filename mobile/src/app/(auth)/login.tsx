import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';

import { ApiError } from '@/api/client';
import { Button, Input, Screen, Text } from '@/components/ui';
import { useAuth } from '@/store/auth';
import { spacing } from '@/theme';

const schema = z.object({
  email: z.email('Введите корректный email'),
  password: z.string().min(1, 'Введите пароль'),
});
type Form = z.infer<typeof schema>;

export default function Login() {
  const login = useAuth((s) => s.login);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      await login(email, password);
    } catch (e) {
      const message =
        e instanceof ApiError && e.status === 401
          ? 'Неверный email или пароль'
          : (e as Error).message;
      setError('root', { message });
    }
  });

  return (
    <Screen
      edges={['bottom']}
      footer={<Button title="Войти" loading={isSubmitting} onPress={() => void onSubmit()} />}>
      <Text variant="title">С возвращением</Text>
      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <Input
            label="Email"
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <Input
            label="Пароль"
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => void onSubmit()}
            error={errors.password?.message}
          />
        )}
      />
      {errors.root && <Text tone="error">{errors.root.message}</Text>}
      <View style={{ gap: spacing.sm }}>
        <Link href="/forgot-password" asChild>
          <Text tone="accent" variant="label">
            Забыли пароль?
          </Text>
        </Link>
        <Text tone="secondary" variant="label" onPress={() => router.replace('/register')}>
          Нет аккаунта?{' '}
          <Text tone="accent" variant="label">
            Зарегистрироваться
          </Text>
        </Text>
      </View>
    </Screen>
  );
}
