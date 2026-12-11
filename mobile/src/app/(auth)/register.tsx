import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet } from 'react-native';
import { z } from 'zod';

import { ApiError } from '@/api/client';
import { Button, Input, Screen, Text } from '@/components/ui';
import { useAuth } from '@/store/auth';
import { colors, spacing } from '@/theme';

const schema = z.object({
  first_name: z.string().max(80).optional(),
  email: z.email('Введите корректный email'),
  password: z.string().min(8, 'Минимум 8 символов'),
  consent: z.literal(true, { error: 'Нужно согласие на обработку данных' }),
});
type Form = z.input<typeof schema>;

export default function Register() {
  const register = useAuth((s) => s.register);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { first_name: '', email: '', password: '', consent: false as unknown as true },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await register({ ...values, consent: true });
    } catch (e) {
      if (e instanceof ApiError) {
        const fields = e.fieldErrors;
        (['email', 'password', 'first_name', 'consent'] as const).forEach((f) => {
          if (fields[f]) setError(f, { message: fields[f] });
        });
        if (!Object.keys(fields).some((f) => f in schema.shape))
          setError('root', { message: e.message });
      } else {
        setError('root', { message: (e as Error).message });
      }
    }
  });

  return (
    <Screen
      edges={['bottom']}
      footer={
        <Button title="Создать аккаунт" loading={isSubmitting} onPress={() => void onSubmit()} />
      }>
      <Text variant="title">Создайте аккаунт</Text>
      <Controller
        control={control}
        name="first_name"
        render={({ field }) => (
          <Input
            label="Имя"
            placeholder="Как к вам обращаться"
            autoComplete="given-name"
            value={field.value}
            onChangeText={field.onChange}
          />
        )}
      />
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
            autoComplete="new-password"
            textContentType="newPassword"
            hint="Минимум 8 символов, не только цифры"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="consent"
        render={({ field }) => (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !!field.value }}
            style={styles.consent}
            onPress={() => field.onChange(!field.value)}>
            <MaterialCommunityIcons
              name={field.value ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={24}
              color={field.value ? colors.accent : colors.textSecondary}
            />
            <Text variant="caption" tone="secondary" style={{ flex: 1 }}>
              Я согласен(на) на обработку персональных данных, включая данные о здоровье и
              физических показателях, для персонализации тренировок.
            </Text>
          </Pressable>
        )}
      />
      {errors.consent && (
        <Text tone="error" variant="caption">
          {errors.consent.message}
        </Text>
      )}
      {errors.root && <Text tone="error">{errors.root.message}</Text>}
      <Text tone="secondary" variant="label" onPress={() => router.replace('/login')}>
        Уже есть аккаунт?{' '}
        <Text tone="accent" variant="label">
          Войти
        </Text>
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  consent: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
});
