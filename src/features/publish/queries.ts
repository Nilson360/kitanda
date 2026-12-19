import { useMutation, useQuery } from '@tanstack/react-query';
import * as ImageManipulator from 'expo-image-manipulator';
import type { Database } from '@/lib/database.types';
import { slugify } from '@/lib/format';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';

type Difficulty = Database['public']['Enums']['difficulty'];
type CostLevel = Database['public']['Enums']['cost_level'];
type QuantityUnit = Database['public']['Enums']['quantity_unit'];

export interface PublishIngredientInput {
  id: string;
  quantity: string;
  unit: QuantityUnit;
  label: string;
  ingredientId?: string | null;
}

export interface PublishStepInput {
  id: string;
  body: string;
  durationMinutes: string;
}

export interface PublishPhotoInput {
  id: string;
  uri: string;
  isRemote?: boolean;
  storagePath?: string;
}

export interface PublishRecipePayload {
  existingId?: string;
  existingSlug?: string;
  userId: string;
  authorDisplay?: string | null;
  title: string;
  summary: string;
  mealTypes: string[];
  regionId: string | null;
  provinceId: string | null;
  totalMinutes: number;
  baseServings: number;
  difficulty: Difficulty;
  cost: CostLevel;
  story: string;
  ingredients: PublishIngredientInput[];
  steps: PublishStepInput[];
  photos: PublishPhotoInput[];
  targetStatus: 'draft' | 'pending_review';
}

export function useIngredientCatalog() {
  return useQuery({
    queryKey: ['ingredient-catalog'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ingredients')
        .select('id, slug, name')
        .order('name');
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 60,
  });
}

export function useLoadMyRecipeForEdit(recipeId: string | undefined) {
  return useQuery({
    queryKey: ['my-recipe-edit', recipeId],
    enabled: Boolean(recipeId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select(
          `
          *,
          recipe_meal_types(meal_type_id),
          recipe_provinces(province_id),
          recipe_ingredients(*),
          recipe_steps(*),
          recipe_photos(*)
        `,
        )
        .eq('id', recipeId!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useSaveOrSubmitRecipe() {
  return useMutation({
    mutationFn: async (payload: PublishRecipePayload) => {
      const slugBase = slugify(payload.title) || 'receita';
      const slug = payload.existingSlug ?? `${slugBase}-${Date.now().toString(36).slice(-5)}`;

      let recipeId = payload.existingId;
      const baseFields = {
        slug,
        title: payload.title.trim(),
        summary: payload.summary.trim().slice(0, 280) || null,
        region_id: payload.regionId,
        difficulty: payload.difficulty,
        cost: payload.cost,
        prep_minutes: Math.max(0, Math.round(payload.totalMinutes)),
        cook_minutes: 0,
        base_servings: Math.max(1, Math.min(200, Math.round(payload.baseServings))),
        story: payload.story.trim() || null,
        status: payload.targetStatus,
        author_id: payload.userId,
        author_display: payload.authorDisplay || null,
      };

      if (recipeId) {
        const { error } = await supabase
          .from('recipes')
          .update(baseFields)
          .eq('id', recipeId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('recipes')
          .insert(baseFields)
          .select('id')
          .single();
        if (error) throw error;
        recipeId = data.id;
      }

      // Replace meal types
      await supabase.from('recipe_meal_types').delete().eq('recipe_id', recipeId);
      if (payload.mealTypes.length > 0) {
        await supabase.from('recipe_meal_types').insert(
          payload.mealTypes.map((meal_type_id) => ({
            recipe_id: recipeId!,
            meal_type_id,
          })),
        );
      }

      // Replace province
      await supabase.from('recipe_provinces').delete().eq('recipe_id', recipeId);
      if (payload.provinceId) {
        await supabase.from('recipe_provinces').insert({
          recipe_id: recipeId,
          province_id: payload.provinceId,
        });
      }

      // Replace ingredients
      await supabase.from('recipe_ingredients').delete().eq('recipe_id', recipeId);
      if (payload.ingredients.length > 0) {
        await supabase.from('recipe_ingredients').insert(
          payload.ingredients.map((ing, idx) => {
            const parsedQty = parseFloat(ing.quantity.replace(',', '.'));
            const isQb = ing.unit === 'q_b' || Number.isNaN(parsedQty);
            return {
              recipe_id: recipeId!,
              ingredient_id: ing.ingredientId ?? null,
              position: idx + 1,
              quantity: isQb ? null : parsedQty,
              unit: isQb ? ('q_b' as QuantityUnit) : ing.unit,
              scales: ing.unit !== 'q_b',
              label: ing.label.trim(),
            };
          }),
        );
      }

      // Replace steps
      await supabase.from('recipe_steps').delete().eq('recipe_id', recipeId);
      if (payload.steps.length > 0) {
        await supabase.from('recipe_steps').insert(
          payload.steps.map((step, idx) => {
            const mins = parseInt(step.durationMinutes, 10);
            return {
              recipe_id: recipeId!,
              position: idx + 1,
              body: step.body.trim(),
              duration_minutes: !Number.isNaN(mins) && mins > 0 ? mins : null,
            };
          }),
        );
      }

      // Upload new photos (up to 6)
      await supabase.from('recipe_photos').delete().eq('recipe_id', recipeId);
      for (let i = 0; i < Math.min(6, payload.photos.length); i++) {
        const photo = payload.photos[i];
        let storagePath = photo.storagePath;
        if (!photo.isRemote) {
          const manipulated = await ImageManipulator.manipulateAsync(
            photo.uri,
            [{ resize: { width: 1600 } }],
            { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
          );
          const resp = await fetch(manipulated.uri);
          const blob = await resp.blob();
          storagePath = `${payload.userId}/${recipeId}/${i + 1}-${Date.now()}.jpg`;
          const { error: uploadErr } = await supabase.storage
            .from('recipe-photos')
            .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: true });
          if (uploadErr) throw uploadErr;
        }
        if (storagePath) {
          await supabase.from('recipe_photos').insert({
            recipe_id: recipeId,
            kind: 'gallery',
            storage_path: storagePath,
            position: i,
          });
        }
      }

      return { id: recipeId, slug };
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['my-recipes', vars.userId] });
      queryClient.invalidateQueries({ queryKey: ['my-recipe-edit', vars.existingId] });
    },
  });
}
