import { useLocalSearchParams, useRouter } from 'expo-router';
import { SlidersHorizontal } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  type TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Chip,
  EmptyState,
  NoticeCard,
  RecipeListSkeleton,
  RecipeRow,
  SearchField,
  Sheet,
} from '@/components';
import { useRequireAuth, useSession } from '@/features/auth/SessionProvider';
import { usePantryIngredients, useSearchRecipes } from '@/features/search/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { formatDuration, getStoragePublicUrl } from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { useSearchStore, type CostFilter, type DifficultyFilter } from '@/stores/searchStore';
import { colors, fonts } from '@/theme/tokens';

const REGION_CHIPS = [null, 'norte', 'luanda', 'centro', 'leste', 'sul'] as const;
const MEAL_CARDS = [
  { id: 'pequeno_almoco', tone: 'gold' as const },
  { id: 'almoco', tone: 'red' as const },
  { id: 'jantar', tone: 'red' as const },
  { id: 'lanche', tone: 'gold' as const },
  { id: 'doces', tone: 'gold' as const },
  { id: 'sumos', tone: 'red' as const },
];

type FilterSheetType = null | 'all' | 'meal' | 'time' | 'difficulty' | 'cost';

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ autoFocus?: string }>();
  const {
    t,
    locale,
    mealLabel,
    mealHint,
    regionName,
    difficultyLabel,
    costLabel,
    dishTypeLabel,
  } = useTranslation();
  const { profile } = useSession();
  const requireAuth = useRequireAuth();

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [sheet, setSheet] = useState<FilterSheetType>(null);

  const {
    query,
    regionId,
    mealType,
    maxMinutes,
    difficulty,
    cost,
    pantryIngredientIds,
    pantrySearchActive,
    ignoreDietary,
    setQuery,
    setRegionId,
    setMealType,
    setMaxMinutes,
    setDifficulty,
    setCost,
    togglePantryIngredient,
    setPantrySearchActive,
    setIgnoreDietary,
    clearFilters,
  } = useSearchStore();

  const [debouncedQuery, setDebouncedQuery] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (params.autoFocus === '1') {
      const id = setTimeout(() => inputRef.current?.focus(), 200);
      return () => clearTimeout(id);
    }
  }, [params.autoFocus]);

  const userDietary = useMemo(() => profile?.dietary_tags ?? [], [profile?.dietary_tags]);
  const activeDietary = useMemo(
    () => (!ignoreDietary && userDietary.length > 0 ? userDietary : null),
    [ignoreDietary, userDietary],
  );

  const hasTextOrPantry =
    debouncedQuery.trim().length > 0 || (pantrySearchActive && pantryIngredientIds.length > 0);
  const hasFilters = Boolean(mealType || maxMinutes || difficulty || cost);

  const searchQuery = useSearchRecipes({
    query: debouncedQuery || null,
    regionId,
    mealType,
    maxMinutes,
    difficulty,
    cost,
    ingredientIds: pantrySearchActive ? pantryIngredientIds : undefined,
    dietary: activeDietary,
    sort: hasTextOrPantry ? 'relevance' : 'popular',
    limit: 30,
  });

  const pantryQuery = usePantryIngredients();

  const results = searchQuery.data ?? [];
  const pantryCount = pantryIngredientIds.length;
  const pantryButtonLabel =
    pantryCount === 0
      ? t('search.pantryPickAtLeastOne')
      : pantryCount === 1
        ? t('search.pantryViewOne')
        : t('search.pantryViewMany', { count: pantryCount });

  const regionSummary = !regionId
    ? t('search.suggestionsWholeCountry')
    : results.length === 0
      ? t('search.noRecipesInRegion', { region: regionName(regionId) })
      : results.length === 1
        ? t('search.dishInRegionSingular', { region: regionName(regionId) })
        : t('search.dishesInRegion', { count: results.length, region: regionName(regionId) });

  const handleSharePress = () => {
    requireAuth({ type: 'publish' }, () => router.push('/publish'));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120 }}
      >
        <Text
          accessibilityRole="header"
          style={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: 14,
            fontFamily: fonts.displayBold,
            fontSize: 30,
            letterSpacing: -0.6,
            color: colors.ink,
          }}
        >
          {t('search.title')}
        </Text>

        {/* Active Search Field */}
        <View style={{ paddingHorizontal: 20 }}>
          <SearchField
            active
            inputRef={inputRef}
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              if (pantrySearchActive) setPantrySearchActive(false);
            }}
            placeholder={t('search.placeholder')}
          />
        </View>

        {/* Dietary filter notice */}
        {userDietary.length > 0 ? (
          <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
            <NoticeCard
              tone="gold"
              body={
                ignoreDietary ? undefined : t('search.dietaryFilteredNotice')
              }
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: ignoreDietary ? 0 : 6,
                }}
              >
                {ignoreDietary ? (
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 13,
                      color: colors.goldText,
                    }}
                  >
                    {t('search.dietaryFilteredNotice')} ({t('settings.offlineOff')})
                  </Text>
                ) : (
                  <View />
                )}
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setIgnoreDietary(!ignoreDietary)}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodyBold,
                      fontSize: 13,
                      color: colors.redDark,
                    }}
                  >
                    {ignoreDietary ? t('search.enableDietary') : t('search.disableDietary')}
                  </Text>
                </Pressable>
              </View>
            </NoticeCard>
          </View>
        ) : null}

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 14 }}
        >
          <Chip
            label={t('search.filters')}
            variant="selected-soft"
            icon={<SlidersHorizontal size={16} color={colors.redDark} strokeWidth={2} />}
            onPress={() => setSheet('all')}
          />
          <Chip
            label={mealType ? mealLabel(mealType, true) : `${t('search.meal')} ▾`}
            variant={mealType ? 'selected' : 'default'}
            showCheck={Boolean(mealType)}
            onPress={() => setSheet('meal')}
          />
          <Chip
            label={maxMinutes ? `≤ ${formatDuration(maxMinutes, locale)}` : `${t('search.time')} ▾`}
            variant={maxMinutes ? 'selected' : 'default'}
            showCheck={Boolean(maxMinutes)}
            onPress={() => setSheet('time')}
          />
          <Chip
            label={difficulty ? difficultyLabel(difficulty) : `${t('search.difficulty')} ▾`}
            variant={difficulty ? 'selected' : 'default'}
            showCheck={Boolean(difficulty)}
            onPress={() => setSheet('difficulty')}
          />
          <Chip
            label={cost ? costLabel(cost) : `${t('search.cost')} ▾`}
            variant={cost ? 'selected' : 'default'}
            showCheck={Boolean(cost)}
            onPress={() => setSheet('cost')}
          />
        </ScrollView>

        {/* Active Search / Pantry Results Mode */}
        {hasTextOrPantry || hasFilters ? (
          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.subtle }}>
                {pantrySearchActive
                  ? t('search.pantryResultsTitle')
                  : results.length === 1
                    ? t('search.resultSingular')
                    : t('search.resultsCount', { count: results.length })}
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  setQuery('');
                  clearFilters();
                }}
              >
                <Text
                  style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.red }}
                >
                  {t('search.clearFilters')}
                </Text>
              </Pressable>
            </View>

            {searchQuery.isLoading ? (
              <RecipeListSkeleton count={4} />
            ) : searchQuery.isError ? (
              <NoticeCard tone="red" body={t('common.errorGeneric')}>
                <Button
                  title={t('common.retry')}
                  size="sm"
                  variant="secondary"
                  onPress={() => searchQuery.refetch()}
                  style={{ marginTop: 10, alignSelf: 'flex-start' }}
                />
              </NoticeCard>
            ) : results.length === 0 ? (
              <EmptyState
                title={t('search.noResultsTitle')}
                body={t('search.noResultsBody')}
                icon={<SlidersHorizontal size={28} color={colors.red} strokeWidth={1.8} />}
                actionTitle={t('search.clearFilters')}
                onAction={() => {
                  setQuery('');
                  clearFilters();
                }}
              />
            ) : (
              <View style={{ gap: 8 }}>
                {results.map((item) => {
                  const metaParts = [
                    dishTypeLabel(item.dish_type),
                    item.origin_label || regionName(item.region_id),
                    item.total_minutes ? formatDuration(item.total_minutes, locale) : null,
                    pantrySearchActive && item.matched_ingredients > 0
                      ? t('search.matchedIngredients', { count: item.matched_ingredients })
                      : null,
                  ].filter(Boolean);
                  return (
                    <RecipeRow
                      key={item.id}
                      title={item.title}
                      meta={metaParts.join(' · ')}
                      imageUrl={getStoragePublicUrl(
                        SUPABASE_URL,
                        'recipe-photos',
                        item.cover_path,
                        { width: 200, quality: 75 },
                      )}
                      onPress={() => router.push(`/recipe/${item.slug}`)}
                    />
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          <>
            {/* Por região */}
            <View style={{ marginTop: 24 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 12,
                  paddingHorizontal: 20,
                }}
              >
                <Text
                  accessibilityRole="header"
                  style={{
                    flex: 1,
                    fontFamily: fonts.displayBold,
                    fontSize: 21,
                    color: colors.ink,
                  }}
                >
                  {t('search.byRegion')}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => router.navigate('/(tabs)/regions')}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 14,
                      color: colors.red,
                    }}
                  >
                    {t('search.seeRegionsMap')}
                  </Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 12 }}
              >
                {REGION_CHIPS.map((rid) => {
                  const selected = regionId === rid;
                  return (
                    <Chip
                      key={rid ?? 'all'}
                      label={rid ? regionName(rid) : t('common.all')}
                      selected={selected}
                      onPress={() => setRegionId(rid)}
                    />
                  );
                })}
              </ScrollView>

              <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 13,
                    color: colors.subtle,
                    marginBottom: 8,
                  }}
                >
                  {regionSummary}
                </Text>
                {searchQuery.isLoading ? (
                  <RecipeListSkeleton count={3} />
                ) : searchQuery.isError ? (
                  <NoticeCard tone="red" body={t('common.errorGeneric')}>
                    <Button
                      title={t('common.retry')}
                      size="sm"
                      variant="secondary"
                      onPress={() => searchQuery.refetch()}
                      style={{ marginTop: 10, alignSelf: 'flex-start' }}
                    />
                  </NoticeCard>
                ) : results.length === 0 ? (
                  <NoticeCard
                    tone="gold"
                    title={t('search.helpCompleteRegionTitle')}
                    body={t('search.helpCompleteRegionBody')}
                  >
                    <Button
                      title={t('search.shareRecipe')}
                      size="sm"
                      onPress={handleSharePress}
                      style={{ marginTop: 12, alignSelf: 'flex-start' }}
                    />
                  </NoticeCard>
                ) : (
                  <View style={{ gap: 8 }}>
                    {results.slice(0, 6).map((item) => (
                      <RecipeRow
                        key={item.id}
                        title={item.title}
                        meta={[
                          dishTypeLabel(item.dish_type),
                          item.origin_label || regionName(item.region_id),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                        imageUrl={getStoragePublicUrl(
                          SUPABASE_URL,
                          'recipe-photos',
                          item.cover_path,
                          { width: 200, quality: 75 },
                        )}
                        onPress={() => router.push(`/recipe/${item.slug}`)}
                      />
                    ))}
                  </View>
                )}
              </View>
            </View>

            {/* Por refeição */}
            <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
              <Text
                accessibilityRole="header"
                style={{
                  marginBottom: 12,
                  fontFamily: fonts.displayBold,
                  fontSize: 21,
                  color: colors.ink,
                }}
              >
                {t('search.byMeal')}
              </Text>
              <View style={{ gap: 10 }}>
                {[0, 2, 4].map((startIdx) => (
                  <View key={startIdx} style={{ flexDirection: 'row', gap: 10 }}>
                    {MEAL_CARDS.slice(startIdx, startIdx + 2).map(({ id, tone }) => (
                      <Pressable
                        key={id}
                        accessibilityRole="button"
                        onPress={() => router.push(`/category/${id}`)}
                        style={({ pressed }) => ({
                          flex: 1,
                          padding: 14,
                          borderRadius: 18,
                          backgroundColor: tone === 'gold' ? colors.goldTint : colors.redTint,
                          opacity: pressed ? 0.78 : 1,
                        })}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.bodyBold,
                            fontSize: 15,
                            color: colors.ink,
                          }}
                        >
                          {mealLabel(id)}
                        </Text>
                        <Text
                          style={{
                            marginTop: 4,
                            fontFamily: fonts.bodyRegular,
                            fontSize: 12,
                            lineHeight: 17,
                            color: tone === 'gold' ? colors.goldText : colors.redMutedText,
                          }}
                        >
                          {mealHint(id)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ))}
              </View>
            </View>

            {/* Cozinhar com o que tenho */}
            <View
              style={{
                marginHorizontal: 20,
                marginTop: 28,
                padding: 18,
                borderRadius: 22,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <Text
                accessibilityRole="header"
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 21,
                  color: colors.ink,
                }}
              >
                {t('search.cookWithWhatIHave')}
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  marginBottom: 14,
                  fontFamily: fonts.bodyRegular,
                  fontSize: 14,
                  color: colors.subtle,
                }}
              >
                {t('search.pantrySubtitle')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {(pantryQuery.data ?? []).map((ing) => {
                  const selected = pantryIngredientIds.includes(ing.id);
                  return (
                    <Chip
                      key={ing.id}
                      label={ing.name}
                      variant={selected ? 'selected-soft' : 'default'}
                      showCheck
                      onPress={() => togglePantryIngredient(ing.id)}
                    />
                  );
                })}
              </View>
              <Button
                title={pantryButtonLabel}
                disabled={pantryCount === 0}
                fullWidth
                size="sm"
                onPress={() => setPantrySearchActive(true)}
                style={{ marginTop: 16 }}
              />
            </View>
          </>
        )}
      </ScrollView>

      {/* Filter Sheets */}
      <Sheet
        visible={sheet !== null}
        onClose={() => setSheet(null)}
        title={
          sheet === 'meal'
            ? t('search.meal')
            : sheet === 'time'
              ? t('search.time')
              : sheet === 'difficulty'
                ? t('search.difficulty')
                : sheet === 'cost'
                  ? t('search.cost')
                  : t('search.activeFiltersTitle')
        }
      >
        <View style={{ gap: 18 }}>
          {sheet === 'all' || sheet === 'meal' ? (
            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.subtle,
                  marginBottom: 8,
                }}
              >
                {t('search.meal')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip
                  label={t('search.any')}
                  selected={!mealType}
                  onPress={() => setMealType(null)}
                />
                {MEAL_CARDS.map(({ id }) => (
                  <Chip
                    key={id}
                    label={mealLabel(id)}
                    selected={mealType === id}
                    onPress={() => setMealType(mealType === id ? null : id)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {sheet === 'all' || sheet === 'time' ? (
            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.subtle,
                  marginBottom: 8,
                }}
              >
                {t('search.time')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip
                  label={t('search.any')}
                  selected={!maxMinutes}
                  onPress={() => setMaxMinutes(null)}
                />
                {[
                  { v: 30, label: t('search.upTo30') },
                  { v: 60, label: t('search.upTo60') },
                  { v: 120, label: t('search.upTo120') },
                ].map((opt) => (
                  <Chip
                    key={opt.v}
                    label={opt.label}
                    selected={maxMinutes === opt.v}
                    onPress={() => setMaxMinutes(maxMinutes === opt.v ? null : opt.v)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {sheet === 'all' || sheet === 'difficulty' ? (
            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.subtle,
                  marginBottom: 8,
                }}
              >
                {t('search.difficulty')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip
                  label={t('search.any')}
                  selected={!difficulty}
                  onPress={() => setDifficulty(null)}
                />
                {(['facil', 'media', 'dificil'] as DifficultyFilter[]).map((d) =>
                  d ? (
                    <Chip
                      key={d}
                      label={difficultyLabel(d)}
                      selected={difficulty === d}
                      onPress={() => setDifficulty(difficulty === d ? null : d)}
                    />
                  ) : null,
                )}
              </View>
            </View>
          ) : null}

          {sheet === 'all' || sheet === 'cost' ? (
            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.subtle,
                  marginBottom: 8,
                }}
              >
                {t('search.cost')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip
                  label={t('search.any')}
                  selected={!cost}
                  onPress={() => setCost(null)}
                />
                {(['economico', 'medio', 'caro'] as CostFilter[]).map((c) =>
                  c ? (
                    <Chip
                      key={c}
                      label={costLabel(c)}
                      selected={cost === c}
                      onPress={() => setCost(cost === c ? null : c)}
                    />
                  ) : null,
                )}
              </View>
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
            <Button
              title={t('common.clear')}
              variant="secondary"
              onPress={() => {
                clearFilters();
                setSheet(null);
              }}
              style={{ flex: 1 }}
            />
            <Button
              title={t('common.apply')}
              onPress={() => setSheet(null)}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </Sheet>
    </View>
  );
}
