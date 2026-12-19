import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Chip,
  PotIcon,
  ProgressDots,
  Stepper,
  StickyActionBar,
} from '@/components';
import { useUpdateProfile } from '@/features/account/queries';
import { useSession } from '@/features/auth/SessionProvider';
import { useTranslation } from '@/i18n/I18nProvider';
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

export default function OnboardingPreferencesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, regionName, regionProvincesText, dietaryLabel } = useTranslation();
  const { user, refreshProfile } = useSession();
  const updateProfile = useUpdateProfile();

  const [step, setStep] = useState(0);
  const [kitchenProfile, setKitchenProfile] = useState<'casa' | 'profissional'>('casa');
  const [regionId, setRegionId] = useState<string>('luanda');
  const [dietaryTags, setDietaryTags] = useState<string[]>([]);
  const [servings, setServings] = useState<number>(4);

  const toggleDietary = (id: string) => {
    setDietaryTags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleFinish = async () => {
    if (user) {
      await updateProfile.mutateAsync({
        userId: user.id,
        patch: {
          kitchen_profile: kitchenProfile,
          region_id: regionId,
          dietary_tags: dietaryTags,
          default_servings: servings,
          onboarding_completed_at: new Date().toISOString(),
        },
      });
      await refreshProfile();
    }
    router.replace('/(onboarding)/notifications');
  };

  const handleSkip = async () => {
    if (user) {
      await updateProfile.mutateAsync({
        userId: user.id,
        patch: { onboarding_completed_at: new Date().toISOString() },
      });
      await refreshProfile();
    }
    router.replace('/(onboarding)/notifications');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 20,
          paddingBottom: 6,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <ProgressDots
          total={3}
          active={step}
          accessibilityLabel={t('onboarding.stepLabel', { step: step + 1 })}
        />
        <Pressable
          accessibilityRole="button"
          onPress={handleSkip}
          style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}
        >
          <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.muted }}>
            {t('common.skip')}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 130 }}
      >
        {step === 0 ? (
          <View>
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 30,
                lineHeight: 33,
                color: colors.ink,
              }}
            >
              {t('onboarding.step1Title')}
            </Text>
            <Text
              style={{
                marginTop: 8,
                marginBottom: 20,
                fontFamily: fonts.bodyRegular,
                fontSize: 16,
                lineHeight: 24,
                color: colors.muted,
              }}
            >
              {t('onboarding.step1Body')}
            </Text>
            <View style={{ gap: 12 }}>
              {(
                [
                  ['casa', t('onboarding.homeTitle'), t('onboarding.homeDesc')],
                  ['profissional', t('onboarding.proTitle'), t('onboarding.proDesc')],
                ] as const
              ).map(([id, title, desc]) => {
                const selected = kitchenProfile === id;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setKitchenProfile(id);
                      setServings(id === 'profissional' ? 20 : 4);
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 14,
                      paddingVertical: 18,
                      paddingHorizontal: 16,
                      borderRadius: 20,
                      borderWidth: selected ? 2 : 1,
                      borderColor: selected ? colors.red : colors.line,
                      backgroundColor: selected ? colors.redTint : colors.surface,
                    }}
                  >
                    <View
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 26,
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.line,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <PotIcon size={26} color={colors.red} strokeWidth={1.9} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 17, color: colors.ink }}>
                        {title}
                      </Text>
                      <Text
                        style={{
                          marginTop: 3,
                          fontFamily: fonts.bodyRegular,
                          fontSize: 14,
                          lineHeight: 20,
                          color: colors.muted,
                        }}
                      >
                        {desc}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {step === 1 ? (
          <View>
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 30,
                lineHeight: 33,
                color: colors.ink,
              }}
            >
              {t('onboarding.step2Title')}
            </Text>
            <Text
              style={{
                marginTop: 8,
                marginBottom: 20,
                fontFamily: fonts.bodyRegular,
                fontSize: 16,
                lineHeight: 24,
                color: colors.muted,
              }}
            >
              {t('onboarding.step2Body')}
            </Text>
            <View style={{ gap: 10 }}>
              {REGION_IDS.map((rid) => {
                const selected = regionId === rid;
                return (
                  <Pressable
                    key={rid}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setRegionId(rid)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      minHeight: 64,
                      paddingVertical: 10,
                      paddingHorizontal: 16,
                      borderRadius: 18,
                      borderWidth: selected ? 2 : 1,
                      borderColor: selected ? colors.red : colors.line,
                      backgroundColor: selected ? colors.redTint : colors.surface,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink }}>
                        {regionName(rid)}
                      </Text>
                      <Text
                        style={{
                          marginTop: 2,
                          fontFamily: fonts.bodyRegular,
                          fontSize: 13,
                          color: colors.muted,
                        }}
                      >
                        {regionProvincesText(rid)}
                      </Text>
                    </View>
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        borderWidth: 2,
                        borderColor: colors.red,
                        backgroundColor: selected ? colors.red : 'transparent',
                      }}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View>
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 30,
                lineHeight: 33,
                color: colors.ink,
              }}
            >
              {t('onboarding.step3Title')}
            </Text>
            <Text
              style={{
                marginTop: 8,
                marginBottom: 20,
                fontFamily: fonts.bodyRegular,
                fontSize: 16,
                lineHeight: 24,
                color: colors.muted,
              }}
            >
              {t('onboarding.step3Body')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {DIETARY_IDS.map((id) => (
                <Chip
                  key={id}
                  label={dietaryLabel(id)}
                  variant={dietaryTags.includes(id) ? 'selected-soft' : 'default'}
                  showCheck
                  onPress={() => toggleDietary(id)}
                />
              ))}
            </View>

            <View
              style={{
                marginTop: 28,
                padding: 16,
                borderRadius: 18,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.line,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink }}>
                  {t('onboarding.peopleAtHome')}
                </Text>
                <Text
                  style={{
                    marginTop: 2,
                    fontFamily: fonts.bodyRegular,
                    fontSize: 13,
                    color: colors.muted,
                  }}
                >
                  {t('onboarding.defaultServingsHint')}
                </Text>
              </View>
              <Stepper
                value={servings}
                min={1}
                max={200}
                onChange={setServings}
                decrementLabel={t('ingredients.lessOne')}
                incrementLabel={t('ingredients.moreOne')}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>

      <StickyActionBar style={{ paddingHorizontal: 24 }}>
        {step > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.prevStep')}
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={22} color={colors.ink} strokeWidth={2.2} />
          </Pressable>
        ) : null}

        {step < 2 ? (
          <Button
            title={t('common.continue')}
            onPress={() => setStep((s) => Math.min(2, s + 1))}
            style={{ flex: 1 }}
          />
        ) : (
          <Button
            title={t('common.done')}
            loading={updateProfile.isPending}
            onPress={handleFinish}
            style={{ flex: 1 }}
          />
        )}
      </StickyActionBar>
    </View>
  );
}
