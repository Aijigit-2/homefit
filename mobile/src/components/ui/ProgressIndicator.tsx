import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

export function ProgressIndicator({ step, total }: { step: number; total: number }) {
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: step + 1 }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.bar, i <= step && styles.active]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  bar: { flex: 1, height: 4, borderRadius: radius.pill, backgroundColor: colors.surfaceSecondary },
  active: { backgroundColor: colors.accent },
});
