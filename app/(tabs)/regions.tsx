import { useLocalSearchParams, useRouter } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, NoticeCard, RecipeListSkeleton, RecipeRow, Tag } from '@/components';
import { useRequireAuth, useSession } from '@/features/auth/SessionProvider';
import { useRegionRecipes, useRegionsWithProvinces } from '@/features/regions/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { formatProvincesCount, getStoragePublicUrl } from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { colors, fonts } from '@/theme/tokens';

export default function RegionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ r?: string }>();
  const { t, locale, regionName, regionDescription, dishTypeLabel } = useTranslation();
  const { profile } = useSession();
  const requireAuth = useRequireAuth();

  const initialRegion = params.r || profile?.region_id || 'luanda';
  const [selectedOverride, setSelectedOverride] = useState<string | null>(null);
  const [lastParamR, setLastParamR] = useState<string | undefined>(params.r);
  if (params.r !== lastParamR) {
    setLastParamR(params.r);
    setSelectedOverride(null);
  }
  const selectedId = selectedOverride ?? initialRegion;
  const setSelectedId = setSelectedOverride;

  const regionsQuery = useRegionsWithProvinces();
  const recipesQuery = useRegionRecipes(selectedId);

  const regions = regionsQuery.data ?? [];
  const current = regions.find((r) => r.id === selectedId) ?? regions[0];
  const dishes = recipesQuery.data ?? [];

  const handleShareRecipe = () => {
    requireAuth({ type: 'publish' }, () => router.push('/publish'));
  };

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
            paddingTop: 8,
            paddingBottom: 6,
            fontFamily: fonts.displayBold,
            fontSize: 30,
            letterSpacing: -0.6,
            color: colors.ink,
          }}
        >
          {t('regionsScreen.title')}
        </Text>
        <Text
          style={{
            marginHorizontal: 20,
            marginBottom: 16,
            fontFamily: fonts.bodyRegular,
            fontSize: 15,
            lineHeight: 22,
            color: colors.muted,
          }}
        >
          {t('regionsScreen.subtitle')}
        </Text>

        {/* 5-region grid */}
        <View style={{ gap: 10, paddingHorizontal: 20 }}>
          {Array.from({ length: Math.ceil(regions.length / 2) }).map((_, rowIdx) => {
            const first = regions[rowIdx * 2];
            const second = regions[rowIdx * 2 + 1];
            return (
              <View key={rowIdx} style={{ flexDirection: 'row', gap: 10 }}>
                {[first, second].map((region, colIdx) => {
                  if (!region) {
                    return <View key={`spacer-${colIdx}`} style={{ flex: 1 }} />;
                  }
                  const selected = region.id === (current?.id ?? selectedId);
                  return (
                    <Pressable
                      key={region.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setSelectedId(region.id)}
                      style={{
                        flex: 1,
                        minHeight: 72,
                        paddingVertical: 12,
                        paddingHorizontal: 14,
                        borderRadius: 18,
                        borderWidth: selected ? 2 : 1,
                        borderColor: selected ? colors.red : colors.line,
                        backgroundColor: selected ? colors.red : colors.surface,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodyBold,
                          fontSize: 16,
                          color: selected ? colors.surface : colors.ink,
                        }}
                      >
                        {regionName(region.id, region.name)}
                      </Text>
                      <Text
                        style={{
                          marginTop: 3,
                          fontFamily: fonts.bodyMedium,
                          fontSize: 12,
                          color: selected ? colors.redSoftText : colors.subtle,
                        }}
                      >
                        {formatProvincesCount(region.provinces.length, locale)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            );
          })}
        </View>

        {/* Selected region card */}
        {current ? (
          <View
            style={{
              marginHorizontal: 20,
              marginTop: 20,
              padding: 20,
              borderRadius: 24,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} color={colors.red} strokeWidth={2.2} />
              <Text
                style={{
                  fontFamily: fonts.bodyBold,
                  fontSize: 13,
                  color: colors.red,
                }}
              >
                {t('regionsScreen.regionLabel')}
              </Text>
            </View>
            <Text
              style={{
                marginTop: 4,
                fontFamily: fonts.displayExtraBold,
                fontSize: 28,
                lineHeight: 31,
                color: colors.ink,
              }}
            >
              {regionName(current.id, current.name)}
            </Text>
            <Text
              style={{
                marginTop: 8,
                fontFamily: fonts.bodyRegular,
                fontSize: 15,
                lineHeight: 22,
                color: colors.muted,
              }}
            >
              {regionDescription(current.id, current.description)}
            </Text>
            <Text
              style={{
                marginTop: 16,
                fontFamily: fonts.bodyBold,
                fontSize: 13,
                color: colors.subtle,
              }}
            >
              {t('regionsScreen.provincesLabel')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {current.provinces.map((pv) => (
                <Tag key={pv.id} label={pv.name} variant="gold" />
              ))}
            </View>
          </View>
        ) : null}

        {/* Dishes */}
        <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
          <Text
            accessibilityRole="header"
            style={{
              marginBottom: 12,
              fontFamily: fonts.displayBold,
              fontSize: 21,
              color: colors.ink,
            }}
          >
            {t('regionsScreen.dishesLabel')}
          </Text>

          {recipesQuery.isLoading ? (
            <RecipeListSkeleton count={3} />
          ) : recipesQuery.isError ? (
            <NoticeCard tone="red" body={t('common.errorGeneric')}>
              <Button
                title={t('common.retry')}
                size="sm"
                variant="secondary"
                onPress={() => recipesQuery.refetch()}
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
              />
            </NoticeCard>
          ) : dishes.length === 0 ? (
            <NoticeCard
              tone="gold"
              title={t('regionsScreen.emptyTitle')}
              body={t('regionsScreen.emptyBody')}
            >
              <Button
                title={t('regionsScreen.shareRecipe')}
                size="sm"
                onPress={handleShareRecipe}
                style={{ marginTop: 12, alignSelf: 'flex-start' }}
              />
            </NoticeCard>
          ) : (
            <View style={{ gap: 8 }}>
              {dishes.map((dish) => (
                <RecipeRow
                  key={dish.id}
                  title={dish.title ?? ''}
                  meta={[
                    dish.dish_type ? dishTypeLabel(dish.dish_type) : null,
                    dish.origin_label,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  hideThumbnail={!dish.cover_path}
                  imageUrl={getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', dish.cover_path, {
                    width: 200,
                    quality: 75,
                  })}
                  onPress={() => router.push(`/recipe/${dish.slug}`)}
                />
              ))}
            </View>
          )}

          <Text
            style={{
              marginTop: 20,
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              lineHeight: 18,
              color: colors.subtle,
            }}
          >
            {t('regionsScreen.footnote')}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
