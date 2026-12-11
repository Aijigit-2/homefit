import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useProfile } from '@/api/hooks';
import { ErrorState, LoadingState } from '@/components/ui';
import { queryClient } from '@/lib/queryClient';
import { useAuth } from '@/store/auth';
import { colors, stackScreenOptions } from '@/theme';

SplashScreen.preventAutoHideAsync();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};

function RootNavigator() {
  const status = useAuth((s) => s.status);
  const bootstrap = useAuth((s) => s.bootstrap);
  const profile = useProfile();

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const signedIn = status === 'signedIn';
  const waiting = status === 'loading' || (signedIn && profile.isPending);

  useEffect(() => {
    if (!waiting) SplashScreen.hideAsync();
  }, [waiting]);

  if (waiting) return <LoadingState />;
  if (signedIn && profile.isError && !profile.data) {
    return <ErrorState message={profile.error.message} onRetry={() => profile.refetch()} />;
  }

  const onboarded = !!profile.data?.onboarding_completed;

  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && !onboarded}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && onboarded}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="equipment/add" options={{ title: 'Добавить оборудование' }} />
        <Stack.Screen name="equipment/form" options={{ title: 'Оборудование' }} />
        <Stack.Screen name="equipment/[id]" options={{ title: '' }} />
        <Stack.Screen name="locations/index" options={{ title: 'Мои локации' }} />
        <Stack.Screen name="locations/form" options={{ title: 'Локация' }} />
        <Stack.Screen name="locations/[id]" options={{ title: '' }} />
        <Stack.Screen name="profile/edit" options={{ title: 'Физический профиль' }} />
        <Stack.Screen name="profile/security" options={{ title: 'Безопасность' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={navTheme}>
            <StatusBar style="light" />
            <RootNavigator />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
