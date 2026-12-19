import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts, shadows } from '@/theme/tokens';

export function Toast() {
  const insets = useSafeAreaInsets();
  const current = useToastStore((s) => s.current);
  const dismissToast = useToastStore((s) => s.dismissToast);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(dismissToast, current.durationMs);
    return () => clearTimeout(timer);
  }, [current, dismissToast]);

  if (!current) return null;

  const isError = current.variant === 'error';
  const bg = isError ? colors.redTint : colors.goldTint;
  const textColor = isError ? colors.redDeep : colors.goldBody;
  const borderColor = isError ? colors.red : colors.gold;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + 8,
        left: 16,
        right: 16,
        zIndex: 100,
        elevation: 20,
      }}
    >
      <Pressable
        onPress={dismissToast}
        accessibilityRole="alert"
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 16,
            backgroundColor: bg,
            borderWidth: 1,
            borderColor,
          },
          shadows.cardFloat,
        ]}
      >
        <Text
          style={{
            flex: 1,
            fontFamily: fonts.bodySemiBold,
            fontSize: 14,
            lineHeight: 20,
            color: textColor,
          }}
        >
          {current.message}
        </Text>
        {current.actionLabel && current.onAction ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              current.onAction?.();
              dismissToast();
            }}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 999,
              backgroundColor: colors.surface,
            }}
          >
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: colors.redDark }}>
              {current.actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </Pressable>
    </View>
  );
}
