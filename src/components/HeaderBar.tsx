import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './IconButton';
import { colors, fonts } from '@/theme/tokens';

export function HeaderBar({
  title,
  subtitle,
  onBack,
  backLabel,
  rightElement,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightElement?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + 6,
        paddingBottom: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: colors.bg,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
      }}
    >
      {onBack ? (
        <IconButton
          variant="surface"
          accessibilityLabel={backLabel ?? 'Back'}
          onPress={onBack}
          icon={<ChevronLeft size={20} color={colors.ink} strokeWidth={2.2} />}
        />
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 20,
            lineHeight: 23,
            color: colors.ink,
          }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 13,
              color: colors.subtle,
            }}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightElement}
    </View>
  );
}
