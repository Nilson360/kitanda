import { useMutation } from '@tanstack/react-query';
import * as ImageManipulator from 'expo-image-manipulator';
import type { Database } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async ({
      userId,
      patch,
    }: {
      userId: string;
      patch: Partial<Database['public']['Tables']['profiles']['Update']>;
    }) => {
      const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
      if (error) throw error;
    },
  });
}

export function useUploadAvatar() {
  return useMutation({
    mutationFn: async ({ userId, uri }: { userId: string; uri: string }) => {
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 512, height: 512 } }],
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
      );
      const resp = await fetch(manipulated.uri);
      const blob = await resp.blob();
      const path = `${userId}/avatar.jpg`;
      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: true });
      if (uploadErr) throw uploadErr;
      const { error: dbErr } = await supabase
        .from('profiles')
        .update({ avatar_path: path })
        .eq('id', userId);
      if (dbErr) throw dbErr;
      return path;
    },
  });
}
