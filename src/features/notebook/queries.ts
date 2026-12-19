import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';

export function useSavedIds(userId: string | undefined) {
  return useQuery({
    queryKey: ['saved-ids', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('saved_recipes')
        .select('recipe_id, folder_id')
        .eq('user_id', userId!);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSavedRecipes(userId: string | undefined) {
  return useQuery({
    queryKey: ['saved-recipes', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('saved_recipes')
        .select(
          `
          recipe_id,
          folder_id,
          created_at,
          recipe:recipes!saved_recipes_recipe_id_fkey(
            id, slug, title, summary, total_minutes, difficulty, cost, region_id, origin_label,
            recipe_meal_types(meal_type_id),
            recipe_photos(storage_path, kind, position)
          )
        `,
        )
        .eq('user_id', userId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useToggleSaveRecipe() {
  return useMutation({
    mutationFn: async ({
      userId,
      recipeId,
      currentlySaved,
    }: {
      userId: string;
      recipeId: string;
      currentlySaved: boolean;
    }) => {
      if (currentlySaved) {
        const { error } = await supabase
          .from('saved_recipes')
          .delete()
          .eq('user_id', userId)
          .eq('recipe_id', recipeId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('saved_recipes')
          .upsert({ user_id: userId, recipe_id: recipeId });
        if (error) throw error;
      }
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: ['saved-ids', vars.userId] });
      const prev = queryClient.getQueryData<{ recipe_id: string; folder_id: string | null }[]>([
        'saved-ids',
        vars.userId,
      ]);
      if (prev) {
        queryClient.setQueryData(
          ['saved-ids', vars.userId],
          vars.currentlySaved
            ? prev.filter((x) => x.recipe_id !== vars.recipeId)
            : [...prev, { recipe_id: vars.recipeId, folder_id: null }],
        );
      }
      return { prev };
    },
    onError: (_err, vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['saved-ids', vars.userId], ctx.prev);
      }
    },
    onSettled: (_d, _e, vars) => {
      queryClient.invalidateQueries({ queryKey: ['saved-ids', vars.userId] });
      queryClient.invalidateQueries({ queryKey: ['saved-recipes', vars.userId] });
    },
  });
}

export function useFolders(userId: string | undefined) {
  return useQuery({
    queryKey: ['folders', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .eq('user_id', userId!)
        .order('position')
        .order('created_at');
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateFolder() {
  return useMutation({
    mutationFn: async ({ userId, name }: { userId: string; name: string }) => {
      const { data, error } = await supabase
        .from('folders')
        .insert({ user_id: userId, name: name.trim() })
        .select('*')
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['folders', vars.userId] });
    },
  });
}

export function useMoveSavedToFolder() {
  return useMutation({
    mutationFn: async ({
      userId,
      recipeId,
      folderId,
    }: {
      userId: string;
      recipeId: string;
      folderId: string | null;
    }) => {
      const { error } = await supabase
        .from('saved_recipes')
        .update({ folder_id: folderId })
        .eq('user_id', userId)
        .eq('recipe_id', recipeId);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['saved-recipes', vars.userId] });
      queryClient.invalidateQueries({ queryKey: ['saved-ids', vars.userId] });
    },
  });
}

export function useShoppingLists(userId: string | undefined) {
  return useQuery({
    queryKey: ['shopping-lists', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('shopping_lists')
        .select('*, shopping_list_items(*)')
        .eq('user_id', userId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []).map((list) => ({
        ...list,
        shopping_list_items: [...(list.shopping_list_items ?? [])].sort(
          (a, b) => a.position - b.position,
        ),
      }));
    },
  });
}

export function useCreateShoppingList() {
  return useMutation({
    mutationFn: async ({
      userId,
      recipeId,
      title,
      servings,
      items,
      mode = 'replace',
      existingListId,
    }: {
      userId: string;
      recipeId: string;
      title: string;
      servings: number;
      items: { recipe_ingredient_id?: string | null; label: string; quantity_text: string }[];
      mode?: 'replace' | 'merge';
      existingListId?: string;
    }) => {
      if (existingListId && mode === 'replace') {
        await supabase.from('shopping_lists').delete().eq('id', existingListId);
      }

      let targetListId = mode === 'merge' ? existingListId : undefined;
      let startPos = 0;

      if (!targetListId) {
        const { data: created, error } = await supabase
          .from('shopping_lists')
          .insert({ user_id: userId, recipe_id: recipeId, title, servings })
          .select('id')
          .single();
        if (error) throw error;
        targetListId = created.id;
      } else {
        const { data: existingItems } = await supabase
          .from('shopping_list_items')
          .select('position')
          .eq('list_id', targetListId);
        startPos = (existingItems?.length ?? 0) + 1;
        await supabase
          .from('shopping_lists')
          .update({ servings })
          .eq('id', targetListId);
      }

      const rows = items.map((item, idx) => ({
        list_id: targetListId!,
        user_id: userId,
        recipe_ingredient_id: item.recipe_ingredient_id ?? null,
        label: item.label,
        quantity_text: item.quantity_text,
        position: startPos + idx,
      }));
      const { error: itemsErr } = await supabase.from('shopping_list_items').insert(rows);
      if (itemsErr) throw itemsErr;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['shopping-lists', vars.userId] });
    },
  });
}

export function useToggleShoppingItem() {
  return useMutation({
    mutationFn: async ({
      itemId,
      checked,
    }: {
      userId: string;
      itemId: string;
      checked: boolean;
    }) => {
      const { error } = await supabase
        .from('shopping_list_items')
        .update({ checked })
        .eq('id', itemId);
      if (error) throw error;
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: ['shopping-lists', vars.userId] });
      const prev = queryClient.getQueryData<
        { id: string; shopping_list_items: { id: string; checked: boolean }[] }[]
      >(['shopping-lists', vars.userId]);
      if (prev) {
        queryClient.setQueryData(
          ['shopping-lists', vars.userId],
          prev.map((list) => ({
            ...list,
            shopping_list_items: list.shopping_list_items.map((item) =>
              item.id === vars.itemId ? { ...item, checked: vars.checked } : item,
            ),
          })),
        );
      }
      return { prev };
    },
    onError: (_e, vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['shopping-lists', vars.userId], ctx.prev);
      }
    },
    onSettled: (_d, _e, vars) => {
      queryClient.invalidateQueries({ queryKey: ['shopping-lists', vars.userId] });
    },
  });
}

export function useClearCheckedItems() {
  return useMutation({
    mutationFn: async ({ listId }: { userId: string; listId: string }) => {
      const { error } = await supabase
        .from('shopping_list_items')
        .delete()
        .eq('list_id', listId)
        .eq('checked', true);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['shopping-lists', vars.userId] });
    },
  });
}

export function useDeleteShoppingList() {
  return useMutation({
    mutationFn: async ({ listId }: { userId: string; listId: string }) => {
      const { error } = await supabase.from('shopping_lists').delete().eq('id', listId);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['shopping-lists', vars.userId] });
    },
  });
}

export function useMyRecipes(userId: string | undefined) {
  return useQuery({
    queryKey: ['my-recipes', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('id, slug, title, status, review_note, total_minutes, difficulty, updated_at')
        .eq('author_id', userId!)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
