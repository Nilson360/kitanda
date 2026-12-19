import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  decrementLabel: string;
  incrementLabel: string;
  testID?: string;
}

export function Stepper({
  value,
  min = 1,
  max = 200,
  onChange,
  decrementLabel,
  incrementLabel,
  testID,
}: StepperProps) {
  const canDec = value > min;
  const canInc = value < max;

  const dec = () => {
    if (!canDec) return;
    Haptics.selectionAsync().catch(() => {});
    onChange(Math.max(min, value - 1));
  };

  const inc = () => {
    if (!canInc) return;
    Haptics.selectionAsync().catch(() => {});
    onChange(Math.min(max, value + 1));
  };

  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        padding: 4,
        borderRadius: 26,
        backgroundColor: colors.bg,
        borderWidth: 1,
        borderColor: colors.line,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={decrementLabel}
        accessibilityState={{ disabled: !canDec }}
        disabled={!canDec}
        hitSlop={4}
        onPress={dec}
        style={({ pressed }) => ({
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: colors.redTint,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: !canDec ? 0.45 : pressed ? 0.72 : 1,
        })}
      >
        <Text
          style={{ fontFamily: fonts.bodySemiBold, fontSize: 20, color: colors.redDark, lineHeight: 22 }}
          maxFontSizeMultiplier={1.2}
        >
          −
        </Text>
      </Pressable>

      <Text
        accessibilityRole="text"
        accessibilityValue={{ min, max, now: value }}
        style={{
          minWidth: 34,
          textAlign: 'center',
          fontFamily: fonts.bodyBold,
          fontSize: 17,
          color: colors.ink,
        }}
        maxFontSizeMultiplier={1.3}
      >
        {value}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={incrementLabel}
        accessibilityState={{ disabled: !canInc }}
        disabled={!canInc}
        hitSlop={4}
        onPress={inc}
        style={({ pressed }) => ({
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: colors.red,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: !canInc ? 0.45 : pressed ? 0.72 : 1,
        })}
      >
        <Text
          style={{ fontFamily: fonts.bodySemiBold, fontSize: 20, color: colors.surface, lineHeight: 22 }}
          maxFontSizeMultiplier={1.2}
        >
          +
        </Text>
      </Pressable>
    </View>
  );
}
