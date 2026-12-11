import { Switch as RNSwitch, type SwitchProps } from 'react-native';

import { colors } from '@/theme';

export function Switch(props: SwitchProps) {
  return (
    <RNSwitch
      trackColor={{ false: colors.surfaceSecondary, true: colors.accent }}
      thumbColor={colors.text}
      ios_backgroundColor={colors.surfaceSecondary}
      {...props}
    />
  );
}
