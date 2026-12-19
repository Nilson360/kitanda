import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export function Tag({
  label,
  variant = 'gold',
  icon,
  style,
}: {
  label: string;
  variant?: 'gold' | 'red' | 'white';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const bg =
    variant === 'gold' ? colors.goldTint : variant === 'red' ? colors.redTint : colors.surface;
  const textColor =
    variant === 'gold' ? colors.goldText : variant === 'red' ? colors.redDark : colors.ink;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 4,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 999,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      {icon}
      <Text
        style={{
          fontFamily: variant === 'gold' ? fonts.bodyBold : fonts.bodySemiBold,
          fontSize: 12,
          color: textColor,
        }}
        maxFontSizeMultiplier={1.3}
      >
        {label}
      </Text>
    </View>
  );
}
