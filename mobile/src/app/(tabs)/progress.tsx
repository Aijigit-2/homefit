import { EmptyState, Screen, Text } from '@/components/ui';

export default function Progress() {
  return (
    <Screen scroll={false}>
      <Text variant="title">Прогресс</Text>
      <EmptyState
        icon="chart-line"
        title="Здесь будет ваш прогресс"
        description="Графики веса и силы, замеры тела и личные рекорды появятся после первых тренировок."
      />
    </Screen>
  );
}
