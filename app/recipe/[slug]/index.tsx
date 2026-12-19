import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Play,
  ShoppingCart,
} from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActionRow,
  Button,
  Gallery,
  IconButton,
  InfoTile,
  NoticeCard,
  PotIcon,
  RatingStars,
  RecipeTile,
  Skeleton,
  StickyActionBar,
  Tag,
} from '@/components';
import { useRequireAuth, useSession } from '@/features/auth/SessionProvider';
import { useSavedIds, useToggleSaveRecipe } from '@/features/notebook/queries';
import {
  useMyRecipeRating,
  useRateRecipe,
  useRecipe,
  useUploadCookPhoto,
} from '@/features/recipes/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import {
  formatDecimal,
  formatDuration,
  getStoragePublicUrl,
  getStorySummary,
} from '@/lib/format';
import { APP_DOMAIN, SUPABASE_URL } from '@/lib/supabase';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

export default function RecipeDetailScreen() {
  const { slug, scrollToRating } = useLocalSearchParams<{
    slug: string;
    scrollToRating?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const ratingYRef = useRef(0);
  const {
    t,
    locale,
    mealLabel,
    difficultyLabel,
    costLabel,
    dishTypeLabel,
    regionName,
  } = useTranslation();
  const { user } = useSession();
  const requireAuth = useRequireAuth();
  const showToast = useToastStore((s) => s.showToast);

  const recipeQuery = useRecipe(slug);
  const recipe = recipeQuery.data;

  const savedIdsQuery = useSavedIds(user?.id);
  const toggleSave = useToggleSaveRecipe();
  const myRatingQuery = useMyRecipeRating(recipe?.id, user?.id);
  const rateMutation = useRateRecipe();
  const uploadCookPhoto = useUploadCookPhoto();

  const isSaved = Boolean(
    recipe && (savedIdsQuery.data ?? []).some((s) => s.recipe_id === recipe.id),
  );

  useEffect(() => {
    if (scrollToRating === '1' && recipe) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollTo({ y: Math.max(0, ratingYRef.current - 40), animated: true });
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [recipe, scrollToRating]);

  if (recipeQuery.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, gap: 16 }}>
        <View>
          <Skeleton height={340} radius={0} />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}>
            <IconButton
              variant="onPhoto"
              accessibilityLabel={t('common.back')}
              onPress={() => router.back()}
              icon={<ChevronLeft size={20} color={colors.ink} strokeWidth={2.2} />}
            />
          </View>
        </View>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <Skeleton height={36} width="75%" />
          <Skeleton height={20} width="100%" />
          <Skeleton height={72} radius={16} />
          <Skeleton height={72} radius={16} />
        </View>
      </View>
    );
  }

  if (recipeQuery.isError || !recipe) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          justifyContent: 'center',
          paddingHorizontal: 24,
        }}
      >
        <NoticeCard tone="red" body={t('common.errorGeneric')}>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <Button title={t('common.retry')} size="sm" onPress={() => recipeQuery.refetch()} />
            <Button
              title={t('common.back')}
              variant="secondary"
              size="sm"
              onPress={() => router.back()}
            />
          </View>
        </NoticeCard>
      </View>
    );
  }

  const galleryPhotos = (recipe.recipe_photos ?? [])
    .filter((p) => p.kind === 'gallery')
    .sort((a, b) => a.position - b.position)
    .map((p) => ({
      id: p.id,
      url:
        getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', p.storage_path, {
          width: 1000,
          quality: 82,
        }) ?? '',
      caption: p.caption,
    }))
    .filter((p) => Boolean(p.url));

  const ingredientsCount = recipe.recipe_ingredients?.length ?? 0;
  const stepsCount = recipe.recipe_steps?.length ?? 0;
  const hasSteps = stepsCount > 0;
  const storySummary = getStorySummary(recipe.story, 200);
  const stats = recipe.recipe_stats;
  const ratingCount = stats?.rating_count ?? 0;
  const ratingAvg = stats?.rating_avg;
  const myStars = myRatingQuery.data ?? 0;

  const totalDuration = recipe.total_minutes
    ? formatDuration(recipe.total_minutes, locale)
    : '—';

  const ratingMessage = myStars
    ? myStars === 1
      ? t('recipe.ratingThankYouOne')
      : t('recipe.ratingThankYou', { stars: myStars })
    : ratingCount >= 3 && ratingAvg !== null && ratingAvg !== undefined
      ? t('recipe.ratingAvgAndCount', {
          avg: formatDecimal(Number(ratingAvg), locale, 1),
          count: ratingCount,
        })
      : ratingCount > 0
        ? t('recipe.ratingsCountFew', { count: ratingCount })
        : t('recipe.noRatingsYet');

  const handleShare = async () => {
    const url = `https://${APP_DOMAIN}/r/${recipe.slug}`;
    try {
      await Share.share({
        message: t('recipe.shareText', { title: recipe.title, url }),
      });
    } catch {
      // cancelled
    }
  };

  const handleSaveToggle = () => {
    requireAuth({ type: 'save', recipeId: recipe.id, slug: recipe.slug }, () => {
      if (!user) return;
      toggleSave.mutate({ userId: user.id, recipeId: recipe.id, currentlySaved: isSaved });
    });
  };

  const handleRate = (stars: number) => {
    requireAuth({ type: 'rate', recipeId: recipe.id, stars, slug: recipe.slug }, () => {
      if (!user) return;
      rateMutation.mutate({ userId: user.id, recipeId: recipe.id, slug: recipe.slug, stars });
    });
  };

  const handleShowPhoto = () => {
    requireAuth({ type: 'cook_photo', recipeId: recipe.id, slug: recipe.slug }, async () => {
      if (!user) return;
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      try {
        await uploadCookPhoto.mutateAsync({
          userId: user.id,
          recipeId: recipe.id,
          uri: result.assets[0].uri,
        });
        showToast({ message: t('recipe.photoSent'), variant: 'info' });
      } catch {
        showToast({ message: t('common.errorGeneric'), variant: 'error' });
      }
    });
  };

  const pairings = (recipe.recipe_pairings ?? [])
    .sort((a, b) => a.position - b.position)
    .map((p) => p.paired)
    .filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
      >
        <Gallery
          photos={galleryPhotos}
          title={recipe.title}
          onBack={() => router.back()}
          onShare={handleShare}
        />

        <View
          style={{
            marginTop: -24,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: colors.bg,
            paddingTop: 22,
            paddingHorizontal: 20,
          }}
        >
          {/* Tags */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {recipe.is_national ? (
              <Tag label={t('home.nationalDish')} variant="gold" />
            ) : null}
            {(recipe.recipe_meal_types ?? []).map((mt) => (
              <Tag
                key={mt.meal_type_id}
                label={mealLabel(mt.meal_type_id, true)}
                variant="red"
              />
            ))}
            <Tag label={dishTypeLabel(recipe.dish_type)} variant="red" />
          </View>

          <Text
            accessibilityRole="header"
            style={{
              marginTop: 10,
              marginBottom: 8,
              fontFamily: fonts.displayExtraBold,
              fontSize: 32,
              lineHeight: 35,
              letterSpacing: -0.8,
              color: colors.ink,
            }}
          >
            {recipe.title}
          </Text>

          {recipe.summary ? (
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 15,
                lineHeight: 22,
                color: colors.muted,
              }}
            >
              {recipe.summary}
            </Text>
          ) : null}

          {/* Region Card */}
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: '/(tabs)/regions',
                params: recipe.region_id ? { r: recipe.region_id } : undefined,
              })
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              marginTop: 16,
              padding: 12,
              paddingHorizontal: 14,
              borderRadius: 16,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.goldTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MapPin size={20} color={colors.goldIcon} strokeWidth={2} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.subtle }}>
                {t('recipe.regionLabel')}
              </Text>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink }}>
                {recipe.origin_label ||
                  (recipe.region_id
                    ? regionName(recipe.region_id)
                    : t('common.wholeCountry'))}
              </Text>
            </View>
            <ChevronRight size={20} color={colors.red} strokeWidth={2} />
          </Pressable>

          {/* 3 Info Tiles */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <InfoTile label={t('recipe.timeLabel')} value={totalDuration} />
            <InfoTile
              label={t('recipe.difficultyLabel')}
              value={difficultyLabel(recipe.difficulty)}
            />
            <InfoTile label={t('recipe.costLabel')} value={costLabel(recipe.cost)} />
          </View>

          {/* Story summary card */}
          {storySummary ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/recipe/${recipe.slug}/story`)}
              style={{
                marginTop: 22,
                paddingVertical: 16,
                paddingHorizontal: 18,
                borderRadius: 18,
                backgroundColor: colors.goldTint,
              }}
            >
              <Text
                style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: colors.goldText }}
              >
                {t('recipe.storyCardTitle')}
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  marginBottom: 10,
                  fontFamily: fonts.bodyRegular,
                  fontSize: 15,
                  lineHeight: 22,
                  color: colors.goldDeepText,
                }}
              >
                {storySummary}
              </Text>
              <Text
                style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: colors.redDark }}
              >
                {t('recipe.readFullStory')}
              </Text>
            </Pressable>
          ) : null}

          {/* Action Rows or Team preparing notice */}
          <View style={{ marginTop: 22, gap: 10 }}>
            {hasSteps ? (
              <>
                <ActionRow
                  icon={<ShoppingCart size={24} color={colors.red} strokeWidth={2} />}
                  title={t('recipe.viewIngredients')}
                  subtitle={t('recipe.viewIngredientsSub', { count: ingredientsCount })}
                  onPress={() => router.push(`/recipe/${recipe.slug}/ingredients`)}
                />
                <ActionRow
                  icon={<PotIcon size={24} color={colors.red} strokeWidth={2} />}
                  title={t('recipe.cookMode')}
                  subtitle={
                    recipe.total_minutes
                      ? t('recipe.cookModeSub', { count: stepsCount, time: totalDuration })
                      : t('recipe.cookModeSubNoTime', { count: stepsCount })
                  }
                  onPress={() => router.push(`/recipe/${recipe.slug}/cook`)}
                />
              </>
            ) : (
              <NoticeCard tone="gold" body={t('recipe.teamPreparing')} />
            )}

            {recipe.story ? (
              <ActionRow
                tone="gold"
                icon={<BookOpen size={24} color={colors.goldIcon} strokeWidth={2} />}
                title={t('recipe.dishStory')}
                subtitle={t('recipe.dishStorySub')}
                onPress={() => router.push(`/recipe/${recipe.slug}/story`)}
              />
            ) : null}
          </View>

          {/* Pairings */}
          {pairings.length > 0 ? (
            <View style={{ marginTop: 28 }}>
              <Text
                accessibilityRole="header"
                style={{
                  marginBottom: 12,
                  fontFamily: fonts.displayBold,
                  fontSize: 22,
                  color: colors.ink,
                }}
              >
                {t('recipe.pairingsTitle')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {pairings.slice(0, 2).map((paired, i) => (
                  <RecipeTile
                    key={paired.slug}
                    framed
                    height={100}
                    tint={i % 2 === 0 ? 'gold' : 'red'}
                    title={paired.title}
                    meta={[
                      paired.total_minutes
                        ? formatDuration(paired.total_minutes, locale)
                        : null,
                      difficultyLabel(paired.difficulty),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    onPress={() => router.push(`/recipe/${paired.slug}`)}
                    style={{ flex: 1 }}
                  />
                ))}
                {pairings.length === 1 ? <View style={{ flex: 1 }} /> : null}
              </View>
            </View>
          ) : null}

          {/* Rating section */}
          <View
            onLayout={(e) => {
              ratingYRef.current = e.nativeEvent.layout.y;
            }}
            style={{
              marginTop: 28,
              padding: 18,
              borderRadius: 20,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Text
              accessibilityRole="header"
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 22,
                color: colors.ink,
              }}
            >
              {t('recipe.ratedSectionTitle')}
            </Text>
            <Text
              style={{
                marginTop: 4,
                marginBottom: 8,
                fontFamily: fonts.bodyRegular,
                fontSize: 14,
                color: colors.subtle,
              }}
            >
              {ratingMessage}
            </Text>
            <RatingStars value={myStars} onChange={handleRate} />
            <Button
              title={t('recipe.showMyPhoto')}
              variant="secondary"
              size="sm"
              fullWidth
              loading={uploadCookPhoto.isPending}
              icon={<Camera size={18} color={colors.red} strokeWidth={2} />}
              onPress={handleShowPhoto}
              style={{ marginTop: 10 }}
            />
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <StickyActionBar>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isSaved ? t('recipe.savedLabel') : t('recipe.saveLabel')}
          accessibilityState={{ selected: isSaved }}
          onPress={handleSaveToggle}
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            borderWidth: 1.5,
            borderColor: colors.line,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Heart
            size={22}
            color={colors.red}
            fill={isSaved ? colors.red : 'none'}
            strokeWidth={2}
          />
        </Pressable>
        <Button
          title={t('recipe.startCooking')}
          disabled={!hasSteps}
          icon={<Play size={18} color={colors.surface} fill={colors.surface} />}
          onPress={() => router.push(`/recipe/${recipe.slug}/cook`)}
          style={{ flex: 1 }}
        />
      </StickyActionBar>
    </View>
  );
}
