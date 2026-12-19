import * as Haptics from 'expo-haptics';
import { Star } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from '@/i18n/I18nProvider';
import { colors } from '@/theme/tokens';

export function RatingStars({
  value,
  onChange,
}: {
  value: number;
  onChange: (stars: number) => void;
}) {
  const { t } = useTranslation();

  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        const label =
          star === 1
            ? t('recipe.rateStarLabelOne')
            : t('recipe.rateStarLabel', { stars: star });
        return (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected: filled }}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onChange(star);
            }}
            style={{
              width: 44,
              height: 44,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Star
              size={30}
              color={colors.star}
              fill={filled ? colors.star : 'none'}
              strokeWidth={1.8}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
