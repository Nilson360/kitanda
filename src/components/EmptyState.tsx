import React from 'react';
import { Text, View } from 'react-native';
import { Button } from './Button';
import { colors, fonts } from '@/theme/tokens';

export function EmptyState({
  icon,
  title,
  body,
  actionTitle,
  onAction,
  tone = 'cream',
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  actionTitle?: string;
  onAction?: () => void;
  tone?: 'cream' | 'gold' | 'red';
}) {
  const iconBg =
    tone === 'gold' ? colors.surface : tone === 'red' ? colors.redTint : colors.redTint;
  const cardBg = tone === 'gold' ? colors.goldTint : 'transparent';

  return (
    <View
      style={{
        alignItems: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
        borderRadius: 22,
        backgroundColor: cardBg,
      }}
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: iconBg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          marginTop: 14,
          fontFamily: fonts.displayBold,
          fontSize: 20,
          lineHeight: 24,
          color: colors.ink,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          marginTop: 6,
          fontFamily: fonts.bodyRegular,
          fontSize: 14,
          lineHeight: 21,
          color: colors.muted,
          textAlign: 'center',
        }}
      >
        {body}
      </Text>
      {actionTitle && onAction ? (
        <Button
          title={actionTitle}
          onPress={onAction}
          variant="primary"
          size="sm"
          style={{ marginTop: 16 }}
        />
      ) : null}
    </View>
  );
}
