import React from 'react';
import { Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';
import { Tag } from './Tag';

export function StepCard({
  stepNumber,
  title,
  body,
  ingredientChips = [],
  footer,
}: {
  stepNumber: number;
  title?: string | null;
  body: string;
  ingredientChips?: string[];
  footer?: React.ReactNode;
}) {
  return (
    <View
      style={{
        paddingVertical: 22,
        paddingHorizontal: 20,
        borderRadius: 24,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        minHeight: 280,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.red,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 17,
              color: colors.surface,
            }}
          >
            {stepNumber}
          </Text>
        </View>
        {title ? (
          <Text
            style={{
              flex: 1,
              fontFamily: fonts.displayBold,
              fontSize: 19,
              color: colors.ink,
            }}
          >
            {title}
          </Text>
        ) : null}
      </View>

      <Text
        style={{
          marginTop: 16,
          fontFamily: fonts.bodyMedium,
          fontSize: 21,
          lineHeight: 30,
          color: colors.ink,
        }}
      >
        {body}
      </Text>

      {ingredientChips.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16 }}>
          {ingredientChips.map((chip, idx) => (
            <Tag key={`${chip}-${idx}`} label={chip} variant="gold" />
          ))}
        </View>
      ) : null}

      <View style={{ flex: 1 }} />
      {footer}
    </View>
  );
}
