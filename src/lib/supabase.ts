import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import { AppState, type AppStateStatus } from 'react-native';
import type { Database } from './database.types';
import { largeSecureStore } from './storage';

function extractDevHost(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  const manifest2DebuggerHost = (
    Constants as unknown as {
      manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } };
    }
  ).manifest2?.extra?.expoGo?.debuggerHost;
  const candidate = hostUri ?? manifest2DebuggerHost;
  if (!candidate) return null;
  const host = candidate.split(':')[0]?.trim();
  if (!host || host === '127.0.0.1' || host === 'localhost') return null;
  return host;
}

export function resolveSupabaseUrl(rawUrl: string): string {
  if (!__DEV__) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname !== '127.0.0.1' && parsed.hostname !== 'localhost') {
      return rawUrl;
    }
    const devHost = extractDevHost();
    if (!devHost) return rawUrl;
    parsed.hostname = devHost;
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return rawUrl;
  }
}

export const SUPABASE_URL = resolveSupabaseUrl(
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:56321',
);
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
