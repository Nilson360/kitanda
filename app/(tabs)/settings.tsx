import * as Application from 'expo-application';
import { Image } from 'expo-image';
import * as Localization from 'expo-localization';
import { useRouter } from 'expo-router';
import { ChevronRight, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Chip,
  Segmented,
  Sheet,
  SheetOptionRow,
  Stepper,
  Toggle,
} from '@/components';
import { useUpdateProfile } from '@/features/account/queries';
import { useSession } from '@/features/auth/SessionProvider';
import { useUpdateNotificationPrefs } from '@/features/notifications/queries';
import type { Locale } from '@/i18n';
import { useTranslation } from '@/i18n/I18nProvider';
import { buildTimeSlots, formatServings, getStoragePublicUrl } from '@/lib/format';
import { hasPushPermission, registerPushToken, requestPushPermission } from '@/lib/push';
import { SUPABASE_URL } from '@/lib/supabase';
import { usePrefsStore, type AppearancePref } from '@/stores/prefsStore';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

const REGION_IDS = ['norte', 'luanda', 'centro', 'leste', 'sul'] as const;
const DIETARY_IDS = [
  'vegetariano',
  'sem_marisco',
  'sem_gluten',
  'sem_lactose',
  'pouco_picante',
  'sem_porco',
] as const;

const TIME_SLOTS = buildTimeSlots();

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    t,
    locale,
    setLocale,
    localeOptions,
    regionName,
    regionProvincesText,
    dietaryLabel,
  } = useTranslation();
  const { user, profile, notificationPrefs, isGuest, refreshProfile } = useSession();
  const showToast = useToastStore((s) => s.showToast);

  const updateProfile = useUpdateProfile();
  const updateNotifPrefs = useUpdateNotificationPrefs();

  const keepAwake = usePrefsStore((s) => s.keepAwakeWhileCooking);
  const setKeepAwake = usePrefsStore((s) => s.setKeepAwakeWhileCooking);
  const offlineSavedOnly = usePrefsStore((s) => s.offlineSavedOnly);
  const setOfflineSavedOnly = usePrefsStore((s) => s.setOfflineSavedOnly);
  const appearance = usePrefsStore((s) => s.appearance);
  const setAppearance = usePrefsStore((s) => s.setAppearance);

  const [regionSheet, setRegionSheet] = useState(false);
  const [servingsSheet, setServingsSheet] = useState(false);
  const [timeSheet, setTimeSheet] = useState(false);
  const [languageSheet, setLanguageSheet] = useState(false);
  const [aboutSheet, setAboutSheet] = useState(false);

  const isPro = profile?.kitchen_profile === 'profissional';
  const currentServings = profile?.default_servings ?? 4;
  const currentDietary = profile?.dietary_tags ?? [];
  const dailyTime = (notificationPrefs?.daily_time ?? '11:00').slice(0, 5);

  const currentLocaleLabel =
    localeOptions.find((l) => l.code === locale)?.nativeLabel ?? 'Português (Angola)';

  const handleProfileTypeChange = async (next: 'casa' | 'profissional') => {
    if (!user) return;
    const defaultServings = next === 'profissional' ? 20 : 4;
    await updateProfile.mutateAsync({
      userId: user.id,
      patch: { kitchen_profile: next, default_servings: defaultServings },
    });
    await refreshProfile();
  };

  const handleToggleDietary = async (tagId: string) => {
    if (!user) return;
    const exists = currentDietary.includes(tagId);
    const next = exists
      ? currentDietary.filter((x) => x !== tagId)
      : [...currentDietary, tagId];
    await updateProfile.mutateAsync({ userId: user.id, patch: { dietary_tags: next } });
    await refreshProfile();
  };

  const handleNotifToggle = async (
    key: 'daily_suggestion' | 'region_news' | 'recipe_activity',
    next: boolean,
  ) => {
    if (!user) return;
    if (next) {
      const alreadyGranted = await hasPushPermission();
      if (!alreadyGranted) {
        const granted = await requestPushPermission();
        if (!granted) {
          Alert.alert(
            t('settings.permissionDeniedTitle'),
            t('settings.permissionDeniedBody'),
            [
              { text: t('common.cancel'), style: 'cancel' },
              {
                text: t('settings.openSystemSettings'),
                onPress: () => Linking.openSettings().catch(() => {}),
              },
            ],
          );
          return;
        }
        await registerPushToken(user.id);
      }
    }
    const timezone = Localization.getCalendars()[0]?.timeZone ?? 'Africa/Luanda';
    await updateNotifPrefs.mutateAsync({
      userId: user.id,
      patch: { [key]: next, timezone },
    });
    await refreshProfile();
  };

  const handleSelectTime = async (time: string) => {
    setTimeSheet(false);
    if (!user) return;
    const timezone = Localization.getCalendars()[0]?.timeZone ?? 'Africa/Luanda';
    await updateNotifPrefs.mutateAsync({
      userId: user.id,
      patch: { daily_time: `${time}:00`, timezone },
    });
    await refreshProfile();
  };

  const handleSelectLanguage = async (next: Locale) => {
    setLanguageSheet(false);
    await setLocale(next, user?.id);
  };

  const version = Application.nativeApplicationVersion ?? '1.0.0';
  const avatarUrl = getStoragePublicUrl(SUPABASE_URL, 'avatars', profile?.avatar_path, {
    width: 160,
    quality: 80,
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120 }}
      >
        <Text
          accessibilityRole="header"
          style={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 14,
            fontFamily: fonts.displayBold,
            fontSize: 30,
            letterSpacing: -0.6,
            color: colors.ink,
          }}
        >
          {t('settings.title')}
        </Text>

        {/* Signed-in Profile card (hidden for guests to avoid duplicate CTA) */}
        {!isGuest ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/account')}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              marginHorizontal: 20,
              padding: 14,
              borderRadius: 20,
              backgroundColor: pressed ? colors.surfaceReadonly : colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
            })}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: colors.red,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={{ width: 56, height: 56 }}
                  contentFit="cover"
                  accessibilityLabel={profile?.display_name ?? t('account.title')}
                />
              ) : (
                <User size={26} color={colors.surface} strokeWidth={2} />
              )}
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={{ fontFamily: fonts.bodyBold, fontSize: 17, color: colors.ink }}
                numberOfLines={1}
              >
                {profile?.display_name || user?.email || t('account.title')}
              </Text>
              <Text
                style={{
                  marginTop: 2,
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13,
                  color: colors.subtle,
                }}
                numberOfLines={1}
              >
                {isPro ? t('settings.profileProEdit') : t('settings.profileHomeEdit')}
              </Text>
            </View>
            <ChevronRight size={22} color={colors.red} strokeWidth={2} />
          </Pressable>
        ) : null}

        {/* Signed-in sections */}
        {!isGuest ? (
          <>
            <SectionHeader title={t('settings.sectionKitchen')} />
            <Card>
              <View style={{ padding: 14, paddingHorizontal: 16 }}>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 15,
                    color: colors.ink,
                    marginBottom: 10,
                  }}
                >
                  {t('settings.profileLabel')}
                </Text>
                <Segmented<'casa' | 'profissional'>
                  value={isPro ? 'profissional' : 'casa'}
                  onChange={handleProfileTypeChange}
                  options={[
                    { value: 'casa', label: t('settings.profileHomeShort') },
                    { value: 'profissional', label: t('settings.profileProShort') },
                  ]}
                />
                <Text
                  style={{
                    marginTop: 8,
                    fontFamily: fonts.bodyRegular,
                    fontSize: 13,
                    lineHeight: 19,
                    color: colors.subtle,
                  }}
                >
                  {isPro ? t('settings.profileProDesc') : t('settings.profileHomeDesc')}
                </Text>
              </View>

              <RowButton
                label={t('settings.defaultServings')}
                value={formatServings(currentServings, locale)}
                onPress={() => setServingsSheet(true)}
              />
              <RowButton
                label={t('settings.myRegion')}
                value={regionName(profile?.region_id)}
                onPress={() => setRegionSheet(true)}
              />
              <View
                style={{
                  padding: 14,
                  paddingHorizontal: 16,
                  borderTopWidth: 1,
                  borderTopColor: colors.divider,
                }}
              >
                <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.ink }}>
                  {t('settings.dietaryRestrictions')}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  {DIETARY_IDS.map((id) => {
                    const selected = currentDietary.includes(id);
                    return (
                      <Chip
                        key={id}
                        size="sm"
                        label={dietaryLabel(id)}
                        variant={selected ? 'selected-soft' : 'default'}
                        showCheck
                        onPress={() => handleToggleDietary(id)}
                      />
                    );
                  })}
                </View>
              </View>
            </Card>

            <SectionHeader title={t('settings.sectionNotifications')} />
            <Card>
              <ToggleRow
                title={t('settings.dailySuggestion')}
                subtitle={t('settings.dailySuggestionSub', { time: dailyTime })}
                value={Boolean(notificationPrefs?.daily_suggestion)}
                onValueChange={(v) => handleNotifToggle('daily_suggestion', v)}
                first
              />
              <RowButton
                label={t('settings.dailyTimeLabel')}
                value={dailyTime}
                onPress={() => setTimeSheet(true)}
              />
              <ToggleRow
                title={t('settings.regionNews')}
                subtitle={t('settings.regionNewsSub')}
                value={Boolean(notificationPrefs?.region_news)}
                onValueChange={(v) => handleNotifToggle('region_news', v)}
              />
              <ToggleRow
                title={t('settings.recipeActivity')}
                subtitle={t('settings.recipeActivitySub')}
                value={Boolean(notificationPrefs?.recipe_activity)}
                onValueChange={(v) => handleNotifToggle('recipe_activity', v)}
              />
              <ToggleRow
                title={t('settings.keepAwake')}
                subtitle={t('settings.keepAwakeSub')}
                value={keepAwake}
                onValueChange={setKeepAwake}
              />
            </Card>
          </>
        ) : null}

        {/* APLICAÇÃO */}
        <SectionHeader title={t('settings.sectionApp')} />
        <Card>
          <View style={{ padding: 14, paddingHorizontal: 16 }}>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 15,
                color: colors.ink,
                marginBottom: 10,
              }}
            >
              {t('settings.appearance')}
            </Text>
            <Segmented<AppearancePref>
              value={appearance}
              onChange={(val) => {
                if (val === 'escuro') {
                  showToast({ message: t('settings.themeLightOnlyNote'), variant: 'info' });
                  return;
                }
                setAppearance(val);
              }}
              options={[
                { value: 'claro', label: t('settings.themeLight') },
                { value: 'escuro', label: t('settings.themeDark') },
                { value: 'auto', label: t('settings.themeAuto') },
              ]}
            />
          </View>
          <RowButton
            label={t('settings.language')}
            value={currentLocaleLabel}
            onPress={() => setLanguageSheet(true)}
          />
          <RowButton
            label={t('settings.units')}
            value={t('settings.unitsMetric')}
            showChevron={false}
            disabled
            onPress={() => {}}
          />
          {!isGuest ? (
            <RowButton
              label={t('settings.offlineRecipes')}
              value={offlineSavedOnly ? t('settings.offlineSaved') : t('settings.offlineOff')}
              onPress={() => setOfflineSavedOnly(!offlineSavedOnly)}
            />
          ) : null}
        </Card>

        {/* MAIS */}
        <SectionHeader title={t('settings.sectionMore')} />
        <Card>
          {!isGuest ? (
            <RowButton
              label={t('settings.shareRecipe')}
              onPress={() => router.push('/publish')}
              first
              redChevron
            />
          ) : null}
          <RowButton
            label={t('settings.helpAndContact')}
            onPress={() => Linking.openURL('mailto:ola@kitanda.ao').catch(() => {})}
            first={isGuest}
            redChevron
          />
          <RowButton
            label={t('settings.about')}
            onPress={() => setAboutSheet(true)}
            redChevron
          />
          <RowButton
            label={t('settings.termsAndPrivacy')}
            onPress={() =>
              Linking.openURL('https://kitanda.ao/privacidade').catch(() => {})
            }
            redChevron
          />
        </Card>

        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <Button
            title={isGuest ? t('settings.signInOrCreate') : t('settings.accountButton')}
            variant={isGuest ? 'primary' : 'outline-line'}
            fullWidth
            onPress={() =>
              isGuest ? router.push('/(auth)/welcome?modal=1') : router.push('/account')
            }
          />
        </View>

        <Text
          style={{
            marginTop: 18,
            fontFamily: fonts.bodyRegular,
            fontSize: 12,
            color: colors.subtle,
            textAlign: 'center',
          }}
        >
          {t('common.versionLabel', { version })}
        </Text>
      </ScrollView>

      {/* Language Picker Sheet */}
      <Sheet
        visible={languageSheet}
        onClose={() => setLanguageSheet(false)}
        title={t('settings.languageTitle')}
      >
        <View style={{ gap: 8 }}>
          {localeOptions.map((opt) => (
            <SheetOptionRow
              key={opt.code}
              title={opt.nativeLabel}
              subtitle={opt.label !== opt.nativeLabel ? opt.label : undefined}
              selected={opt.code === locale}
              onPress={() => handleSelectLanguage(opt.code)}
            />
          ))}
        </View>
      </Sheet>

      {/* Region Sheet */}
      <Sheet
        visible={regionSheet}
        onClose={() => setRegionSheet(false)}
        title={t('settings.myRegion')}
      >
        <View style={{ gap: 8 }}>
          {REGION_IDS.map((rid) => (
            <SheetOptionRow
              key={rid}
              title={regionName(rid)}
              subtitle={regionProvincesText(rid)}
              selected={profile?.region_id === rid}
              onPress={async () => {
                setRegionSheet(false);
                if (!user) return;
                await updateProfile.mutateAsync({
                  userId: user.id,
                  patch: { region_id: rid },
                });
                await refreshProfile();
              }}
            />
          ))}
        </View>
      </Sheet>

      {/* Servings Sheet */}
      <Sheet
        visible={servingsSheet}
        onClose={() => setServingsSheet(false)}
        title={t('settings.defaultServings')}
      >
        <View style={{ alignItems: 'center', gap: 18, paddingVertical: 8 }}>
          <Stepper
            value={currentServings}
            min={1}
            max={200}
            decrementLabel={t('ingredients.lessOne')}
            incrementLabel={t('ingredients.moreOne')}
            onChange={async (val) => {
              if (!user) return;
              await updateProfile.mutateAsync({
                userId: user.id,
                patch: { default_servings: val },
              });
              await refreshProfile();
            }}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {[2, 4, 8, 20, 50].map((n) => (
              <Chip
                key={n}
                size="sm"
                label={formatServings(n, locale)}
                selected={currentServings === n}
                onPress={async () => {
                  if (!user) return;
                  await updateProfile.mutateAsync({
                    userId: user.id,
                    patch: { default_servings: n },
                  });
                  await refreshProfile();
                }}
              />
            ))}
          </View>
          <Button
            title={t('common.done')}
            fullWidth
            onPress={() => setServingsSheet(false)}
          />
        </View>
      </Sheet>

      {/* Time Picker Sheet */}
      <Sheet
        visible={timeSheet}
        onClose={() => setTimeSheet(false)}
        title={t('settings.dailyTimeTitle')}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TIME_SLOTS.map((slot) => (
            <Chip
              key={slot}
              size="sm"
              label={slot}
              selected={slot === dailyTime}
              onPress={() => handleSelectTime(slot)}
            />
          ))}
        </View>
      </Sheet>

      {/* About Sheet */}
      <Sheet
        visible={aboutSheet}
        onClose={() => setAboutSheet(false)}
        title={t('settings.about')}
      >
        <Text
          style={{
            fontFamily: fonts.bodyRegular,
            fontSize: 15,
            lineHeight: 23,
            color: colors.muted,
          }}
        >
          {t('settings.aboutBody')}
        </Text>
      </Sheet>
    </View>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <Text
      style={{
        marginTop: 24,
        marginHorizontal: 20,
        marginBottom: 8,
        fontFamily: fonts.bodyBold,
        fontSize: 12,
        letterSpacing: 0.6,
        textTransform: 'uppercase',
        color: colors.subtle,
      }}
    >
      {title}
    </Text>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        marginHorizontal: 20,
        borderRadius: 20,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

function RowButton({
  label,
  value,
  onPress,
  first = false,
  redChevron = false,
  showChevron = true,
  disabled = false,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  first?: boolean;
  redChevron?: boolean;
  showChevron?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={disabled ? 'text' : 'button'}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 52,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.divider,
        backgroundColor: !disabled && pressed ? colors.surfaceReadonly : colors.surface,
      })}
    >
      <Text
        style={{
          flex: 1,
          flexShrink: 1,
          fontFamily: fonts.bodyRegular,
          fontSize: 15,
          color: colors.ink,
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          maxWidth: '50%',
          flexShrink: 0,
        }}
      >
        {value ? (
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 14,
              color: colors.subtle,
              flexShrink: 1,
            }}
            numberOfLines={1}
          >
            {value}
          </Text>
        ) : null}
        {showChevron ? (
          <ChevronRight
            size={18}
            color={redChevron ? colors.red : colors.subtle}
            strokeWidth={2}
          />
        ) : null}
      </View>
    </Pressable>
  );
}

function ToggleRow({
  title,
  subtitle,
  value,
  onValueChange,
  first = false,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  first?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 64,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.divider,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 15, color: colors.ink }}>
          {title}
        </Text>
        <Text
          style={{
            marginTop: 2,
            fontFamily: fonts.bodyRegular,
            fontSize: 12,
            color: colors.subtle,
          }}
        >
          {subtitle}
        </Text>
      </View>
      <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={title} />
    </View>
  );
}
