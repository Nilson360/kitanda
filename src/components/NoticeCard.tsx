import React from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

export function NoticeCard({
  tone = 'gold',
  title,
  body,
  children,
  icon,
  style,
}: {
  tone?: 'gold' | 'red';
  title?: string;
  body?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = tone === 'gold' ? colors.goldTint : colors.redTint;
  const titleColor = tone === 'gold' ? colors.goldText : colors.redDeep;
  const bodyColor = tone === 'gold' ? colors.goldBody : colors.redDeep;

  return (
    <View
      style={[
        {
          padding: 16,
          borderRadius: 18,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        {icon}
        <View style={{ flex: 1 }}>
          {title ? (
            <Text
              style={{
                fontFamily: fonts.bodyBold,
                fontSize: 15,
                color: titleColor,
                marginBottom: body || children ? 4 : 0,
              }}
            >
              {title}
            </Text>
          ) : null}
          {body ? (
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 14,
                lineHeight: 20,
                color: bodyColor,
              }}
            >
              {body}
            </Text>
          ) : null}
          {children}
        </View>
      </View>
    </View>
  );
}
