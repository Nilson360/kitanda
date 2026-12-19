import React from 'react';
import { View } from 'react-native';
import { colors } from '@/theme/tokens';

export function ProgressDots({
  total,
  active,
  accessibilityLabel,
}: {
  total: number;
  active: number;
  accessibilityLabel?: string;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 1, max: total, now: active + 1 }}
      style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}
    >
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === active ? 28 : 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: i <= active ? colors.red : colors.line,
          }}
        />
      ))}
    </View>
  );
}
