import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'gold'
  | 'outline-ink'
  | 'outline-line'
  | 'ghost'
  | 'danger'
  | 'surface';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
  testID,
  style,
}: ButtonProps) {
  const height = size === 'sm' ? 44 : 52;
  const radius = height / 2;

  const palette: Record<
    ButtonVariant,
    { bg: string; text: string; border?: string; borderWidth?: number }
  > = {
    primary: { bg: colors.red, text: colors.surface },
    secondary: {
      bg: 'transparent',
      text: colors.red,
      border: colors.red,
      borderWidth: 1.5,
    },
    gold: { bg: colors.gold, text: colors.ink },
    'outline-ink': {
      bg: colors.surface,
      text: colors.ink,
      border: colors.ink,
      borderWidth: 1.5,
    },
    'outline-line': {
      bg: colors.surface,
      text: colors.ink,
      border: colors.line,
      borderWidth: 1.5,
    },
    surface: {
      bg: colors.surface,
      text: colors.redDark,
      border: colors.line,
      borderWidth: 1,
    },
    ghost: { bg: 'transparent', text: colors.ink },
    danger: { bg: colors.danger, text: colors.surface },
  };

  const p = palette[variant];
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (isDisabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={handlePress}
      style={({ pressed }) => [
        {
          height,
          minHeight: 44,
          borderRadius: radius,
          backgroundColor: p.bg,
          borderColor: p.border,
          borderWidth: p.borderWidth ?? 0,
          paddingHorizontal: size === 'sm' ? 18 : 22,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: isDisabled ? 0.55 : pressed ? 0.78 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.98 : 1 }],
          width: fullWidth ? '100%' : undefined,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={p.text} />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          <Text
            style={{
              fontFamily: size === 'sm' ? fonts.bodySemiBold : fonts.bodyBold,
              fontSize: size === 'sm' ? 14 : 16,
              color: p.text,
              flexShrink: 1,
            }}
            numberOfLines={1}
            maxFontSizeMultiplier={1.4}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}
