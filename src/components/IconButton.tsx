import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, shadows } from '@/theme/tokens';

export interface IconButtonProps {
  icon: React.ReactNode;
  accessibilityLabel: string;
  onPress: () => void;
  variant?: 'surface' | 'onPhoto' | 'primary';
  size?: number;
  badgeDot?: boolean;
  pressedState?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'surface',
  size = 44,
  badgeDot = false,
  pressedState,
  testID,
  style,
}: IconButtonProps) {
  const isPrimary = variant === 'primary';
  const isOnPhoto = variant === 'onPhoto';

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={pressedState !== undefined ? { selected: pressedState } : undefined}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: isPrimary ? colors.red : colors.surface,
          borderWidth: variant === 'surface' ? 1 : 0,
          borderColor: colors.line,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.72 : 1,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
        isOnPhoto ? shadows.onPhoto : undefined,
        style,
      ]}
    >
      {icon}
      {badgeDot ? (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={{
            position: 'absolute',
            top: 8,
            right: 9,
            width: 9,
            height: 9,
            borderRadius: 5,
            backgroundColor: colors.red,
            borderWidth: 2,
            borderColor: colors.surface,
          }}
        />
      ) : null}
    </Pressable>
  );
}
