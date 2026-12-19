import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Mail } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, Text, View } from 'react-native';
import { Button, HeaderBar, TextField } from '@/components';
import { useTranslation } from '@/i18n/I18nProvider';
import { supabase } from '@/lib/supabase';
import { createForgotPasswordSchema } from '@/lib/validation';
import { colors, fonts } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const schema = useMemo(() => createForgotPasswordSchema(locale), [locale]);
  const [sent, setSent] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: { email: string }) => {
    try {
      await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: 'kitanda://auth/reset-password',
      });
    } catch {
      // Always proceed to step 2 regardless of whether the account exists
    }
    setSent(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('auth.recoverTitle')}
        subtitle={t('auth.recoverStep', { step: sent ? 2 : 1 })}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 60 }}
      >
        {sent ? (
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
              {t('auth.checkEmailTitle')}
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
              {t('auth.checkEmailBody')}
            </Text>
            <Button
              title={t('auth.openedLink')}
              fullWidth
              onPress={() => router.push('/(auth)/reset-password')}
              style={{ marginTop: 28 }}
            />
            <Button
              title={t('auth.useAnotherEmail')}
              variant="ghost"
              size="sm"
              onPress={() => setSent(false)}
              style={{ marginTop: 10 }}
            />
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 16,
                lineHeight: 24,
                color: colors.muted,
              }}
            >
              {t('auth.recoverIntro')}
            </Text>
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
            <Button
              title={t('auth.sendLink')}
              fullWidth
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
            />
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 13,
                lineHeight: 19,
                color: colors.subtle,
              }}
            >
              {t('auth.socialOnlyNote')}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
