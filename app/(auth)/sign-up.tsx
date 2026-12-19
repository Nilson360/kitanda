import { zodResolver } from '@hookform/resolvers/zod';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import {
  Button,
  Checkbox,
  GoogleLogo,
  HeaderBar,
  NoticeCard,
  TextField,
} from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useTranslation } from '@/i18n/I18nProvider';
import { supabase } from '@/lib/supabase';
import { createSignUpSchema, getPasswordStrength } from '@/lib/validation';
import { usePrefsStore } from '@/stores/prefsStore';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

interface SignUpForm {
  name: string;
  email: string;
  password: string;
  acceptTerms: boolean;
}

export default function SignUpScreen() {
  const router = useRouter();
  const { t, locale, authError } = useTranslation();
  const {
    signUpWithEmail,
    signInWithApple,
    signInWithGoogle,
    replayPendingAction,
    refreshProfile,
  } = useSession();
  const setHasSeenWelcome = usePrefsStore((s) => s.setHasSeenWelcome);
  const showToast = useToastStore((s) => s.showToast);

  const schema = useMemo(() => createSignUpSchema(locale), [locale]);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [checking, setChecking] = useState(false);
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

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', acceptTerms: true },
  });

  const passwordVal = watch('password') ?? '';
  const strength = getPasswordStrength(passwordVal);

  const onSubmit = async (values: SignUpForm) => {
    setServerError(null);
    try {
      const res = await signUpWithEmail(values.name, values.email, values.password);
      setHasSeenWelcome(true);
      if (res.needsConfirmation) {
        setSentEmail(values.email);
        setResendCooldown(60);
      } else {
        router.replace('/(onboarding)/preferences');
      }
    } catch (e) {
      setServerError(authError(e));
    }
  };

  const handleAlreadyConfirmed = async () => {
    setChecking(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        await refreshProfile();
        router.replace('/(onboarding)/preferences');
      } else {
        setServerError(t('auth.emailNotConfirmedBody'));
      }
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    if (!sentEmail || resendCooldown > 0) return;
    await supabase.auth.resend({ type: 'signup', email: sentEmail });
    setResendCooldown(60);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('auth.createAccount')}
        subtitle={t('auth.signUpSubtitle')}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 60 }}
      >
        {sentEmail ? (
          <View style={{ alignItems: 'center', paddingTop: 24 }}>
            <View
              style={{
                width: 88,
                height: 88,
                borderRadius: 44,
                backgroundColor: colors.goldTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Mail size={40} color={colors.goldIcon} strokeWidth={1.8} />
            </View>
            <Text
              style={{
                marginTop: 20,
                fontFamily: fonts.displayExtraBold,
                fontSize: 28,
                color: colors.ink,
                textAlign: 'center',
              }}
            >
              {t('auth.confirmEmailTitle')}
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
              {t('auth.confirmEmailBody')}
            </Text>
            {serverError ? (
              <NoticeCard tone="red" body={serverError} style={{ marginTop: 16, width: '100%' }} />
            ) : null}
            <Button
              title={t('auth.alreadyConfirmed')}
              fullWidth
              loading={checking}
              onPress={handleAlreadyConfirmed}
              style={{ marginTop: 28 }}
            />
            <Button
              title={
                resendCooldown > 0
                  ? t('auth.resendCountdown', { seconds: resendCooldown })
                  : t('auth.resendEmail')
              }
              variant="secondary"
              fullWidth
              disabled={resendCooldown > 0}
              onPress={handleResend}
              style={{ marginTop: 10 }}
            />
            <Button
              title={t('auth.changeEmail')}
              variant="ghost"
              size="sm"
              onPress={() => setSentEmail(null)}
              style={{ marginTop: 10 }}
            />
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <TextField
                  label={t('auth.nameLabel')}
                  placeholder={t('auth.namePlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  error={errors.name?.message}
                />
              )}
            />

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

            <View>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <TextField
                    type="password"
                    label={t('auth.passwordLabel')}
                    placeholder={t('auth.passwordPlaceholder')}
                    value={value}
                    onChangeText={onChange}
                    error={errors.password?.message}
                  />
                )}
              />
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
                {[1, 2, 3, 4].map((seg) => (
                  <View
                    key={seg}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: seg <= strength ? colors.red : colors.line,
                    }}
                  />
                ))}
              </View>
              <Text
                style={{
                  marginTop: 6,
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13,
                  color: colors.subtle,
                }}
              >
                {t('auth.passwordHint')}
              </Text>
            </View>

            <Controller
              control={control}
              name="acceptTerms"
              render={({ field: { onChange, value } }) => (
                <View>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: value }}
                    onPress={() => onChange(!value)}
                    style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}
                  >
                    <Checkbox checked={value} onToggle={() => onChange(!value)} />
                    <Text
                      style={{
                        flex: 1,
                        fontFamily: fonts.bodyRegular,
                        fontSize: 14,
                        lineHeight: 20,
                        color: colors.muted,
                      }}
                    >
                      {t('auth.acceptTerms')}
                    </Text>
                  </Pressable>
                  {errors.acceptTerms?.message ? (
                    <Text
                      style={{
                        marginTop: 4,
                        fontFamily: fonts.bodyMedium,
                        fontSize: 13,
                        color: colors.redDeep,
                      }}
                    >
                      {errors.acceptTerms.message}
                    </Text>
                  ) : null}
                </View>
              )}
            />

            {serverError ? <NoticeCard tone="red" body={serverError} /> : null}

            <Button
              title={t('auth.createAccount')}
              fullWidth
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
            />

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 13, color: colors.subtle }}>
                {t('auth.orDivider')}
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
            </View>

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

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
                marginTop: 8,
              }}
            >
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.muted }}>
                {t('auth.alreadyHaveAccount')}
              </Text>
              <Pressable onPress={() => router.replace('/(auth)/sign-in')}>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.red }}>
                  {t('auth.signIn')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
