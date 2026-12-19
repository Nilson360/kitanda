import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useRegionsWithProvinces() {
  return useQuery({
    queryKey: ['regions-with-provinces'],
    queryFn: async () => {
      const [{ data: regions, error: regErr }, { data: provinces, error: provErr }] =
        await Promise.all([
          supabase.from('regions').select('*').order('sort'),
          supabase.from('provinces').select('*').order('name'),
        ]);
      if (regErr) throw regErr;
      if (provErr) throw provErr;
      return (regions ?? []).map((region) => ({
        ...region,
        provinces: (provinces ?? []).filter((p) => p.region_id === region.id),
      }));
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
