import React from 'react';
import { Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 8,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        alignItems: 'center',
      }}
    >
      <Text
        style={{
          fontFamily: fonts.bodyRegular,
          fontSize: 12,
          color: colors.subtle,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          marginTop: 4,
          fontFamily: fonts.bodyBold,
          fontSize: 16,
          color: colors.ink,
        }}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}
