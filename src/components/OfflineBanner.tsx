import { useNetInfo } from '@react-native-community/netinfo';
import { WifiOff } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts } from '@/theme/tokens';

export function OfflineBanner() {
  const netInfo = useNetInfo();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const isOffline =
    netInfo.isConnected === false || netInfo.isInternetReachable === false;

  if (!isOffline) return null;

  return (
    <View
      accessibilityRole="alert"
      style={{
        paddingTop: insets.top + 4,
        paddingBottom: 8,
        paddingHorizontal: 16,
        backgroundColor: colors.goldTint,
        borderBottomWidth: 1,
        borderBottomColor: colors.gold,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
      }}
    >
      <WifiOff size={16} color={colors.goldText} strokeWidth={2} />
      <Text
        style={{
          fontFamily: fonts.bodySemiBold,
          fontSize: 13,
          color: colors.goldText,
        }}
      >
        {t('common.offlineBanner')}
      </Text>
    </View>
  );
}
