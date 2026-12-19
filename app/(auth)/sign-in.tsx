import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { AlertCircle } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, HeaderBar, NoticeCard, TextField } from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useTranslation } from '@/i18n/I18nProvider';
import { supabase } from '@/lib/supabase';
import { createSignInSchema } from '@/lib/validation';
import { usePrefsStore } from '@/stores/prefsStore';
import { colors, fonts } from '@/theme/tokens';

interface SignInForm {
  email: string;
  password: string;
}

export default function SignInScreen() {
  const router = useRouter();
  const { t, locale, authError } = useTranslation();
  const { signInWithEmail, refreshProfile, replayPendingAction } = useSession();
  const setHasSeenWelcome = usePrefsStore((s) => s.setHasSeenWelcome);

  const schema = useMemo(() => createSignInSchema(locale), [locale]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [needsConfirmEmail, setNeedsConfirmEmail] = useState<string | null>(null);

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
