import { useLocalSearchParams, useRouter } from 'expo-router';
import { SlidersHorizontal } from 'lucide-react-native';
import React, { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import {
  Button,
  Chip,
  EmptyState,
  HeaderBar,
  NoticeCard,
  RecipeListSkeleton,
  RecipeTile,
  Sheet,
  SheetOptionRow,
  TabBar,
} from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { useCategoryRecipes } from '@/features/recipes/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { formatDuration, formatRecipesCount, getStoragePublicUrl } from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { colors, fonts } from '@/theme/tokens';

type SortKey = 'popular' | 'quick' | 'recent';

export default function CategoryScreen() {
  const { mealType } = useLocalSearchParams<{ mealType: string }>();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const tileWidth = (screenWidth - 40 - 12) / 2;
  const { t, locale, mealLabel, regionName, difficultyLabel } = useTranslation();
  const { profile, isGuest } = useSession();

  const [under1h, setUnder1h] = useState(false);
  const [easy, setEasy] = useState(false);
  const [economical, setEconomical] = useState(false);
  const [myRegion, setMyRegion] = useState(false);
  const [vegetarian, setVegetarian] = useState(false);
  const [sort, setSort] = useState<SortKey>('popular');
  const [sortSheet, setSortSheet] = useState(false);

  const activeFiltersCount = [under1h, easy, economical, myRegion, vegetarian].filter(
    Boolean,
  ).length;

  const query = useCategoryRecipes({
    mealType: mealType ?? 'almoco',
    maxMinutes: under1h ? 60 : null,
    difficulty: easy ? 'facil' : null,
    cost: economical ? 'economico' : null,
    regionId: myRegion && profile?.region_id ? profile.region_id : null,
    dietary: vegetarian ? ['vegetariano'] : null,
    sort,
  });

  const items = query.data?.pages.flat() ?? [];
  const mealTitle = mealLabel(mealType ?? 'almoco');

  const sortLabel =
    sort === 'quick'
      ? t('category.sortQuick')
      : sort === 'recent'
        ? t('category.sortRecent')
        : t('category.sortPopular');

  const summary =
    activeFiltersCount === 0
      ? t('category.allRecipesOfMeal', { meal: mealTitle.toLowerCase() })
      : activeFiltersCount === 1
        ? t('category.oneFilterActive')
        : t('category.manyFiltersActive', { count: activeFiltersCount });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={mealTitle}
        subtitle={formatRecipesCount(items.length, locale)}
        onBack={() => router.back()}
        backLabel={t('common.back')}
      />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 20 }}
        contentContainerStyle={{ gap: 16, paddingBottom: 130 }}
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            query.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 14 }}
            >
              <Chip
                label={t('search.filters')}
                variant="selected-soft"
                icon={<SlidersHorizontal size={16} color={colors.redDark} strokeWidth={2} />}
                onPress={() => setSortSheet(true)}
              />
              <Chip
                label={t('category.quickUnder1h')}
                selected={under1h}
                showCheck
                onPress={() => setUnder1h((v) => !v)}
              />
              <Chip
                label={t('category.quickEasy')}
                selected={easy}
                showCheck
                onPress={() => setEasy((v) => !v)}
              />
              <Chip
                label={t('category.quickEconomical')}
                selected={economical}
                showCheck
                onPress={() => setEconomical((v) => !v)}
              />
              {!isGuest && profile?.region_id ? (
                <Chip
                  label={t('category.quickMyRegion')}
                  selected={myRegion}
                  showCheck
                  onPress={() => setMyRegion((v) => !v)}
                />
              ) : null}
              <Chip
                label={t('category.quickVegetarian')}
                selected={vegetarian}
                showCheck
                onPress={() => setVegetarian((v) => !v)}
              />
            </ScrollView>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 20,
                paddingTop: 12,
              }}
            >
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 13, color: colors.muted }}>
                {summary}
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setSortSheet(true)}
                style={{ minHeight: 44, justifyContent: 'center' }}
              >
                <Text
                  style={{ fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.ink }}
                >
                  {sortLabel} ▾
                </Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item, index }) => {
          const meta = [
            item.total_minutes ? formatDuration(item.total_minutes, locale) : null,
            difficultyLabel(item.difficulty),
            item.origin_label || regionName(item.region_id),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <RecipeTile
              title={item.title}
              meta={meta}
              tint={index % 2 === 0 ? 'red' : 'gold'}
              imageUrl={getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', item.cover_path, {
                width: 400,
                quality: 75,
              })}
              onPress={() => router.push(`/recipe/${item.slug}`)}
              style={{ width: tileWidth }}
            />
          );
        }}
        ListEmptyComponent={
          query.isLoading ? (
            <View style={{ paddingHorizontal: 20 }}>
              <RecipeListSkeleton count={4} />
            </View>
          ) : query.isError ? (
            <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
              <NoticeCard tone="red" body={t('common.errorGeneric')}>
                <Button
                  title={t('common.retry')}
                  size="sm"
                  variant="secondary"
                  onPress={() => query.refetch()}
                  style={{ marginTop: 10, alignSelf: 'flex-start' }}
                />
              </NoticeCard>
            </View>
          ) : (
            <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
              <EmptyState
                icon={<SlidersHorizontal size={28} color={colors.red} strokeWidth={1.8} />}
                title={t('category.emptyTitle')}
                body={t('category.emptyBody')}
                actionTitle={t('search.clearFilters')}
                onAction={() => {
                  setUnder1h(false);
                  setEasy(false);
                  setEconomical(false);
                  setMyRegion(false);
                  setVegetarian(false);
                }}
              />
            </View>
          )
        }
        ListFooterComponent={
          query.hasNextPage ? (
            <Button
              title={t('category.seeMore')}
              variant="secondary"
              size="sm"
              loading={query.isFetchingNextPage}
              onPress={() => query.fetchNextPage()}
              style={{ alignSelf: 'center', marginTop: 12 }}
            />
          ) : undefined
        }
      />

      <TabBar
        activeTab="search"
        onSelect={(tab) => {
          if (tab === 'index') router.navigate('/(tabs)');
          else if (tab === 'search') router.navigate('/(tabs)/search');
          else if (tab === 'regions') router.navigate('/(tabs)/regions');
          else if (tab === 'notebook') router.navigate('/(tabs)/notebook');
          else router.navigate('/(tabs)/settings');
        }}
      />

      <Sheet
        visible={sortSheet}
        onClose={() => setSortSheet(false)}
        title={t('category.sortTitle')}
      >
        <View style={{ gap: 8 }}>
          {(
            [
              ['popular', t('category.sortPopular')],
              ['quick', t('category.sortQuick')],
              ['recent', t('category.sortRecent')],
            ] as [SortKey, string][]
          ).map(([key, label]) => (
            <SheetOptionRow
              key={key}
              title={label}
              selected={sort === key}
              onPress={() => {
                setSort(key);
                setSortSheet(false);
              }}
            />
          ))}
        </View>
      </Sheet>
    </View>
  );
}
