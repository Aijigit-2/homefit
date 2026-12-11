import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router/js-tabs';

import { colors } from '@/theme';

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

const TABS: { name: string; title: string; icon: Icon }[] = [
  { name: 'index', title: 'Главная', icon: 'home-variant' },
  { name: 'workouts', title: 'Тренировки', icon: 'lightning-bolt' },
  { name: 'equipment', title: 'Спортзал', icon: 'dumbbell' },
  { name: 'progress', title: 'Прогресс', icon: 'chart-line' },
  { name: 'profile', title: 'Профиль', icon: 'account-circle' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.background },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name={t.icon} color={color as string} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
