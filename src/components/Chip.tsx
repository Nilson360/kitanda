import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export type ChipVariant = 'default' | 'selected' | 'selected-soft' | 'dashed';

export interface ChipProps {
  label: string;
  onPress: () => void;
  variant?: ChipVariant;
  selected?: boolean;
  size?: 'md' | 'sm';
  icon?: React.ReactNode;
  showCheck?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  onPress,
  variant,
  selected = false,
  size = 'md',
  icon,
  showCheck = false,
  accessibilityLabel,
  testID,
  style,
}: ChipProps) {
  const resolved: ChipVariant = variant ?? (selected ? 'selected' : 'default');
  const height = size === 'sm' ? 36 : 40;

  const stylesByVariant: Record<
    ChipVariant,
    { bg: string; text: string; borderColor: string; borderWidth: number; borderStyle?: 'dashed' | 'solid'; fontFamily: string }
  > = {
    default: {
      bg: colors.surface,
      text: colors.ink,
      borderColor: colors.line,
      borderWidth: 1,
      fontFamily: fonts.bodyMedium,
    },
    selected: {
      bg: colors.red,
      text: colors.surface,
      borderColor: colors.red,
      borderWidth: 1,
      fontFamily: fonts.bodySemiBold,
    },
    'selected-soft': {
      bg: colors.redTint,
      text: colors.redDark,
      borderColor: colors.red,
      borderWidth: 1.5,
      fontFamily: fonts.bodySemiBold,
    },
    dashed: {
      bg: 'transparent',
      text: colors.red,
      borderColor: colors.red,
      borderWidth: 1.2,
      borderStyle: 'dashed',
      fontFamily: fonts.bodySemiBold,
    },
  };

  const s = stylesByVariant[resolved];
  const isPressedState = resolved === 'selected' || resolved === 'selected-soft';

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: isPressedState }}
      hitSlop={4}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        {
          height,
          paddingHorizontal: size === 'sm' ? 12 : 14,
          borderRadius: height / 2,
          backgroundColor: s.bg,
          borderColor: s.borderColor,
          borderWidth: s.borderWidth,
          borderStyle: s.borderStyle ?? 'solid',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 5,
          opacity: pressed ? 0.72 : 1,
        },
        style,
      ]}
    >
      {showCheck && isPressedState ? (
        <Check size={14} color={s.text} strokeWidth={2.5} />
      ) : icon ? (
        icon
      ) : null}
      <Text
        style={{
          fontFamily: s.fontFamily,
          fontSize: size === 'sm' ? 13 : 14,
          color: s.text,
        }}
        maxFontSizeMultiplier={1.3}
      >
        {label}
      </Text>
    </Pressable>
  );
}
