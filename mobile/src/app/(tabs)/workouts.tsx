import { EmptyState, Screen, Text } from '@/components/ui';

export default function Workouts() {
  return (
    <Screen scroll={false}>
      <Text variant="title">Тренировки</Text>
      <EmptyState
        icon="lightning-bolt"
        title="Программы скоро появятся"
        description="Библиотека упражнений, конструктор программ и запуск тренировок — следующий этап разработки."
      />
    </Screen>
  );
}
