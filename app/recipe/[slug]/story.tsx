import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import {
  Button,
  HeaderBar,
  MarkdownBody,
  PotIcon,
  Sheet,
  Skeleton,
  Tag,
  TextField,
} from '@/components';
import { useRequireAuth, useSession } from '@/features/auth/SessionProvider';
import { useRecipe, useSubmitContribution } from '@/features/recipes/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { getStoragePublicUrl } from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

const ALL_REGIONS = ['norte', 'luanda', 'centro', 'leste', 'sul'];

export default function StoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { t, regionName } = useTranslation();
  const { user } = useSession();
  const requireAuth = useRequireAuth();
  const showToast = useToastStore((s) => s.showToast);

  const recipeQuery = useRecipe(slug);
  const recipe = recipeQuery.data;
  const submitContribution = useSubmitContribution();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [contributionText, setContributionText] = useState('');
  const [errorText, setErrorText] = useState('');

  if (recipeQuery.isLoading || !recipe) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <HeaderBar
          title={t('story.title')}
          onBack={() => router.back()}
          backLabel={t('common.backToRecipe')}
        />
        <View style={{ padding: 20, gap: 14 }}>
          <Skeleton height={200} radius={22} />
          <Skeleton height={34} width="70%" />
          <Skeleton height={120} />
        </View>
      </View>
    );
  }

  const storyPhoto = (recipe.recipe_photos ?? []).find((p) => p.kind === 'story');
  const storyPhotoUrl = getStoragePublicUrl(
    SUPABASE_URL,
    'recipe-photos',
    storyPhoto?.storage_path,
    { width: 900, quality: 80 },
  );

  const regionsEatenIds =
    (recipe.recipe_regions_eaten ?? []).length > 0
      ? recipe.recipe_regions_eaten.map((r) => r.region_id)
      : recipe.is_national
        ? ALL_REGIONS
        : recipe.region_id
          ? [recipe.region_id]
          : [];

  const variants = [...(recipe.recipe_variants ?? [])].sort((a, b) => a.position - b.position);
  const sources = recipe.recipe_sources ?? [];

  const handleOpenContribute = () => {
    requireAuth({ type: 'story_contribution', recipeId: recipe.id, slug: recipe.slug }, () => {
      setSheetOpen(true);
    });
  };

  const handleSubmitContribution = async () => {
    if (contributionText.trim().length < 10) {
      setErrorText(t('story.contributionTooShort'));
      return;
    }
    if (!user) return;
    setErrorText('');
    try {
      await submitContribution.mutateAsync({
        userId: user.id,
        recipeId: recipe.id,
        body: contributionText,
      });
      setContributionText('');
      setSheetOpen(false);
      showToast({ message: t('story.contributionSent'), variant: 'info' });
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('story.title')}
        subtitle={recipe.title}
        onBack={() => router.back()}
        backLabel={t('common.backToRecipe')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 60 }}
      >
        <View
          style={{
            height: 200,
            borderRadius: 22,
            overflow: 'hidden',
            backgroundColor: colors.goldTint,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {storyPhotoUrl ? (
            <Image
              source={{ uri: storyPhotoUrl }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              accessibilityLabel={recipe.title}
            />
          ) : (
            <PotIcon size={44} color={colors.goldIcon} strokeWidth={1.7} />
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 20 }}>
          {recipe.is_national ? <Tag label={t('home.nationalDish')} variant="gold" /> : null}
          <Tag
            label={
              recipe.region_id ? regionName(recipe.region_id) : t('common.wholeCountryShort')
            }
            variant="red"
          />
        </View>

        <Text
          accessibilityRole="header"
          style={{
            marginTop: 10,
            marginBottom: 14,
            fontFamily: fonts.displayExtraBold,
            fontSize: 30,
            lineHeight: 33,
            letterSpacing: -0.6,
            color: colors.ink,
          }}
        >
          {recipe.story_title || recipe.title}
        </Text>

        {recipe.story ? <MarkdownBody markdown={recipe.story} /> : null}

        {/* Variants */}
        {variants.length > 0 ? (
          <View style={{ marginTop: 24 }}>
            <Text
              accessibilityRole="header"
              style={{
                marginBottom: 10,
                fontFamily: fonts.displayBold,
                fontSize: 19,
                color: colors.ink,
              }}
            >
              {t('story.variants')}
            </Text>
            <View style={{ gap: 8 }}>
              {variants.map((v) => (
                <View
                  key={v.id}
                  style={{
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    borderRadius: 16,
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.line,
                  }}
                >
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink }}>
                    {v.title}
                  </Text>
                  <Text
                    style={{
                      marginTop: 4,
                      fontFamily: fonts.bodyRegular,
                      fontSize: 14,
                      lineHeight: 21,
                      color: colors.muted,
                    }}
                  >
                    {v.body}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Where eaten */}
        {regionsEatenIds.length > 0 ? (
          <View
            style={{
              marginTop: 24,
              paddingVertical: 16,
              paddingHorizontal: 18,
              borderRadius: 18,
              backgroundColor: colors.redTint,
            }}
          >
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: colors.redDark }}>
              {t('story.whereEaten')}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
              {regionsEatenIds.map((rid) => (
                <Tag key={rid} label={regionName(rid)} variant="white" />
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate('/(tabs)/regions')}
              style={{ marginTop: 12 }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: colors.redDark }}>
                {t('story.seeRegionalKitchens')}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* Contribute */}
        <View
          style={{
            marginTop: 24,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: colors.line,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <Text
            style={{
              flex: 1,
              fontFamily: fonts.bodyRegular,
              fontSize: 13,
              lineHeight: 19,
              color: colors.subtle,
            }}
          >
            {t('story.knowAnotherVersion')}
          </Text>
          <Button
            title={t('story.tellMine')}
            variant="secondary"
            size="sm"
            onPress={handleOpenContribute}
          />
        </View>

        {/* Sources */}
        {sources.length > 0 ? (
          <View style={{ marginTop: 24, gap: 6 }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: colors.subtle }}>
              {t('story.sources')}
            </Text>
            {sources.map((src) => (
              <Pressable
                key={src.id}
                disabled={!src.url}
                onPress={() => {
                  if (src.url) Linking.openURL(src.url).catch(() => {});
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 13,
                    color: src.url ? colors.redDark : colors.subtle,
                    textDecorationLine: src.url ? 'underline' : 'none',
                  }}
                >
                  • {src.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <Sheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={t('story.contributionTitle')}
      >
        <View style={{ gap: 14 }}>
          <TextField
            type="multiline"
            value={contributionText}
            onChangeText={(txt) => {
              setContributionText(txt);
              if (errorText) setErrorText('');
            }}
            placeholder={t('story.contributionPlaceholder')}
            error={errorText || undefined}
          />
          <Button
            title={t('story.contributionSend')}
            fullWidth
            loading={submitContribution.isPending}
            onPress={handleSubmitContribution}
          />
        </View>
      </Sheet>
    </View>
  );
}
