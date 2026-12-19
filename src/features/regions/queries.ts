import { useQuery } from '@tanstack/react-query';
import {
  FALLBACK_REGIONS_WITH_PROVINCES,
  type RegionWithProvinces,
} from '@/lib/referenceData';
import { supabase } from '@/lib/supabase';

export function useRegionsWithProvinces() {
  return useQuery<RegionWithProvinces[]>({
    queryKey: ['regions-with-provinces'],
    placeholderData: FALLBACK_REGIONS_WITH_PROVINCES,
    queryFn: async () => {
      try {
        const [{ data: regions, error: regErr }, { data: provinces, error: provErr }] =
          await Promise.all([
            supabase.from('regions').select('*').order('sort'),
            supabase.from('provinces').select('*').order('name'),
          ]);
        if (regErr || provErr || !regions || regions.length === 0) {
          return FALLBACK_REGIONS_WITH_PROVINCES;
        }
        return regions.map((region) => ({
          ...region,
          provinces: (provinces ?? []).filter((p) => p.region_id === region.id),
        }));
      } catch {
        return FALLBACK_REGIONS_WITH_PROVINCES;
      }
    },
    staleTime: 1000 * 60 * 60,
  });
}

export function useRegionRecipes(regionId: string | null) {
  return useQuery({
    queryKey: ['region-recipes', regionId],
    enabled: Boolean(regionId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipe_cards')
        .select('*')
        .eq('region_id', regionId!)
        .order('title');
      if (error) throw error;
      return data ?? [];
    },
  });
}
