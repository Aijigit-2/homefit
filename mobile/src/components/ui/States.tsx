import { ActivityIndicator, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { colors, spacing } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export function LoadingState({ label }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.accent} size="large" />
      {label && (
        <Text tone="secondary" center>
          {label}
        </Text>
      )}
    </View>
  );
}

type EmptyProps = {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon = 'tray',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyProps) {
  return (
    <View style={styles.center}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={icon} size={32} color={colors.accent} />
      </View>
      <Text variant="heading" center>
        {title}
      </Text>
      {description && (
        <Text tone="secondary" center>
          {description}
        </Text>
      )}
      {actionLabel && onAction && <Button title={actionLabel} onPress={onAction} icon="plus" />}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <MaterialCommunityIcons name="alert-circle-outline" size={36} color={colors.error} />
      <Text variant="subheading" center>
        Что-то пошло не так
      </Text>
      <Text tone="secondary" center>
        {message ?? 'Проверьте подключение к интернету и попробуйте снова.'}
      </Text>
      {onRetry && <Button title="Повторить" variant="secondary" onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xxl,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
});
