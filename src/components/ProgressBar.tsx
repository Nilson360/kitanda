import React from 'react';
import { View } from 'react-native';
import { colors } from '@/theme/tokens';

export function ProgressBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      style={{
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.surfaceSunken,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${clamped}%`,
          height: 8,
          borderRadius: 4,
          backgroundColor: colors.red,
        }}
      />
    </View>
  );
}
