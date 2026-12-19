import { zodResolver } from '@hookform/resolvers/zod';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useRouter } from 'expo-router';
import { AlertCircle } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, GoogleLogo, HeaderBar, NoticeCard, TextField } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useTranslation } from '@/i18n/I18nProvider';
import { supabase } from '@/lib/supabase';
import { createSignInSchema } from '@/lib/validation';
import { usePrefsStore } from '@/stores/prefsStore';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

interface SignInForm {
  email: string;
  password: string;
}

export default function SignInScreen() {
  const router = useRouter();
  const { t, locale, authError } = useTranslation();
  const {
    signInWithEmail,
    signInWithApple,
    signInWithGoogle,
    refreshProfile,
    replayPendingAction,
  } = useSession();
  const setHasSeenWelcome = usePrefsStore((s) => s.setHasSeenWelcome);
  const showToast = useToastStore((s) => s.showToast);

  const schema = useMemo(() => createSignInSchema(locale), [locale]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [needsConfirmEmail, setNeedsConfirmEmail] = useState<string | null>(null);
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
    if (router.canGoBack()) {
      router.dismissAll();
    }
    router.replace('/(tabs)');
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

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInForm) => {
    setServerError(null);
    setNeedsConfirmEmail(null);
    try {
      await signInWithEmail(values.email, values.password);
      setHasSeenWelcome(true);
      const prof = await refreshProfile();
      if (prof && !prof.onboarding_completed_at) {
        router.replace('/(onboarding)/preferences');
      } else {
        router.replace('/(tabs)');
        replayPendingAction();
      }
    } catch (e) {
      const raw = e instanceof Error ? e.message.toLowerCase() : '';
      if (raw.includes('email not confirmed')) {
        setNeedsConfirmEmail(values.email);
      }
      setServerError(authError(e));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('auth.signIn')}
        subtitle={t('auth.signInSubtitle')}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 60, gap: 16 }}
      >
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
            icon={<GoogleLogo size={18} />}
            loading={busyProvider === 'google'}
            onPress={handleGoogle}
          />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
          <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 13, color: colors.subtle }}>
            {t('auth.orWithEmail')}
          </Text>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <TextField
              type="email"
              label={t('auth.emailLabel')}
              placeholder={t('auth.emailPlaceholder')}
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <TextField
              type="password"
              label={t('auth.passwordLabel')}
              placeholder={t('auth.passwordLoginPlaceholder')}
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        {serverError ? (
          <NoticeCard
            tone="red"
            body={serverError}
            icon={<AlertCircle size={20} color={colors.redDeep} strokeWidth={2} />}
          >
            {needsConfirmEmail ? (
              <Button
                title={t('auth.resendEmail')}
                variant="secondary"
                size="sm"
                onPress={() => {
                  supabase.auth.resend({ type: 'signup', email: needsConfirmEmail });
                }}
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
              />
            ) : null}
          </NoticeCard>
        ) : null}

        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.push('/(auth)/forgot-password')}
          style={{ alignSelf: 'flex-end', paddingVertical: 4 }}
        >
          <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.red }}>
            {t('auth.forgotPassword')}
          </Text>
        </Pressable>

        <Button
          title={t('auth.signIn')}
          fullWidth
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
        />

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 6 }}>
          <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.muted }}>
            {t('auth.noAccountYet')}
          </Text>
          <Pressable onPress={() => router.replace('/(auth)/sign-up')}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.red }}>
              {t('auth.createAccount')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
