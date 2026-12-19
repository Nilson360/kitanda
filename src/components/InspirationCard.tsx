import { Dices, MapPin, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors, fonts } from '@/theme/tokens';
import { Tag } from './Tag';

export interface InspirationSuggestion {
  title: string;
  meta: string;
  regionLabel: string;
}

const MEAL_OPTIONS = ['pequeno_almoco', 'almoco', 'jantar', 'lanche'] as const;

export function InspirationCard({
  selectedMeal,
  onSelectMeal,
  suggestion,
  loading,
  error = false,
  onRetry,
  onAnotherIdea,
  onViewRecipe,
}: {
  selectedMeal: string;
  onSelectMeal: (meal: string) => void;
  suggestion: InspirationSuggestion | null;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  onAnotherIdea: () => void;
  onViewRecipe: () => void;
}) {
  const { t, mealLabel } = useTranslation();

  return (
    <View
      style={{
        padding: 18,
        borderRadius: 24,
        backgroundColor: colors.red,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Dices size={18} color={colors.redSoftText} strokeWidth={2} />
        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 13,
            color: colors.redSoftText,
          }}
        >
          {t('home.noInspiration')}
        </Text>
      </View>

      <Text
        style={{
          marginTop: 4,
          fontFamily: fonts.displayBold,
          fontSize: 23,
          lineHeight: 27,
          color: colors.surface,
        }}
      >
        {t('home.dontKnowWhatToCook')}
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6, paddingHorizontal: 18 }}
        style={{ marginHorizontal: -18, marginTop: 14 }}
      >
        {MEAL_OPTIONS.map((mealId) => {
          const selected = selectedMeal === mealId;
          return (
            <Pressable
              key={mealId}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelectMeal(mealId)}
              style={{
                height: 36,
                paddingHorizontal: 14,
                borderRadius: 18,
                backgroundColor: selected ? colors.surface : 'transparent',
                borderWidth: selected ? 0 : 1,
                borderColor: 'rgba(255,255,255,0.45)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: selected ? fonts.bodyBold : fonts.bodyMedium,
                  fontSize: 13,
                  color: selected ? colors.redDark : colors.surface,
                }}
                maxFontSizeMultiplier={1.3}
              >
                {mealLabel(mealId)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View
        style={{
          marginTop: 14,
          paddingVertical: 14,
          paddingHorizontal: 16,
          borderRadius: 18,
          backgroundColor: colors.surface,
          minHeight: 112,
          justifyContent: 'center',
        }}
      >
        {loading ? (
          <ActivityIndicator color={colors.red} />
        ) : suggestion ? (
          <>
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12,
                color: colors.subtle,
              }}
            >
              {t('home.ourSuggestion')}
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontFamily: fonts.displayBold,
                fontSize: 21,
                lineHeight: 25,
                color: colors.ink,
              }}
            >
              {suggestion.title}
            </Text>
            <Text
              style={{
                marginTop: 4,
                fontFamily: fonts.bodyRegular,
                fontSize: 13,
                lineHeight: 18,
                color: colors.muted,
              }}
            >
              {suggestion.meta}
            </Text>
            <Tag
              label={suggestion.regionLabel}
              variant="gold"
              icon={<MapPin size={12} color={colors.goldText} strokeWidth={2.4} />}
              style={{ marginTop: 8 }}
            />
          </>
        ) : error ? (
          <View style={{ gap: 8 }}>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 14,
                lineHeight: 20,
                color: colors.redDeep,
              }}
            >
              {t('common.errorGeneric')}
            </Text>
            {onRetry ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={onRetry}
                style={{ alignSelf: 'flex-start', paddingVertical: 4 }}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodyBold,
                    fontSize: 14,
                    color: colors.redDark,
                  }}
                >
                  {t('common.retry')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 14,
              lineHeight: 20,
              color: colors.muted,
            }}
          >
            {t('home.noSuggestionForMeal')}
          </Text>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.anotherIdea')}
          onPress={onAnotherIdea}
          style={({ pressed }) => ({
            flex: 1,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.gold,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <RefreshCw size={18} color={colors.ink} strokeWidth={2.2} />
          <Text
            style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink }}
            maxFontSizeMultiplier={1.3}
          >
            {t('home.anotherIdea')}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.viewRecipe')}
          disabled={!suggestion}
          onPress={onViewRecipe}
          style={({ pressed }) => ({
            flex: 1,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: !suggestion ? 0.5 : pressed ? 0.8 : 1,
          })}
        >
          <Text
            style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.redDark }}
            maxFontSizeMultiplier={1.3}
          >
            {t('home.viewRecipe')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
