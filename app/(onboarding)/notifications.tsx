import * as Localization from 'expo-localization';
import { useRouter } from 'expo-router';
import { Bell, Check } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, PotIcon, StickyActionBar } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useUpdateNotificationPrefs } from '@/features/notifications/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { registerPushToken, requestPushPermission } from '@/lib/push';
import { usePrefsStore } from '@/stores/prefsStore';
import { colors, fonts, shadows } from '@/theme/tokens';

export default function NotificationsPermissionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { user, refreshProfile } = useSession();
  const updatePrefs = useUpdateNotificationPrefs();
  const setNotifPromptDismissedAt = usePrefsStore((s) => s.setNotifPromptDismissedAt);
  const [loading, setLoading] = useState(false);

  const handleActivate = async () => {
    setLoading(true);
    try {
      const granted = await requestPushPermission();
      if (granted && user) {
        await registerPushToken(user.id);
        const timezone = Localization.getCalendars()[0]?.timeZone ?? 'Africa/Luanda';
        await updatePrefs.mutateAsync({
          userId: user.id,
          patch: { daily_suggestion: true, timezone },
        });
        await refreshProfile();
      }
      setNotifPromptDismissedAt(null);
    } finally {
      setLoading(false);
      router.replace('/(tabs)');
    }
  };

  const handleNotNow = () => {
    setNotifPromptDismissedAt(Date.now());
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 28,
          paddingHorizontal: 24,
          paddingBottom: 150,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <View
            style={{
              width: 112,
              height: 112,
              borderRadius: 56,
              backgroundColor: colors.redTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={52} color={colors.red} strokeWidth={1.7} />
          </View>
          <Text
            style={{
              marginTop: 22,
              fontFamily: fonts.displayExtraBold,
              fontSize: 30,
              lineHeight: 33,
              color: colors.ink,
              textAlign: 'center',
            }}
          >
            {t('onboarding.notifTitle')}
          </Text>
          <Text
            style={{
              marginTop: 8,
              fontFamily: fonts.bodyRegular,
              fontSize: 16,
              lineHeight: 24,
              color: colors.muted,
              textAlign: 'center',
            }}
          >
            {t('onboarding.notifBody')}
          </Text>
        </View>

        {/* Notification Preview */}
        <View
          style={[
            {
              marginTop: 24,
              paddingVertical: 14,
              paddingHorizontal: 16,
              borderRadius: 22,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
            },
            shadows.cardFloat,
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                backgroundColor: colors.red,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PotIcon size={14} color={colors.surface} strokeWidth={2.2} />
            </View>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.muted }}>
              {t('common.appName')}
            </Text>
            <Text
              style={{
                marginLeft: 'auto',
                fontFamily: fonts.bodyRegular,
                fontSize: 13,
                color: colors.muted,
              }}
            >
              11:00
            </Text>
          </View>
          <Text
            style={{
              marginTop: 8,
              fontFamily: fonts.bodyBold,
              fontSize: 15,
              color: colors.ink,
            }}
          >
            {t('onboarding.notifPreviewTitle')}
          </Text>
          <Text
            style={{
              marginTop: 2,
              fontFamily: fonts.bodyRegular,
              fontSize: 14,
              lineHeight: 20,
              color: colors.muted,
            }}
          >
            {t('onboarding.notifPreviewBody')}
          </Text>
        </View>

        {/* 3 Benefits */}
        <View style={{ marginTop: 24, gap: 14 }}>
          {[
            t('onboarding.notifBenefit1'),
            t('onboarding.notifBenefit2'),
            t('onboarding.notifBenefit3'),
          ].map((label) => (
            <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: colors.goldTint,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Check size={16} color={colors.goldIcon} strokeWidth={2.4} />
              </View>
              <Text
                style={{
                  flex: 1,
                  fontFamily: fonts.bodyRegular,
                  fontSize: 15,
                  lineHeight: 21,
                  color: colors.ink,
                }}
              >
                {label}
              </Text>
            </View>
          ))}
        </View>

        <Text
          style={{
            marginTop: 18,
            fontFamily: fonts.bodyRegular,
            fontSize: 13,
            lineHeight: 19,
            color: colors.muted,
          }}
        >
          {t('onboarding.notifFootnote')}
        </Text>
      </ScrollView>

      <StickyActionBar style={{ flexDirection: 'column', gap: 8, paddingHorizontal: 24 }}>
        <Button
          title={t('onboarding.activate')}
          fullWidth
          loading={loading}
          onPress={handleActivate}
        />
        <Button
          title={t('onboarding.notNow')}
          variant="ghost"
          size="sm"
          fullWidth
          onPress={handleNotNow}
        />
      </StickyActionBar>
    </View>
  );
}
