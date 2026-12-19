import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts } from '@/theme/tokens';

export function PotIcon({
  size = 24,
  color = colors.red,
  strokeWidth = 2,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 11h16v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M2 11h20M9 7c0-1 1-1.5 1-2.5M14 7c0-1 1-1.5 1-2.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function KitandaLogo({
  size = 'md',
  color = colors.red,
}: {
  size?: 'md' | 'lg';
  color?: string;
}) {
  const iconSize = size === 'lg' ? 32 : 30;
  const fontSize = size === 'lg' ? 28 : 26;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <PotIcon size={iconSize} color={color} strokeWidth={2} />
      <Text
        style={{
          fontFamily: fonts.displayExtraBold,
          fontSize,
          letterSpacing: -0.5,
          color,
        }}
        maxFontSizeMultiplier={1.4}
      >
        Kitanda
      </Text>
    </View>
  );
}
