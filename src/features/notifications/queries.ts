import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import type { Database } from '@/lib/database.types';
import { queryClient } from '@/lib/queryClient';
import { supabase } from '@/lib/supabase';

const PAGE_SIZE = 20;

export function useNotifications(userId: string | undefined) {
  return useInfiniteQuery({
    queryKey: ['notifications', userId],
    enabled: Boolean(userId),
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const from = pageParam;
      const to = pageParam + PAGE_SIZE - 1;
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId!)
        .order('created_at', { ascending: false })
        .range(from, to);
      if (error) throw error;
      return data ?? [];
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.length * PAGE_SIZE;
    },
  });
}

export function useUnreadNotificationCount(userId: string | undefined) {
  return useQuery({
    queryKey: ['notifications-unread', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId!)
        .is('read_at', null);
      if (error) throw error;
      return count ?? 0;
    },
  });
}

export function useMarkNotificationRead() {
  return useMutation({
    mutationFn: async ({ id }: { userId: string; id: string }) => {
      const { error } = await supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['notifications', vars.userId] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread', vars.userId] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  return useMutation({
    mutationFn: async ({ userId }: { userId: string }) => {
      const { error } = await supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('user_id', userId)
        .is('read_at', null);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      queryClient.invalidateQueries({ queryKey: ['notifications', vars.userId] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread', vars.userId] });
    },
  });
}

export function useUpdateNotificationPrefs() {
  return useMutation({
    mutationFn: async ({
      userId,
      patch,
    }: {
      userId: string;
      patch: Partial<Database['public']['Tables']['notification_prefs']['Update']>;
    }) => {
      const { error } = await supabase
        .from('notification_prefs')
        .update(patch)
        .eq('user_id', userId);
      if (error) throw error;
    },
  });
}
