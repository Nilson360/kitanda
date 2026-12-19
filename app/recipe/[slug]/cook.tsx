import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Timer } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import {
  Button,
  ProgressBar,
  Skeleton,
  StepCard,
  Toggle,
} from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useRecipe } from '@/features/recipes/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { formatDuration, formatTimerSeconds } from '@/lib/format';
import { scaleIngredient } from '@/lib/scale';
import { useCookingStore } from '@/stores/cookingStore';
import { usePrefsStore } from '@/stores/prefsStore';
import { colors, fonts } from '@/theme/tokens';

const KEEP_AWAKE_TAG = 'kitanda-cook-mode';

export default function CookScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { profile } = useSession();

  const recipeQuery = useRecipe(slug);
  const recipe = recipeQuery.data;

  const defaultKeepAwake = usePrefsStore((s) => s.keepAwakeWhileCooking);
  const [keepAwake, setKeepAwake] = useState(defaultKeepAwake);

  const savedServings = useCookingStore((s) => (slug ? s.servingsByRecipe[slug] : undefined));
  const getStepProgress = useCookingStore((s) => s.getStepProgress);
  const setStepProgress = useCookingStore((s) => s.setStepProgress);
  const clearStepProgress = useCookingStore((s) => s.clearStepProgress);

  const steps = useMemo(
    () =>
      [...(recipe?.recipe_steps ?? [])].sort((a, b) => a.position - b.position),
    [recipe?.recipe_steps],
  );

  const ingredientsById = useMemo(() => {
    const map = new Map<string, NonNullable<typeof recipe>['recipe_ingredients'][number]>();
    for (const ing of recipe?.recipe_ingredients ?? []) {
      map.set(ing.id, ing);
    }
    return map;
  }, [recipe]);

  const [stepIndex, setStepIndex] = useState(0);
  const [hasResumed, setHasResumed] = useState(false);

  // Timer state
  const [timerStatus, setTimerStatus] = useState<'idle' | 'running' | 'paused'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Resume within 6 hours
  if (slug && steps.length > 0 && !hasResumed) {
    const saved = getStepProgress(slug);
    if (saved !== null && saved >= 0 && saved < steps.length) {
      setStepIndex(saved);
    }
    setHasResumed(true);
  }

  // Persist step progress
  useEffect(() => {
    if (!slug || steps.length === 0 || !hasResumed) return;
    setStepProgress(slug, stepIndex);
  }, [hasResumed, setStepProgress, slug, stepIndex, steps.length]);

  // Keep awake toggle
  useEffect(() => {
    if (keepAwake) {
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    } else {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    }
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [keepAwake]);

  const currentStep = steps[stepIndex];

  // Countdown tick
  useEffect(() => {
    if (timerStatus !== 'running') return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerStatus('idle');
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          Alert.alert(
            t('cook.timerDoneTitle'),
            t('cook.timerDoneBody', { title: currentStep?.title ?? `${stepIndex + 1}` }),
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentStep?.title, stepIndex, t, timerStatus]);

  const goToStep = (nextIdx: number) => {
    setStepIndex(Math.max(0, Math.min(steps.length - 1, nextIdx)));
    setTimerStatus('idle');
    setSecondsLeft(0);
  };

  if (recipeQuery.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 20, gap: 16 }}>
        <Skeleton height={56} />
        <Skeleton height={300} radius={24} />
      </View>
    );
  }

  if (!recipe || steps.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Button title={t('common.back')} onPress={() => router.back()} />
      </View>
    );
  }

  const remainingMinutes = steps
    .slice(stepIndex)
    .reduce((sum, s) => sum + (s.duration_minutes ?? 0), 0);

  const progressPct = ((stepIndex + 1) / steps.length) * 100;
  const isLastStep = stepIndex === steps.length - 1;
  const targetServings = savedServings ?? profile?.default_servings ?? recipe.base_servings;

  const stepIngredientChips = (currentStep?.recipe_step_ingredients ?? [])
    .map((ref) => ingredientsById.get(ref.recipe_ingredient_id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .map((ing) => {
      const scaled = scaleIngredient(
        {
          quantity: ing.quantity !== null ? Number(ing.quantity) : null,
          unit: ing.unit,
          scales: ing.scales,
          label: ing.label,
          label_plural: ing.label_plural,
        },
        targetServings,
        recipe.base_servings,
        locale,
      );
      return `${scaled.label} · ${scaled.quantityText}`;
    });

  const handleToggleTimer = () => {
    if (!currentStep?.duration_minutes) return;
    if (timerStatus === 'idle') {
      setSecondsLeft(currentStep.duration_minutes * 60);
      setTimerStatus('running');
    } else if (timerStatus === 'running') {
      setTimerStatus('paused');
    } else {
      setTimerStatus('running');
    }
  };

  const handleFinish = () => {
    if (slug) clearStepProgress(slug);
    router.replace({
      pathname: '/recipe/[slug]',
      params: { slug: recipe.slug, scrollToRating: '1' },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          paddingTop: 52,
          paddingBottom: 12,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          borderBottomWidth: 1,
          borderBottomColor: colors.divider,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={() => router.back()}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronLeft size={20} color={colors.ink} strokeWidth={2.2} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink }}>
            {t('cook.title')}
          </Text>
          <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 13, color: colors.subtle }}>
            {t('cook.subtitleWithSteps', { title: recipe.title, count: steps.length })}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 60 }}
      >
        {/* Progress */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.subtle }}>
            {t('cook.stepCounter', { step: stepIndex + 1, total: steps.length })}
          </Text>
          <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.subtle }}>
            {remainingMinutes > 0
              ? t('cook.remainingTime', { time: formatDuration(remainingMinutes, locale) })
              : t('cook.lastStep')}
          </Text>
        </View>
        <ProgressBar percent={progressPct} />

        {/* Step card */}
        <View style={{ marginTop: 16 }}>
          <StepCard
            stepNumber={stepIndex + 1}
            title={currentStep?.title}
            body={currentStep?.body ?? ''}
            ingredientChips={stepIngredientChips}
            footer={
              currentStep?.duration_minutes ? (
                <View style={{ marginTop: 18, gap: 8 }}>
                  {timerStatus === 'idle' ? (
                    <Button
                      variant="secondary"
                      fullWidth
                      icon={<Timer size={20} color={colors.red} strokeWidth={2} />}
                      title={t('cook.startTimer', {
                        time: formatDuration(currentStep.duration_minutes, locale),
                      })}
                      onPress={handleToggleTimer}
                    />
                  ) : (
                    <View style={{ gap: 8 }}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={handleToggleTimer}
                        style={{
                          height: 52,
                          borderRadius: 26,
                          backgroundColor: colors.goldTint,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                        }}
                      >
                        <Timer size={20} color={colors.goldBody} strokeWidth={2} />
                        <Text
                          style={{
                            fontFamily: fonts.bodyBold,
                            fontSize: 15,
                            color: colors.goldBody,
                          }}
                        >
                          {timerStatus === 'running'
                            ? t('cook.timerRunning', {
                                time: formatTimerSeconds(secondsLeft),
                              })
                            : t('cook.timerPaused', {
                                time: formatTimerSeconds(secondsLeft),
                              })}
                        </Text>
                      </Pressable>
                      <Button
                        variant="ghost"
                        size="sm"
                        title={t('cook.timerStop')}
                        onPress={() => {
                          setTimerStatus('idle');
                          setSecondsLeft(0);
                        }}
                      />
                    </View>
                  )}
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 12,
                      color: colors.subtle,
                      textAlign: 'center',
                    }}
                  >
                    {t('cook.timerKeepOpenHint')}
                  </Text>
                </View>
              ) : null
            }
          />
        </View>

        {/* Nav controls */}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('cook.prevStep')}
            disabled={stepIndex === 0}
            onPress={() => goToStep(stepIndex - 1)}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              borderWidth: 1,
              borderColor: colors.line,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: stepIndex === 0 ? 0.45 : 1,
            }}
          >
            <ChevronLeft size={22} color={colors.ink} strokeWidth={2.2} />
          </Pressable>

          {isLastStep ? (
            <Button
              title={t('cook.finish')}
              variant="gold"
              onPress={handleFinish}
              style={{ flex: 1, height: 56, borderRadius: 28 }}
            />
          ) : (
            <Button
              title={t('cook.nextStep')}
              onPress={() => goToStep(stepIndex + 1)}
              style={{ flex: 1, height: 56, borderRadius: 28 }}
            />
          )}
        </View>

        {/* All steps checklist */}
        <View style={{ marginTop: 28 }}>
          <Text
            accessibilityRole="header"
            style={{
              marginBottom: 10,
              fontFamily: fonts.displayBold,
              fontSize: 20,
              color: colors.ink,
            }}
          >
            {t('cook.allSteps')}
          </Text>
          <View style={{ gap: 8 }}>
            {steps.map((s, idx) => {
              const isCurrent = idx === stepIndex;
              const isDone = idx < stepIndex;
              return (
                <Pressable
                  key={s.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isCurrent }}
                  onPress={() => goToStep(idx)}
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderRadius: 16,
                    borderWidth: isCurrent ? 1.5 : 1,
                    borderColor: isCurrent ? colors.red : colors.line,
                    backgroundColor: isCurrent ? colors.redTint : colors.surface,
                  }}
                >
                  <View
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 13,
                      backgroundColor: isCurrent
                        ? colors.red
                        : isDone
                          ? colors.goldTint
                          : colors.redTint,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.bodyBold,
                        fontSize: 13,
                        color: isCurrent ? colors.surface : colors.redDark,
                      }}
                    >
                      {isDone ? '✓' : idx + 1}
                    </Text>
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: fonts.bodyRegular,
                      fontSize: 14,
                      lineHeight: 20,
                      color: isDone ? colors.subtle : colors.ink,
                    }}
                  >
                    {s.body}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Keep awake toggle */}
        <View
          style={{
            marginTop: 20,
            paddingVertical: 14,
            paddingHorizontal: 16,
            borderRadius: 16,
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
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink }}>
              {t('cook.keepAwakeTitle')}
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontFamily: fonts.bodyRegular,
                fontSize: 13,
                color: colors.subtle,
              }}
            >
              {t('cook.keepAwakeSub')}
            </Text>
          </View>
          <Toggle
            value={keepAwake}
            onValueChange={setKeepAwake}
            accessibilityLabel={t('cook.keepAwakeTitle')}
          />
        </View>
      </ScrollView>
    </View>
  );
}
