import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import * as ImageManipulator from 'expo-image-manipulator';
import type { Database } from '@/lib/database.types';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';

export type RecipeCard = Database['public']['Views']['recipe_cards']['Row'];

export function useDailyFeatured() {
  return useQuery({
    queryKey: ['daily-featured'],
    queryFn: async (): Promise<RecipeCard | null> => {
      const today = new Date().toISOString().slice(0, 10);
      const { data: featured } = await supabase
        .from('daily_featured')
        .select('recipe_id')
        .lte('day', today)
        .order('day', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (featured?.recipe_id) {
        const { data: card } = await supabase
          .from('recipe_cards')
          .select('*')
          .eq('id', featured.recipe_id)
          .maybeSingle();
        if (card) return card;
      }

      const { data: fallback } = await supabase
        .from('recipe_cards')
        .select('*')
        .order('has_steps', { ascending: false })
        .limit(1)
        .maybeSingle();
      return fallback ?? null;
    },
  });
}

export function useSuggestRecipe(
  meal: string,
  regionId: string | null | undefined,
  dietaryTags: string[] | null,
  excludeIds: string[],
) {
  return useQuery({
    queryKey: ['suggest-recipe', meal, regionId ?? 'any', dietaryTags?.join(',') ?? '', excludeIds.join(',')],
    queryFn: async (): Promise<RecipeCard | null> => {
      const { data, error } = await supabase.rpc('suggest_recipe', {
        p_meal: meal,
        p_region: regionId ?? undefined,
        p_exclude: excludeIds.length > 0 ? excludeIds : undefined,
        p_dietary: dietaryTags && dietaryTags.length > 0 ? dietaryTags : undefined,
      });
      if (error) throw error;
      if (data && data.length > 0) return data[0] as RecipeCard;

      // Fallback without exclude when all recipes for meal have been cycled
      if (excludeIds.length > 0) {
        const retry = await supabase.rpc('suggest_recipe', {
          p_meal: meal,
          p_region: regionId ?? undefined,
          p_dietary: dietaryTags && dietaryTags.length > 0 ? dietaryTags : undefined,
        });
        if (retry.data && retry.data.length > 0) return retry.data[0] as RecipeCard;
      }
      return null;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useJuices() {
  return useQuery({
    queryKey: ['juices'],
    queryFn: async (): Promise<RecipeCard[]> => {
      const { data, error } = await supabase
        .from('recipe_cards')
        .select('*')
        .contains('meal_types', ['sumos'])
        .order('title');
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useRecipe(slug: string | undefined) {
  return useQuery({
    queryKey: ['recipe', slug],
    enabled: Boolean(slug),
    queryFn: async () => {
      if (!slug) throw new Error('Missing slug');
      const { data, error } = await supabase
        .from('recipes')
        .select(
          `
          *,
          recipe_meal_types(meal_type_id),
          recipe_dietary_tags(tag_id),
          recipe_ingredients(*),
          recipe_steps(*, recipe_step_ingredients(recipe_ingredient_id)),
          recipe_photos(*),
          recipe_variants(*),
          recipe_sources(*),
          recipe_regions_eaten(region_id),
          recipe_pairings!recipe_pairings_recipe_id_fkey(
            position,
            paired:recipes!recipe_pairings_paired_recipe_id_fkey(slug, title, total_minutes, difficulty)
          ),
          recipe_stats(*)
        `,
        )
        .eq('slug', slug)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useMyRecipeRating(recipeId: string | undefined, userId: string | undefined) {
  return useQuery({
    queryKey: ['my-rating', recipeId, userId],
    enabled: Boolean(recipeId && userId),
    queryFn: async () => {
      const { data } = await supabase
        .from('ratings')
        .select('stars')
        .eq('recipe_id', recipeId!)
        .eq('user_id', userId!)
        .maybeSingle();
      return data?.stars ?? 0;
    },
  });
}

export function useRateRecipe() {
  return useMutation({
    mutationFn: async ({
      userId,
      recipeId,
      stars,
    }: {
      userId: string;
      recipeId: string;
      slug: string;
      stars: number;
    }) => {
      const { error } = await supabase
        .from('ratings')
        .upsert({ user_id: userId, recipe_id: recipeId, stars });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['my-rating', vars.recipeId, vars.userId] });
      queryClient.invalidateQueries({ queryKey: ['recipe', vars.slug] });
    },
  });
}

export function useUploadCookPhoto() {
  return useMutation({
    mutationFn: async ({
      userId,
      recipeId,
      uri,
    }: {
      userId: string;
      recipeId: string;
      uri: string;
    }) => {
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1600 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
      );
      const response = await fetch(manipulated.uri);
      const blob = await response.blob();
      const storagePath = `${userId}/${recipeId}/${Date.now()}.jpg`;
      const { error: uploadErr } = await supabase.storage
        .from('cook-photos')
        .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: false });
      if (uploadErr) throw uploadErr;

      const { error: insertErr } = await supabase.from('cook_photos').insert({
        user_id: userId,
        recipe_id: recipeId,
        storage_path: storagePath,
      });
      if (insertErr) throw insertErr;
    },
  });
}

export function useSubmitContribution() {
  return useMutation({
    mutationFn: async ({
      userId,
      recipeId,
      body,
    }: {
      userId: string;
      recipeId: string;
      body: string;
    }) => {
      const { error } = await supabase.from('contributions').insert({
        user_id: userId,
        recipe_id: recipeId,
        kind: 'historia',
        body: body.trim(),
      });
      if (error) throw error;
    },
  });
}

export interface CategoryFilterParams {
  mealType: string;
  maxMinutes?: number | null;
  difficulty?: 'facil' | 'media' | 'dificil' | null;
  cost?: 'economico' | 'medio' | 'caro' | null;
  regionId?: string | null;
  dietary?: string[] | null;
  sort?: 'popular' | 'quick' | 'recent';
}

const PAGE_SIZE = 20;

export function useCategoryRecipes(params: CategoryFilterParams) {
  return useInfiniteQuery({
    queryKey: ['category', params],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const { data, error } = await supabase.rpc('search_recipes', {
        p_meal: params.mealType,
        p_max_minutes: params.maxMinutes ?? undefined,
        p_difficulty: params.difficulty ?? undefined,
        p_cost: params.cost ?? undefined,
        p_region: params.regionId ?? undefined,
        p_dietary: params.dietary && params.dietary.length > 0 ? params.dietary : undefined,
        p_sort: params.sort ?? 'popular',
        p_limit: PAGE_SIZE,
        p_offset: pageParam,
      });
      if (error) throw error;
      return data ?? [];
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
  });
}
