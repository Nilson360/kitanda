import { Check } from 'lucide-react-native';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export function SheetOptionRow({
  title,
  subtitle,
  selected = false,
  onPress,
}: {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 54,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 16,
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? colors.red : colors.line,
        backgroundColor: selected
          ? colors.redTint
          : pressed
            ? colors.surfaceReadonly
            : colors.surface,
      })}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontFamily: selected ? fonts.bodyBold : fonts.bodySemiBold,
            fontSize: 16,
            color: selected ? colors.redDark : colors.ink,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              marginTop: 2,
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              lineHeight: 17,
              color: colors.subtle,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {selected ? <Check size={20} color={colors.red} strokeWidth={2.5} /> : null}
    </Pressable>
  );
}
