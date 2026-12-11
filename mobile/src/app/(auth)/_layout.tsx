import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/theme';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ ...stackScreenOptions, headerTitle: '' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
