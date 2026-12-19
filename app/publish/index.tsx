import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowDown, ArrowUp, Check, Plus, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import {
  Button,
  Chip,
  HeaderBar,
  NoticeCard,
  ProgressBar,
  Segmented,
  StickyActionBar,
  TextField,
} from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import {
  useIngredientCatalog,
  useLoadMyRecipeForEdit,
  useSaveOrSubmitRecipe,
  type PublishIngredientInput,
  type PublishPhotoInput,
  type PublishStepInput,
} from '@/features/publish/queries';
import { useRegionsWithProvinces } from '@/features/regions/queries';
import { useTranslation } from '@/i18n/I18nProvider';
import type { Database } from '@/lib/database.types';
import { getStoragePublicUrl } from '@/lib/format';
import { SUPABASE_URL } from '@/lib/supabase';
import { useToastStore } from '@/stores/toastStore';
import { colors, fonts } from '@/theme/tokens';

type Difficulty = Database['public']['Enums']['difficulty'];
type CostLevel = Database['public']['Enums']['cost_level'];
type QuantityUnit = Database['public']['Enums']['quantity_unit'];

const MEAL_IDS = ['pequeno_almoco', 'almoco', 'jantar', 'lanche', 'doces', 'sumos'] as const;
const UNIT_OPTIONS: QuantityUnit[] = ['g', 'kg', 'ml', 'l', 'un', 'colher_sopa', 'q_b'];

export default function PublishScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const photoSize = Math.floor((screenWidth - 40 - 16) / 3);
  const { recipeId } = useLocalSearchParams<{ recipeId?: string }>();
  const { t, mealLabel, regionName, difficultyLabel, costLabel, unitLabel } = useTranslation();
  const { user, profile } = useSession();
  const showToast = useToastStore((s) => s.showToast);

  const regionsQuery = useRegionsWithProvinces();
  const catalogQuery = useIngredientCatalog();
  const editQuery = useLoadMyRecipeForEdit(recipeId);
  const saveMutation = useSaveOrSubmitRecipe();

  const [step, setStep] = useState(0); // 0..3 form, 4 = submitted
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [mealTypes, setMealTypes] = useState<string[]>(['almoco']);
  const [regionId, setRegionId] = useState<string | null>(profile?.region_id ?? 'luanda');
  const [provinceId, setProvinceId] = useState<string | null>(null);
  const [totalMinutes, setTotalMinutes] = useState('60');
  const [servings, setServings] = useState(String(profile?.default_servings ?? 4));
  const [difficulty, setDifficulty] = useState<Difficulty>('media');
  const [cost, setCost] = useState<CostLevel>('medio');
  const [story, setStory] = useState('');

  const [ingredients, setIngredients] = useState<PublishIngredientInput[]>([]);
  const [newIngQty, setNewIngQty] = useState('');
  const [newIngUnit, setNewIngUnit] = useState<QuantityUnit>('g');
  const [newIngLabel, setNewIngLabel] = useState('');

  const [steps, setSteps] = useState<PublishStepInput[]>([]);
  const [newStepBody, setNewStepBody] = useState('');
  const [newStepMins, setNewStepMins] = useState('');

  const [photos, setPhotos] = useState<PublishPhotoInput[]>([]);
  const [existingSlug, setExistingSlug] = useState<string | undefined>(undefined);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate when editing a draft/rejected recipe
  if (editQuery.data && !hydrated) {
    const rec = editQuery.data;
    setHydrated(true);
    setExistingSlug(rec.slug);
    setTitle(rec.title);
    setSummary(rec.summary ?? '');
    setMealTypes((rec.recipe_meal_types ?? []).map((m) => m.meal_type_id));
    setRegionId(rec.region_id);
    setProvinceId(rec.recipe_provinces?.[0]?.province_id ?? null);
    setTotalMinutes(String(rec.total_minutes ?? 60));
    setServings(String(rec.base_servings));
    setDifficulty(rec.difficulty);
    setCost(rec.cost);
    setStory(rec.story ?? '');
    setIngredients(
      [...(rec.recipe_ingredients ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((i) => ({
          id: i.id,
          quantity: i.quantity !== null ? String(i.quantity) : '',
          unit: i.unit,
          label: i.label,
          ingredientId: i.ingredient_id,
        })),
    );
    setSteps(
      [...(rec.recipe_steps ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((s) => ({
          id: s.id,
          body: s.body,
          durationMinutes: s.duration_minutes ? String(s.duration_minutes) : '',
        })),
    );
    setPhotos(
      [...(rec.recipe_photos ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((p) => ({
          id: p.id,
          uri: getStoragePublicUrl(SUPABASE_URL, 'recipe-photos', p.storage_path) ?? '',
          isRemote: true,
          storagePath: p.storage_path,
        }))
        .filter((p) => Boolean(p.uri)),
    );
  }

  const isPro = profile?.kitchen_profile === 'profissional';
  const regions = regionsQuery.data ?? [];
  const selectedRegionObj = regions.find((r) => r.id === regionId);
  const provinces = selectedRegionObj?.provinces ?? [];

  const catalogSuggestions =
    newIngLabel.trim().length >= 2
      ? (catalogQuery.data ?? [])
          .filter((i) => i.name.toLowerCase().includes(newIngLabel.trim().toLowerCase()))
          .slice(0, 4)
      : [];

  const toggleMeal = (id: string) => {
    setMealTypes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleAddIngredient = (override?: { label: string; id?: string }) => {
    const label = override?.label ?? newIngLabel.trim();
    if (!label) return;
    setIngredients((prev) => [
      ...prev,
      {
        id: `ing-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        quantity: newIngUnit === 'q_b' ? '' : newIngQty.trim(),
        unit: newIngUnit,
        label,
        ingredientId: override?.id ?? null,
      },
    ]);
    setNewIngQty('');
    setNewIngLabel('');
  };

  const moveItem = <T,>(arr: T[], from: number, to: number): T[] => {
    if (to < 0 || to >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);
    return copy;
  };

  const handleAddStep = () => {
    if (!newStepBody.trim()) return;
    setSteps((prev) => [
      ...prev,
      {
        id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        body: newStepBody.trim(),
        durationMinutes: newStepMins.trim(),
      },
    ]);
    setNewStepBody('');
    setNewStepMins('');
  };

  const handlePickPhoto = async () => {
    if (photos.length >= 6) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (res.canceled || !res.assets?.[0]?.uri) return;
    setPhotos((prev) => [
      ...prev,
      {
        id: `ph-${Date.now()}`,
        uri: res.assets[0].uri,
        isRemote: false,
      },
    ]);
  };

  const submitToSupabase = async (targetStatus: 'draft' | 'pending_review') => {
    if (!user) return;
    if (!title.trim()) {
      showToast({ message: t('publish.nameRequired'), variant: 'error' });
      return;
    }
    try {
      await saveMutation.mutateAsync({
        existingId: recipeId,
        existingSlug,
        userId: user.id,
        authorDisplay:
          isPro && profile?.business_name
            ? profile.business_name
            : profile?.display_name || null,
        title,
        summary,
        mealTypes,
        regionId,
        provinceId,
        totalMinutes: parseInt(totalMinutes, 10) || 0,
        baseServings: parseInt(servings, 10) || 4,
        difficulty,
        cost,
        story,
        ingredients,
        steps,
        photos,
        targetStatus,
      });
      if (targetStatus === 'draft') {
        showToast({ message: t('publish.draftSaved'), variant: 'info' });
      } else {
        setStep(4);
      }
    } catch {
      showToast({ message: t('common.errorGeneric'), variant: 'error' });
    }
  };

  const handleBackPress = () => {
    if (step === 4 || !title.trim()) {
      router.back();
      return;
    }
    Alert.alert(t('publish.exitConfirmTitle'), t('publish.exitConfirmBody'), [
      { text: t('publish.discard'), style: 'destructive', onPress: () => router.back() },
      {
        text: t('publish.saveDraft'),
        onPress: async () => {
          await submitToSupabase('draft');
          router.back();
        },
      },
    ]);
  };

  const handleNext = () => {
    if (step === 0) {
      if (!title.trim()) {
        showToast({ message: t('publish.nameRequired'), variant: 'error' });
        return;
      }
      if (mealTypes.length === 0) {
        showToast({ message: t('publish.mealRequired'), variant: 'error' });
        return;
      }
      setStep(1);
    } else if (step === 1) {
      if (ingredients.length < 2) {
        showToast({ message: t('publish.minIngredients'), variant: 'error' });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (steps.length < 2) {
        showToast({ message: t('publish.minSteps'), variant: 'error' });
        return;
      }
      setStep(3);
    } else if (step === 3) {
      submitToSupabase('pending_review');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HeaderBar
        title={t('publish.title')}
        subtitle={
          step < 4
            ? t('publish.stepOf', { step: step + 1 })
            : t('publish.sentStepLabel')
        }
        onBack={handleBackPress}
        backLabel={t('common.back')}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 140 }}
      >
        {step < 4 ? (
          <View style={{ marginBottom: 18 }}>
            <ProgressBar percent={((step + 1) / 4) * 100} />
          </View>
        ) : null}

        {/* STEP 1: O prato */}
        {step === 0 ? (
          <View style={{ gap: 16 }}>
            <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 26, color: colors.ink }}>
              {t('publish.step1Title')}
            </Text>
            <TextField
              label={t('publish.dishName')}
              placeholder={t('publish.dishNamePlaceholder')}
              value={title}
              onChangeText={setTitle}
            />
            <TextField
              type="multiline"
              label={t('publish.shortDesc')}
              placeholder={t('publish.shortDescPlaceholder')}
              value={summary}
              onChangeText={setSummary}
              maxLength={280}
            />

            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.ink,
                  marginBottom: 8,
                }}
              >
                {t('publish.mealLabel')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {MEAL_IDS.map((id) => (
                  <Chip
                    key={id}
                    label={mealLabel(id, true)}
                    variant={mealTypes.includes(id) ? 'selected-soft' : 'default'}
                    showCheck
                    onPress={() => toggleMeal(id)}
                  />
                ))}
              </View>
            </View>

            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.ink,
                  marginBottom: 8,
                }}
              >
                {t('publish.regionLabel')}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Chip
                  size="sm"
                  label={t('common.wholeCountryShort')}
                  selected={regionId === null}
                  onPress={() => {
                    setRegionId(null);
                    setProvinceId(null);
                  }}
                />
                {regions.map((r) => (
                  <Chip
                    key={r.id}
                    size="sm"
                    label={regionName(r.id, r.name)}
                    selected={regionId === r.id}
                    onPress={() => {
                      setRegionId(r.id);
                      setProvinceId(null);
                    }}
                  />
                ))}
              </View>
            </View>

            {provinces.length > 0 ? (
              <View>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 14,
                    color: colors.ink,
                    marginBottom: 8,
                  }}
                >
                  {t('publish.provinceLabel')}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {provinces.map((p) => (
                    <Chip
                      key={p.id}
                      size="sm"
                      label={p.name}
                      variant={provinceId === p.id ? 'selected-soft' : 'default'}
                      onPress={() => setProvinceId(provinceId === p.id ? null : p.id)}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <TextField
                  type="number"
                  label={t('publish.totalTimeLabel')}
                  placeholder={t('publish.totalTimePlaceholder')}
                  value={totalMinutes}
                  onChangeText={setTotalMinutes}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextField
                  type="number"
                  label={t('publish.servingsLabel')}
                  placeholder="4"
                  value={servings}
                  onChangeText={setServings}
                />
              </View>
            </View>

            <View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 14,
                  color: colors.ink,
                  marginBottom: 8,
                }}
              >
                {t('publish.difficultyLabel')}
              </Text>
              <Segmented<Difficulty>
                value={difficulty}
                onChange={setDifficulty}
                options={[
                  { value: 'facil', label: difficultyLabel('facil') },
                  { value: 'media', label: difficultyLabel('media') },
                  { value: 'dificil', label: difficultyLabel('dificil') },
                ]}
              />
            </View>

            {isPro ? (
              <View>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 14,
                    color: colors.ink,
                    marginBottom: 8,
                  }}
                >
                  {t('publish.costLabel')}
                </Text>
                <Segmented<CostLevel>
                  value={cost}
                  onChange={setCost}
                  options={[
                    { value: 'economico', label: costLabel('economico') },
                    { value: 'medio', label: costLabel('medio') },
                    { value: 'caro', label: costLabel('caro') },
                  ]}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {/* STEP 2: Ingredientes */}
        {step === 1 ? (
          <View style={{ gap: 12 }}>
            <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 26, color: colors.ink }}>
              {t('publish.step2Title')}
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 14, color: colors.muted }}>
              {t('publish.step2Sub', { servings: parseInt(servings, 10) || 4 })}
            </Text>

            {ingredients.map((ing, idx) => (
              <View
                key={ing.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 14,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <Text
                  style={{
                    minWidth: 64,
                    fontFamily: fonts.bodyBold,
                    fontSize: 14,
                    color: colors.red,
                  }}
                >
                  {ing.unit === 'q_b'
                    ? unitLabel('q_b')
                    : `${ing.quantity} ${unitLabel(ing.unit)}`.trim()}
                </Text>
                <Text style={{ flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.ink }}>
                  {ing.label}
                </Text>
                <Pressable
                  accessibilityLabel={t('publish.moveUp')}
                  disabled={idx === 0}
                  onPress={() => setIngredients((arr) => moveItem(arr, idx, idx - 1))}
                  style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center', opacity: idx === 0 ? 0.3 : 1 }}
                >
                  <ArrowUp size={16} color={colors.muted} />
                </Pressable>
                <Pressable
                  accessibilityLabel={t('publish.moveDown')}
                  disabled={idx === ingredients.length - 1}
                  onPress={() => setIngredients((arr) => moveItem(arr, idx, idx + 1))}
                  style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center', opacity: idx === ingredients.length - 1 ? 0.3 : 1 }}
                >
                  <ArrowDown size={16} color={colors.muted} />
                </Pressable>
                <Pressable
                  accessibilityLabel={t('publish.deleteIngredient')}
                  onPress={() => setIngredients((arr) => arr.filter((x) => x.id !== ing.id))}
                  style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={18} color={colors.muted} />
                </Pressable>
              </View>
            ))}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {UNIT_OPTIONS.map((u) => (
                <Chip
                  key={u}
                  size="sm"
                  label={unitLabel(u) || 'un'}
                  selected={newIngUnit === u}
                  onPress={() => setNewIngUnit(u)}
                />
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ width: 96 }}>
                <TextField
                  type={newIngUnit === 'q_b' ? 'readonly' : 'number'}
                  value={newIngUnit === 'q_b' ? unitLabel('q_b') : newIngQty}
                  onChangeText={setNewIngQty}
                  placeholder={t('publish.qtyPlaceholder')}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextField
                  value={newIngLabel}
                  onChangeText={setNewIngLabel}
                  placeholder={t('publish.ingPlaceholder')}
                />
              </View>
            </View>

            {catalogSuggestions.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {catalogSuggestions.map((s) => (
                  <Chip
                    key={s.id}
                    size="sm"
                    variant="selected-soft"
                    label={s.name}
                    onPress={() => handleAddIngredient({ label: s.name, id: s.id })}
                  />
                ))}
              </View>
            ) : null}

            <Button
              title={t('publish.addIngredient')}
              variant="secondary"
              fullWidth
              onPress={() => handleAddIngredient()}
            />
          </View>
        ) : null}

        {/* STEP 3: Preparação */}
        {step === 2 ? (
          <View style={{ gap: 12 }}>
            <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 26, color: colors.ink }}>
              {t('publish.step3Title')}
            </Text>
            {steps.map((st, idx) => (
              <View
                key={st.id}
                style={{
                  padding: 12,
                  paddingHorizontal: 14,
                  borderRadius: 16,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: colors.red }}>
                    {t('publish.stepN', { n: idx + 1 })}
                    {st.durationMinutes ? ` · ${st.durationMinutes} min` : ''}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Pressable
                      disabled={idx === 0}
                      onPress={() => setSteps((arr) => moveItem(arr, idx, idx - 1))}
                      style={{ padding: 6, opacity: idx === 0 ? 0.3 : 1 }}
                    >
                      <ArrowUp size={16} color={colors.muted} />
                    </Pressable>
                    <Pressable
                      disabled={idx === steps.length - 1}
                      onPress={() => setSteps((arr) => moveItem(arr, idx, idx + 1))}
                      style={{ padding: 6, opacity: idx === steps.length - 1 ? 0.3 : 1 }}
                    >
                      <ArrowDown size={16} color={colors.muted} />
                    </Pressable>
                    <Pressable
                      accessibilityLabel={t('publish.deleteStep')}
                      onPress={() => setSteps((arr) => arr.filter((x) => x.id !== st.id))}
                      style={{ padding: 6 }}
                    >
                      <X size={16} color={colors.muted} />
                    </Pressable>
                  </View>
                </View>
                <Text style={{ marginTop: 6, fontFamily: fonts.bodyRegular, fontSize: 15, lineHeight: 22, color: colors.ink }}>
                  {st.body}
                </Text>
              </View>
            ))}

            <TextField
              type="multiline"
              label={t('publish.stepN', { n: steps.length + 1 })}
              placeholder={t('publish.stepPlaceholder')}
              value={newStepBody}
              onChangeText={setNewStepBody}
            />
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <TextField
                  type="number"
                  placeholder={t('publish.stepTimePlaceholder')}
                  value={newStepMins}
                  onChangeText={setNewStepMins}
                />
              </View>
              <Button
                title={t('publish.addStep')}
                size="sm"
                onPress={handleAddStep}
                style={{ height: 52, borderRadius: 26 }}
              />
            </View>
          </View>
        ) : null}

        {/* STEP 4: Fotos e história */}
        {step === 3 ? (
          <View style={{ gap: 16 }}>
            <View>
              <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 26, color: colors.ink }}>
                {t('publish.step4Title')}
              </Text>
              <Text style={{ marginTop: 4, fontFamily: fonts.bodyRegular, fontSize: 14, color: colors.muted }}>
                {t('publish.step4Sub')}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {photos.map((photo, idx) => (
                <View
                  key={photo.id}
                  style={{
                    width: photoSize,
                    height: photoSize,
                    borderRadius: 14,
                    overflow: 'hidden',
                    backgroundColor: colors.redTint,
                  }}
                >
                  <Image source={{ uri: photo.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  <Pressable
                    accessibilityLabel={t('publish.removePhoto')}
                    onPress={() => setPhotos((arr) => arr.filter((p) => p.id !== photo.id))}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      width: 26,
                      height: 26,
                      borderRadius: 13,
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={14} color={colors.ink} />
                  </Pressable>
                  <View
                    style={{
                      position: 'absolute',
                      bottom: 4,
                      left: 4,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 6,
                      backgroundColor: 'rgba(255,255,255,0.9)',
                    }}
                  >
                    <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 10, color: colors.ink }}>
                      {idx === 0 ? t('publish.coverLabel') : t('publish.photoLabel', { n: idx + 1 })}
                    </Text>
                  </View>
                </View>
              ))}

              {photos.length < 6 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('publish.addPhoto')}
                  onPress={handlePickPhoto}
                  style={{
                    width: photoSize,
                    height: photoSize,
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderStyle: 'dashed',
                    borderColor: colors.red,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Plus size={26} color={colors.red} strokeWidth={2.2} />
                </Pressable>
              ) : null}
            </View>

            <TextField
              type="multiline"
              label={t('publish.storyLabel')}
              placeholder={t('publish.storyPlaceholder')}
              value={story}
              onChangeText={setStory}
              style={{ minHeight: 130 }}
            />

            <NoticeCard tone="gold" body={t('publish.reviewNotice')} />
          </View>
        ) : null}

        {/* SUBMITTED */}
        {step === 4 ? (
          <View style={{ alignItems: 'center', paddingTop: 48 }}>
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: colors.redTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Check size={44} color={colors.red} strokeWidth={2.4} />
            </View>
            <Text
              style={{
                marginTop: 20,
                fontFamily: fonts.displayExtraBold,
                fontSize: 28,
                color: colors.ink,
                textAlign: 'center',
              }}
            >
              {t('publish.sentTitle')}
            </Text>
            <Text
              style={{
                marginTop: 8,
                fontFamily: fonts.bodyRegular,
                fontSize: 16,
                lineHeight: 24,
                color: colors.muted,
                textAlign: 'center',
              }}
            >
              {t('publish.sentBody')}
            </Text>
            <Button
              title={t('publish.seeMyRecipes')}
              fullWidth
              onPress={() => router.replace('/(tabs)/notebook')}
              style={{ marginTop: 28 }}
            />
          </View>
        ) : null}
      </ScrollView>

      {step < 4 ? (
        <StickyActionBar>
          <Button
            title={step === 0 ? t('publish.draftButton') : t('publish.previousButton')}
            variant="outline-line"
            onPress={() => {
              if (step === 0) submitToSupabase('draft');
              else setStep((s) => Math.max(0, s - 1));
            }}
          />
          <Button
            title={step === 3 ? t('publish.sendForReview') : t('common.continue')}
            loading={saveMutation.isPending}
            onPress={handleNext}
            style={{ flex: 1 }}
          />
        </StickyActionBar>
      ) : null}
    </View>
  );
}
