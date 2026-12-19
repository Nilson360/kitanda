import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, Text, View } from 'react-native';
import { Button, HeaderBar, NoticeCard, TextField } from '@/components';
import { useTranslation } from '@/i18n/I18nProvider';
import { supabase } from '@/lib/supabase';
import { createResetPasswordSchema } from '@/lib/validation';
import { colors, fonts } from '@/theme/tokens';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { t, locale, authError } = useTranslation();
  const schema = useMemo(() => createResetPasswordSchema(locale), [locale]);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (code) {
      supabase.auth.exchangeCodeForSession(code).catch(() => {});
    }
  }, [code]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ password: string; confirmPassword: string }>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: { password: string }) => {
    setServerError(null);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setServerError(authError(error));
      return;
    }
    setDone(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('auth.recoverTitle')}
        subtitle={done ? t('auth.recoverCompleted') : t('auth.recoverStep', { step: 3 })}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 60 }}
      >
        {done ? (
          <View style={{ alignItems: 'center', paddingTop: 24 }}>
            <View
              style={{
                width: 88,
                height: 88,
                borderRadius: 44,
                backgroundColor: colors.redTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Check size={40} color={colors.red} strokeWidth={2.4} />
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
              {t('auth.passwordChangedTitle')}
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
              {t('auth.passwordChangedBody')}
            </Text>
            <Button
              title={t('common.continue')}
              fullWidth
              onPress={() => router.replace('/(tabs)')}
              style={{ marginTop: 28 }}
            />
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 26,
                color: colors.ink,
              }}
            >
              {t('auth.newPasswordTitle')}
            </Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <TextField
                  type="password"
                  label={t('auth.newPasswordLabel')}
                  placeholder={t('auth.passwordPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  error={errors.password?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <TextField
                  type="password"
                  label={t('auth.repeatPasswordLabel')}
                  placeholder={t('auth.repeatPasswordPlaceholder')}
                  value={value}
                  onChangeText={onChange}
                  error={errors.confirmPassword?.message}
                />
              )}
            />
            {serverError ? <NoticeCard tone="red" body={serverError} /> : null}
            <Button
              title={t('auth.savePassword')}
              fullWidth
              loading={isSubmitting}
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
