import { useQuery } from '@tanstack/react-query';
import { FALLBACK_PANTRY_INGREDIENTS, type PantryIngredientRef } from '@/lib/referenceData';
import { supabase } from '@/lib/supabase';

export interface SearchParams {
  query?: string | null;
  regionId?: string | null;
  mealType?: string | null;
  maxMinutes?: number | null;
  difficulty?: 'facil' | 'media' | 'dificil' | null;
  cost?: 'economico' | 'medio' | 'caro' | null;
  ingredientIds?: string[];
  dietary?: string[] | null;
  sort?: 'relevance' | 'popular' | 'quick' | 'recent';
  limit?: number;
}

export function useSearchRecipes(params: SearchParams, enabled = true) {
  return useQuery({
    queryKey: ['search', params],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('search_recipes', {
        p_query: params.query?.trim() || undefined,
        p_region: params.regionId || undefined,
        p_meal: params.mealType || undefined,
        p_max_minutes: params.maxMinutes ?? undefined,
        p_difficulty: params.difficulty ?? undefined,
        p_cost: params.cost ?? undefined,
        p_ingredient_ids:
          params.ingredientIds && params.ingredientIds.length > 0
            ? params.ingredientIds
            : undefined,
        p_dietary: params.dietary && params.dietary.length > 0 ? params.dietary : undefined,
        p_sort: params.sort ?? 'relevance',
        p_limit: params.limit ?? 30,
        p_offset: 0,
      });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function usePantryIngredients() {
  return useQuery<PantryIngredientRef[]>({
    queryKey: ['pantry-ingredients'],
    placeholderData: FALLBACK_PANTRY_INGREDIENTS,
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('ingredients')
          .select('id, slug, name')
          .eq('is_pantry_filter', true)
          .order('name');
        if (error || !data || data.length === 0) {
          return FALLBACK_PANTRY_INGREDIENTS;
        }
        return data;
      } catch {
        return FALLBACK_PANTRY_INGREDIENTS;
      }
    },
    staleTime: 1000 * 60 * 60,
  });
}

export function useMealTypes() {
  return useQuery({
    queryKey: ['meal-types'],
    queryFn: async () => {
      const { data, error } = await supabase.from('meal_types').select('*').order('sort');
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 60,
  });
}

export function useDietaryTags() {
  return useQuery({
    queryKey: ['dietary-tags'],
    queryFn: async () => {
      const { data, error } = await supabase.from('dietary_tags').select('*').order('name');
      if (error) throw error;
      return data ?? [];
    },
    staleTime: 1000 * 60 * 60,
  });
}
