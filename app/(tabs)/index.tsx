import { useRouter } from 'expo-router';
import {
  Bell,
  CakeSlice,
  Coffee,
  CupSoda,
  Moon,
  Sun,
  Utensils,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  IconButton,
  InspirationCard,
  KitandaLogo,
  NoticeCard,
  RecipeCardLarge,
  RecipeTile,
  SearchField,
  Skeleton,
} from '@/components';
import { useRequireAuth, useSession } from '@/features/auth/SessionProvider';
import { useUnreadNotificationCount } from '@/features/notifications/queries';
import { useDailyFeatured, useJuices, useSuggestRecipe } from '@/features/recipes/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import {
  formatDuration,
  getDefaultMealForHour,
  getFirstName,
  getStoragePublicUrl,
} from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { usePrefsStore } from '@/stores/prefsStore';
import { useSearchStore } from '@/stores/searchStore';
import { colors, fonts } from '@/theme/tokens';

const MEAL_GRID = [
  { id: 'pequeno_almoco', Icon: Sun, tone: 'gold' as const },
  { id: 'almoco', Icon: Utensils, tone: 'red' as const },
  { id: 'jantar', Icon: Moon, tone: 'red' as const },
  { id: 'lanche', Icon: Coffee, tone: 'gold' as const },
  { id: 'doces', Icon: CakeSlice, tone: 'red' as const },
  { id: 'sumos', Icon: CupSoda, tone: 'gold' as const },
];

const REGION_IDS = ['norte', 'luanda', 'centro', 'leste', 'sul'] as const;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t, locale, mealLabel, regionName, difficultyLabel, costLabel } = useTranslation();
  const { user, profile, isGuest } = useSession();
  const requireAuth = useRequireAuth();

  const initialMeal = useMemo(() => getDefaultMealForHour(new Date().getHours()), []);
  const [selectedMeal, setSelectedMeal] = useState<string>(initialMeal);
  const [excludeSnapshot, setExcludeSnapshot] = useState<string[]>([]);

  const pushExcludedSuggestion = useSearchStore((s) => s.pushExcludedSuggestion);
  const getExcludedSuggestions = useSearchStore((s) => s.getExcludedSuggestions);

  const notifPromptDismissedAt = usePrefsStore((s) => s.notifPromptDismissedAt);
  const setNotifPromptDismissedAt = usePrefsStore((s) => s.setNotifPromptDismissedAt);

  const [nowMs] = useState(() => Date.now());
  const showNotifReprompt =
    !isGuest &&
    notifPromptDismissedAt !== null &&
    nowMs - notifPromptDismissedAt > SEVEN_DAYS_MS;

  const { data: unreadCount = 0 } = useUnreadNotificationCount(user?.id);
  const dailyFeatured = useDailyFeatured();
  const juices = useJuices();
  const suggestionQuery = useSuggestRecipe(
    selectedMeal,
    profile?.region_id,
    profile?.dietary_tags ?? null,
    excludeSnapshot,
  );

  const handleSelectMeal = (mealId: string) => {
    setSelectedMeal(mealId);
    setExcludeSnapshot(getExcludedSuggestions(mealId));
  };

  const handleAnotherIdea = () => {
    const currentId = suggestionQuery.data?.id;
    if (currentId) {
      pushExcludedSuggestion(selectedMeal, currentId);
      const updated = getExcludedSuggestions(selectedMeal);
      setExcludeSnapshot(updated);
    } else {
      suggestionQuery.refetch();
    }
  };

  const handleBellPress = () => {
    requireAuth({ type: 'notifications' }, () => {
      router.push('/notifications');
    });
  };

  const firstName = getFirstName(profile?.display_name);
  const greeting = firstName
    ? t('home.greetingUser', { name: firstName })
    : t('home.greetingGuest');

  const sugCard = suggestionQuery.data
    ? {
        title: suggestionQuery.data.title ?? '',
        meta: [
          suggestionQuery.data.total_minutes
            ? formatDuration(suggestionQuery.data.total_minutes, locale)
            : null,
          suggestionQuery.data.difficulty
            ? difficultyLabel(suggestionQuery.data.difficulty)
            : null,
          suggestionQuery.data.cost ? costLabel(suggestionQuery.data.cost) : null,
        ]
          .filter(Boolean)
          .join(' · '),
        regionLabel: suggestionQuery.data.is_national
          ? `${t('home.nationalDish')} · ${t('common.wholeCountryShort')}`
          : suggestionQuery.data.origin_label ||
            regionName(suggestionQuery.data.region_id),
      }
    : null;

  const featured = dailyFeatured.data;
  const featuredTag = featured
    ? [
        featured.is_national ? t('home.nationalDish') : null,
        featured.meal_types?.[0] ? mealLabel(featured.meal_types[0]) : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined;

  const featuredMeta = featured
    ? [
        featured.total_minutes ? formatDuration(featured.total_minutes, locale) : null,
        featured.difficulty ? difficultyLabel(featured.difficulty) : null,
        featured.cost ? costLabel(featured.cost) : null,
        featured.region_id ? regionName(featured.region_id) : t('common.wholeCountryShort'),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  const onRefresh = () => {
    dailyFeatured.refetch();
    juices.refetch();
    suggestionQuery.refetch();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={dailyFeatured.isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.red}
          />
        }
      >
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 4,
          }}
        >
          <KitandaLogo />
          <IconButton
            variant="surface"
            accessibilityLabel={t('home.notificationsLabel')}
            badgeDot={!isGuest && unreadCount > 0}
            onPress={handleBellPress}
            icon={<Bell size={20} color={colors.ink} strokeWidth={2} />}
          />
        </View>

        {/* Greeting */}
        <Text
          accessibilityRole="header"
          style={{
            marginHorizontal: 20,
            marginTop: 10,
            marginBottom: 16,
            fontFamily: fonts.displayBold,
            fontSize: 30,
            lineHeight: 34,
            letterSpacing: -0.6,
            color: colors.ink,
          }}
        >
          {greeting}
        </Text>

        {/* Fake search input */}
        <View style={{ paddingHorizontal: 20 }}>
          <SearchField
            placeholder={t('home.searchPlaceholder')}
            onPressFake={() =>
              router.push({ pathname: '/(tabs)/search', params: { autoFocus: '1' } })
            }
          />
        </View>

        {/* 7-day notification re-prompt */}
        {showNotifReprompt ? (
          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <NoticeCard
              tone="gold"
              title={t('home.notifRepromptTitle')}
              body={t('home.notifRepromptBody')}
            >
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                <Button
                  title={t('home.notifRepromptCta')}
                  size="sm"
                  onPress={() => {
                    setNotifPromptDismissedAt(null);
                    router.push('/(onboarding)/notifications');
                  }}
                />
                <Button
                  title={t('home.notifRepromptDismiss')}
                  variant="ghost"
                  size="sm"
                  onPress={() => setNotifPromptDismissedAt(Date.now())}
                />
              </View>
            </NoticeCard>
          </View>
        ) : null}

        {/* Sem inspiração? */}
        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <InspirationCard
            selectedMeal={selectedMeal}
            onSelectMeal={handleSelectMeal}
            suggestion={sugCard}
            loading={suggestionQuery.isLoading || suggestionQuery.isFetching}
            error={suggestionQuery.isError}
            onRetry={() => suggestionQuery.refetch()}
            onAnotherIdea={handleAnotherIdea}
            onViewRecipe={() => {
              if (suggestionQuery.data?.slug) {
                router.push(`/recipe/${suggestionQuery.data.slug}`);
              }
            }}
          />
        </View>

        {/* Para cada momento do dia */}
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
            {t('home.forEveryMoment')}
          </Text>
          <View style={{ gap: 10 }}>
            {[MEAL_GRID.slice(0, 3), MEAL_GRID.slice(3, 6)].map((row, rowIdx) => (
              <View key={rowIdx} style={{ flexDirection: 'row', gap: 10 }}>
                {row.map(({ id, Icon, tone }) => (
                  <Pressable
                    key={id}
                    accessibilityRole="button"
                    accessibilityLabel={mealLabel(id)}
                    onPress={() => router.push(`/category/${id}`)}
                    style={({ pressed }) => ({
                      flex: 1,
                      alignItems: 'center',
                      gap: 8,
                      paddingVertical: 14,
                      paddingHorizontal: 6,
                      borderRadius: 18,
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.line,
                      opacity: pressed ? 0.78 : 1,
                    })}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 22,
                        backgroundColor: tone === 'gold' ? colors.goldTint : colors.redTint,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon
                        size={22}
                        color={tone === 'gold' ? colors.goldIcon : colors.red}
                        strokeWidth={2}
                      />
                    </View>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 13,
                        color: colors.ink,
                        textAlign: 'center',
                      }}
                      numberOfLines={2}
                      maxFontSizeMultiplier={1.3}
                    >
                      {mealLabel(id)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </View>
        </View>

        {/* Receita do dia */}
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
            {t('home.recipeOfTheDay')}
          </Text>
          {dailyFeatured.isLoading ? (
            <Skeleton height={290} radius={22} />
          ) : dailyFeatured.isError ? (
            <NoticeCard tone="red" body={t('common.errorGeneric')}>
              <Button
                title={t('common.retry')}
                variant="secondary"
                size="sm"
                onPress={() => dailyFeatured.refetch()}
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
              />
            </NoticeCard>
          ) : featured ? (
            <RecipeCardLarge
              title={featured.title ?? ''}
              meta={featuredMeta}
              tag={featuredTag}
              imageUrl={getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', featured.cover_path, {
                width: 800,
                quality: 80,
              })}
              onPress={() => router.push(`/recipe/${featured.slug}`)}
            />
          ) : null}
        </View>

        {/* Sumos naturais de Angola */}
        <View style={{ marginTop: 28 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              paddingHorizontal: 20,
              marginBottom: 12,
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
              {t('home.naturalJuices')}
            </Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={10}
              onPress={() => router.push('/category/sumos')}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.red,
                }}
              >
                {t('common.seeAll')}
              </Text>
            </Pressable>
          </View>

          {juices.isError ? (
            <View style={{ paddingHorizontal: 20 }}>
              <NoticeCard tone="red" body={t('common.errorGeneric')}>
                <Button
                  title={t('common.retry')}
                  variant="secondary"
                  size="sm"
                  onPress={() => juices.refetch()}
                  style={{ marginTop: 10, alignSelf: 'flex-start' }}
                />
              </NoticeCard>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {juices.isLoading
                ? Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} width={140} height={190} radius={18} />
                  ))
                : (juices.data ?? []).map((item, i) => (
                    <RecipeTile
                      key={item.id}
                      title={item.title ?? ''}
                      meta={item.summary ?? undefined}
                      tint={i % 2 === 0 ? 'gold' : 'red'}
                      imageUrl={getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', item.cover_path, {
                        width: 360,
                        quality: 75,
                      })}
                      onPress={() => router.push(`/recipe/${item.slug}`)}
                      style={{ width: 140 }}
                    />
                  ))}
            </ScrollView>
          )}
        </View>

        {/* Cozinha de cada região */}
        <View
          style={{
            marginHorizontal: 20,
            marginTop: 28,
            padding: 20,
            borderRadius: 24,
            backgroundColor: colors.goldTint,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 21,
              lineHeight: 25,
              color: colors.ink,
            }}
          >
            {t('home.regionalKitchen')}
          </Text>
          <Text
            style={{
              marginTop: 6,
              marginBottom: 14,
              fontFamily: fonts.bodyRegular,
              fontSize: 14,
              lineHeight: 20,
              color: colors.muted,
            }}
          >
            {t('home.regionalKitchenBody')}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {REGION_IDS.map((rid) => (
              <Pressable
                key={rid}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/(tabs)/regions', params: { r: rid } })}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: colors.surface,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 13,
                    color: colors.ink,
                  }}
                >
                  {regionName(rid)}
                </Text>
              </Pressable>
            ))}
          </View>
          <Button
            title={t('home.exploreRegions')}
            size="sm"
            onPress={() => router.navigate('/(tabs)/regions')}
            style={{ marginTop: 16, alignSelf: 'flex-start' }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
