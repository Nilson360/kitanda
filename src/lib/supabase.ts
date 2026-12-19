import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { AppState, type AppStateStatus } from 'react-native';
import type { Database } from './database.types';
import { largeSecureStore } from './storage';

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:56321';
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'placeholder-publishable-key';
export const APP_DOMAIN = process.env.EXPO_PUBLIC_APP_DOMAIN ?? 'kitanda.ao';

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: largeSecureStore,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});

let appStateListenerRegistered = false;

export function registerSupabaseAppStateListener(): void {
  if (appStateListenerRegistered) return;
  appStateListenerRegistered = true;
  AppState.addEventListener('change', (state: AppStateStatus) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
