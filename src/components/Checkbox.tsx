import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '@/theme/tokens';

export function Checkbox({
  checked,
  onToggle,
  accessibilityLabel,
  testID,
}: {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel?: string;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked }}
      hitSlop={10}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onToggle();
      }}
      style={{
        width: 24,
        height: 24,
        borderRadius: 7,
        backgroundColor: checked ? colors.red : 'transparent',
        borderWidth: checked ? 0 : 2,
        borderColor: colors.checkboxOff,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? (
        <View>
          <Check size={14} color={colors.surface} strokeWidth={3} />
        </View>
      ) : null}
    </Pressable>
  );
}
