import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/theme';

export default function OnboardingLayout() {
  return <Stack screenOptions={{ ...stackScreenOptions, headerShown: false }} />;
}
