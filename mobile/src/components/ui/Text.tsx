import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';

import { colors, typography } from '@/theme';

type Variant = keyof typeof typography;
type Tone = 'primary' | 'secondary' | 'muted' | 'accent' | 'error' | 'success' | 'onAccent';

export type TextProps = RNTextProps & { variant?: Variant; tone?: Tone; center?: boolean };

const toneColor: Record<Tone, string> = {
  primary: colors.text,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  error: colors.error,
  success: colors.success,
  onAccent: colors.onAccent,
};

export function Text({ variant = 'body', tone = 'primary', center, style, ...rest }: TextProps) {
  return (
    <RNText
      style={[typography[variant], { color: toneColor[tone] }, center && styles.center, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
