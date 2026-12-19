import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts, shadows } from '@/theme/tokens';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  style,
  testID,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      style={[
        {
          flexDirection: 'row',
          gap: 4,
          padding: 4,
          borderRadius: 24,
          backgroundColor: colors.surfaceSunken,
        },
        style,
      ]}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) {
                Haptics.selectionAsync().catch(() => {});
                onChange(opt.value);
              }
            }}
            style={[
              {
                flex: 1,
                minHeight: 38,
                paddingHorizontal: 6,
                borderRadius: 20,
                backgroundColor: selected ? colors.surface : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              },
              selected ? shadows.segmentedActive : undefined,
            ]}
          >
            <Text
              style={{
                fontFamily: selected ? fonts.bodyBold : fonts.bodyMedium,
                fontSize: options.length >= 3 ? 13 : 14,
                color: selected ? colors.redDark : colors.muted,
              }}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
