import { useLocalSearchParams, useRouter } from 'expo-router';
import { ShoppingCart } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import {
  Button,
  Chip,
  HeaderBar,
  NoticeCard,
  RecipeListSkeleton,
  Sheet,
  Stepper,
  StickyActionBar,
} from '@/components';
import { useRequireAuth, useSession } from '@/features/auth/SessionProvider';
import { useCreateShoppingList, useShoppingLists } from '@/features/notebook/queries';
import { useRecipe } from '@/features/recipes/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import { formatServings } from '@/lib/format';
import { scaleIngredient } from '@/lib/scale';
import { useCookingStore } from '@/stores/cookingStore';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

const QUICK_SERVINGS = [2, 4, 8, 20, 50];

export default function IngredientsScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { user, profile } = useSession();
  const requireAuth = useRequireAuth();
  const showToast = useToastStore((s) => s.showToast);

  const recipeQuery = useRecipe(slug);
  const recipe = recipeQuery.data;

  const savedServings = useCookingStore((s) => (slug ? s.servingsByRecipe[slug] : undefined));
  const setStoredServings = useCookingStore((s) => s.setServings);

  const defaultServings =
    savedServings ?? profile?.default_servings ?? recipe?.base_servings ?? 4;
  const [servings, setServings] = useState<number>(defaultServings);
  const [confirmModeOpen, setConfirmModeOpen] = useState(false);

  const shoppingListsQuery = useShoppingLists(user?.id);
  const createShoppingList = useCreateShoppingList();

  const existingList = recipe
    ? (shoppingListsQuery.data ?? []).find((l) => l.recipe_id === recipe.id)
    : undefined;

  const scaledList = useMemo(() => {
    if (!recipe) return [];
    const sorted = [...(recipe.recipe_ingredients ?? [])].sort(
      (a, b) => a.position - b.position,
    );
    return sorted.map((ing) => ({
      ...ing,
      scaled: scaleIngredient(
        {
          quantity: ing.quantity !== null ? Number(ing.quantity) : null,
          unit: ing.unit,
          scales: ing.scales,
          label: ing.label,
          label_plural: ing.label_plural,
        },
        servings,
        recipe.base_servings,
        locale,
      ),
    }));
  }, [locale, recipe, servings]);

  const handleServingsChange = (next: number) => {
    setServings(next);
    if (slug) setStoredServings(slug, next);
  };

  const commitShoppingList = async (mode: 'replace' | 'merge') => {
    if (!user || !recipe) return;
    setConfirmModeOpen(false);
    try {
      await createShoppingList.mutateAsync({
        userId: user.id,
        recipeId: recipe.id,
        title: recipe.title,
        servings,
        mode,
        existingListId: existingList?.id,
        items: scaledList.map((i) => ({
          recipe_ingredient_id: i.id,
          label: i.scaled.label,
          quantity_text: i.scaled.quantityText,
        })),
      });
      showToast({ message: t('ingredients.addedToShoppingList'), variant: 'info' });
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    }
  };

  const handleAddToShopping = () => {
    if (!recipe) return;
    requireAuth({ type: 'shopping_list', slug: recipe.slug }, () => {
      if (existingList) {
        setConfirmModeOpen(true);
      } else {
        commitShoppingList('replace');
      }
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('ingredients.title')}
        subtitle={recipe?.title}
        onBack={() => router.back()}
        backLabel={t('common.backToRecipe')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130 }}
      >
        {/* Servings Card */}
        <View
          style={{
            padding: 16,
            borderRadius: 20,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink }}>
                {t('ingredients.servings')}
              </Text>
              <Text
                style={{
                  marginTop: 2,
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13,
                  color: colors.subtle,
                }}
              >
                {t('ingredients.servingsHint')}
              </Text>
            </View>
            <Stepper
              value={servings}
              min={1}
              max={200}
              onChange={handleServingsChange}
              decrementLabel={t('ingredients.lessOne')}
              incrementLabel={t('ingredients.moreOne')}
            />
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
            {QUICK_SERVINGS.map((n) => (
              <Chip
                key={n}
                size="sm"
                label={formatServings(n, locale)}
                selected={servings === n}
                onPress={() => handleServingsChange(n)}
              />
            ))}
          </View>

          <Text
            style={{
              marginTop: 10,
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              color: colors.subtle,
            }}
          >
            {t('ingredients.proNote')}
          </Text>
        </View>

        {/* Ingredient Cards */}
        <View style={{ gap: 10, marginTop: 16 }}>
          {recipeQuery.isLoading ? (
            <RecipeListSkeleton count={6} />
          ) : (
            scaledList.map((ing) => (
              <View
                key={ing.id}
                style={{
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  borderRadius: 18,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
                  <Text
                    style={{
                      minWidth: 74,
                      fontFamily: fonts.displayExtraBold,
                      fontSize: 16,
                      color: colors.red,
                    }}
                  >
                    {ing.scaled.quantityText}
                  </Text>
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: fonts.bodyBold,
                      fontSize: 16,
                      color: colors.ink,
                    }}
                  >
                    {ing.scaled.label}
                  </Text>
                </View>

                {ing.description ? (
                  <Text
                    style={{
                      marginTop: 6,
                      fontFamily: fonts.bodyRegular,
                      fontSize: 14,
                      lineHeight: 21,
                      color: colors.muted,
                    }}
                  >
                    {ing.description}
                  </Text>
                ) : null}

                {ing.alternative ? (
                  <NoticeCard
                    tone="gold"
                    style={{
                      marginTop: 8,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 12,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 13,
                        lineHeight: 19,
                        color: colors.goldBody,
                      }}
                    >
                      <Text style={{ fontFamily: fonts.bodyBold }}>
                        {t('ingredients.alternativePrefix')}
                      </Text>
                      {ing.alternative}
                    </Text>
                  </NoticeCard>
                ) : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <StickyActionBar>
        <Button
          title={t('ingredients.addToShoppingList')}
          fullWidth
          loading={createShoppingList.isPending}
          icon={<ShoppingCart size={20} color={colors.surface} strokeWidth={2} />}
          onPress={handleAddToShopping}
        />
      </StickyActionBar>

      <Sheet
        visible={confirmModeOpen}
        onClose={() => setConfirmModeOpen(false)}
        title={t('ingredients.listExistsTitle')}
      >
        <Text
          style={{
            fontFamily: fonts.bodyRegular,
            fontSize: 15,
            lineHeight: 22,
            color: colors.muted,
            marginBottom: 16,
          }}
        >
          {t('ingredients.listExistsBody')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={t('ingredients.mergeList')}
            variant="secondary"
            onPress={() => commitShoppingList('merge')}
            style={{ flex: 1 }}
          />
          <Button
            title={t('ingredients.replaceList')}
            onPress={() => commitShoppingList('replace')}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
    </View>
  );
}
