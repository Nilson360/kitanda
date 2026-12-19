import * as AppleAuthentication from 'expo-apple-authentication';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, KitandaLogo, PotIcon } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useTranslation } from '@/i18n/I18nProvider';
import { usePrefsStore } from '@/stores/prefsStore';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { modal } = useLocalSearchParams<{ modal?: string }>();
  const { t, authError } = useTranslation();
  const { signInWithApple, signInWithGoogle, replayPendingAction, refreshProfile } = useSession();
  const setHasSeenWelcome = usePrefsStore((s) => s.setHasSeenWelcome);
  const showToast = useToastStore((s) => s.showToast);

  const [appleAvailable, setAppleAvailable] = useState(false);
  const [busyProvider, setBusyProvider] = useState<'apple' | 'google' | null>(null);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync()
        .then(setAppleAvailable)
        .catch(() => setAppleAvailable(false));
    }
  }, []);

  const afterSocialAuth = async () => {
    setHasSeenWelcome(true);
    const prof = await refreshProfile();
    if (prof && !prof.onboarding_completed_at) {
      router.replace('/(onboarding)/preferences');
      return;
    }
    if (modal === '1' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
    replayPendingAction();
  };

  const handleApple = async () => {
    setBusyProvider('apple');
    try {
      const res = await signInWithApple();
      if (!res.cancelled) await afterSocialAuth();
    } catch (e) {
      showToast({ message: authError(e), variant: 'error' });
    } finally {
      setBusyProvider(null);
    }
  };

  const handleGoogle = async () => {
    setBusyProvider('google');
    try {
      const res = await signInWithGoogle();
      if (!res.cancelled) await afterSocialAuth();
    } catch (e) {
      showToast({ message: authError(e), variant: 'error' });
    } finally {
      setBusyProvider(null);
    }
  };

  const handleExplore = () => {
    setHasSeenWelcome(true);
    if (modal === '1' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) + 20 }}
      >
        {/* Branded cover area */}
        <View
          style={{
            height: 300,
            backgroundColor: colors.redTint,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
          }}
        >
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PotIcon size={48} color={colors.red} strokeWidth={1.8} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View
              style={{
                width: 44,
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.red,
              }}
            />
            <View
              style={{
                width: 44,
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.gold,
              }}
            />
          </View>
        </View>

        <View
          style={{
            marginTop: -28,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            backgroundColor: colors.bg,
            paddingTop: 26,
            paddingHorizontal: 24,
          }}
        >
          <KitandaLogo size="lg" />
          <Text
            accessibilityRole="header"
            style={{
              marginTop: 14,
              marginBottom: 8,
              fontFamily: fonts.displayExtraBold,
              fontSize: 32,
              lineHeight: 35,
              letterSpacing: -0.8,
              color: colors.ink,
            }}
          >
            {t('auth.welcomeTitle')}
          </Text>
          <Text
            style={{
              marginBottom: 22,
              fontFamily: fonts.bodyRegular,
              fontSize: 16,
              lineHeight: 24,
              color: colors.muted,
            }}
          >
            {t('auth.welcomeBody')}
          </Text>

          <View style={{ gap: 10 }}>
            {appleAvailable ? (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE_OUTLINE}
                cornerRadius={26}
                style={{ width: '100%', height: 52 }}
                onPress={handleApple}
              />
            ) : null}

            <Button
              title={t('auth.continueGoogle')}
              variant="outline-ink"
              fullWidth
              loading={busyProvider === 'google'}
              onPress={handleGoogle}
            />

            <Button
              title={t('auth.createWithEmail')}
              variant="primary"
              fullWidth
              onPress={() => router.push('/(auth)/sign-up')}
            />
          </View>

          <View
            style={{
              marginTop: 18,
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.muted }}>
              {t('auth.alreadyHaveAccount')}
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.push('/(auth)/sign-in')}
            >
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.red }}>
                {t('auth.signIn')}
              </Text>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleExplore}
            style={{
              marginTop: 14,
              minHeight: 44,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 15,
                color: colors.ink,
                textDecorationLine: 'underline',
              }}
            >
              {t('auth.exploreWithoutAccount')}
            </Text>
          </Pressable>

          <Text
            style={{
              marginTop: 16,
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              lineHeight: 18,
              color: colors.subtle,
              textAlign: 'center',
            }}
          >
            {t('auth.termsPrefix')}
            <Text
              style={{ color: colors.redDark }}
              onPress={() => Linking.openURL('https://kitanda.ao/termos').catch(() => {})}
            >
              {t('auth.termsLink')}
            </Text>
            {t('auth.termsMiddle')}
            <Text
              style={{ color: colors.redDark }}
              onPress={() => Linking.openURL('https://kitanda.ao/privacidade').catch(() => {})}
            >
              {t('auth.privacyLink')}
            </Text>
            .
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
