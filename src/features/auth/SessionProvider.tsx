import type { Session, User } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { useRouter } from 'expo-router';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, TurboModuleRegistry } from 'react-native';
import { isValidLocale } from '@/i18n';
import type { Database } from '@/lib/database.types';
import { unregisterPushToken } from '@/lib/push';
import { queryClient } from '@/lib/queryClient';
import { registerSupabaseAppStateListener, supabase } from '@/lib/supabase';
import { usePrefsStore, type PendingGuestAction } from '@/stores/prefsStore';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type NotificationPrefs = Database['public']['Tables']['notification_prefs']['Row'];

interface SessionContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  notificationPrefs: NotificationPrefs | null;
  isLoading: boolean;
  isGuest: boolean;
  refreshProfile: () => Promise<Profile | null>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  signInWithGoogle: () => Promise<{ cancelled?: boolean }>;
  signInWithApple: () => Promise<{ cancelled?: boolean }>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  replayPendingAction: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const setStoredLocale = usePrefsStore((s) => s.setLocale);
  const consumePendingAction = usePrefsStore((s) => s.consumePendingAction);

  const fetchProfileData = useCallback(
    async (userId: string): Promise<Profile | null> => {
      try {
        const [{ data: prof }, { data: prefs }] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
          supabase.from('notification_prefs').select('*').eq('user_id', userId).maybeSingle(),
        ]);
        if (prof) {
          setProfile(prof);
          if (isValidLocale(prof.locale)) {
            setStoredLocale(prof.locale);
          }
        }
        if (prefs) {
          setNotificationPrefs(prefs);
        }
        return prof ?? null;
      } catch {
        return null;
      }
    },
    [setStoredLocale],
  );

  useEffect(() => {
    registerSupabaseAppStateListener();
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user) {
          await fetchProfileData(data.session.user.id);
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        fetchProfileData(nextSession.user.id).catch(() => {});
      } else {
        setProfile(null);
        setNotificationPrefs(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [fetchProfileData]);

  const refreshProfile = useCallback(async () => {
    const uid = session?.user?.id;
    if (!uid) return null;
    return fetchProfileData(uid);
  }, [fetchProfileData, session?.user?.id]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.session?.user) {
      setSession(data.session);
      await fetchProfileData(data.session.user.id);
    }
  }, [fetchProfileData]);

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: 'kitanda://auth/callback',
        },
      });
      if (error) throw error;
      if (data.session?.user) {
        setSession(data.session);
        await fetchProfileData(data.session.user.id);
        return { needsConfirmation: false };
      }
      return { needsConfirmation: true };
    },
    [fetchProfileData],
  );

  const signInWithGoogle = useCallback(async (): Promise<{ cancelled?: boolean }> => {
    if (Platform.OS === 'web' || !TurboModuleRegistry.get('RNGoogleSignin')) {
      throw new Error('google native unavailable');
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { GoogleSignin, statusCodes } = require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin');
    try {
      GoogleSignin.configure({
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      });
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const res = await GoogleSignin.signIn();
      if (res.type === 'cancelled') {
        return { cancelled: true };
      }
      const idToken = res.data?.idToken;
      if (!idToken) {
        throw new Error('Google ID token missing');
      }
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });
      if (error) throw error;
      if (data.session?.user) {
        setSession(data.session);
        await fetchProfileData(data.session.user.id);
      }
      return {};
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code;
      if (code === statusCodes.SIGN_IN_CANCELLED) return { cancelled: true };
      if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('play services not available');
      }
      throw e;
    }
  }, [fetchProfileData]);

  const signInWithApple = useCallback(async (): Promise<{ cancelled?: boolean }> => {
    if (Platform.OS !== 'ios') return { cancelled: true };
    try {
      const rawNonce = Crypto.randomUUID();
      const hashedNonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        rawNonce,
      );
      const cred = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });
      if (!cred.identityToken) throw new Error('Apple identity token missing');
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: cred.identityToken,
        nonce: rawNonce,
      });
      if (error) throw error;

      const fullName = [cred.fullName?.givenName, cred.fullName?.familyName]
        .filter(Boolean)
        .join(' ');
      if (fullName) {
        await supabase.auth.updateUser({ data: { full_name: fullName } });
      }
      if (cred.authorizationCode) {
        supabase.functions
          .invoke('apple-token', { body: { authorizationCode: cred.authorizationCode } })
          .catch(() => {});
      }
      if (data.session?.user) {
        setSession(data.session);
        await fetchProfileData(data.session.user.id);
      }
      return {};
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code;
      if (code === 'ERR_REQUEST_CANCELED') return { cancelled: true };
      throw e;
    }
  }, [fetchProfileData]);

  const signOut = useCallback(async () => {
    await unregisterPushToken();
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setNotificationPrefs(null);
    queryClient.clear();
  }, []);

  const deleteAccount = useCallback(async () => {
    const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
    if (error) throw error;
    await unregisterPushToken();
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setNotificationPrefs(null);
    queryClient.clear();
  }, []);

  const replayPendingAction = useCallback(() => {
    const action = consumePendingAction();
    if (!action) return;
    const uid = session?.user?.id;
    switch (action.type) {
      case 'save':
        if (uid) {
          supabase
            .from('saved_recipes')
            .upsert({ user_id: uid, recipe_id: action.recipeId })
            .then(() => {
              queryClient.invalidateQueries({ queryKey: ['saved-recipes'] });
              queryClient.invalidateQueries({ queryKey: ['saved-ids'] });
            });
        }
        break;
      case 'rate':
        if (uid) {
          supabase
            .from('ratings')
            .upsert({ user_id: uid, recipe_id: action.recipeId, stars: action.stars })
            .then(() => {
              if (action.slug) {
                queryClient.invalidateQueries({ queryKey: ['recipe', action.slug] });
              }
            });
        }
        break;
      case 'publish':
        router.push('/publish');
        break;
      case 'notifications':
        router.push('/notifications');
        break;
      case 'shopping_list':
        router.push(`/recipe/${action.slug}/ingredients`);
        break;
      case 'cook_photo':
      case 'story_contribution':
        if (action.slug) {
          router.push(
            action.type === 'story_contribution'
              ? `/recipe/${action.slug}/story`
              : `/recipe/${action.slug}`,
          );
        }
        break;
    }
  }, [consumePendingAction, router, session?.user?.id]);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      notificationPrefs,
      isLoading,
      isGuest: !session?.user,
      refreshProfile,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInWithApple,
      signOut,
      deleteAccount,
      replayPendingAction,
    }),
    [
      deleteAccount,
      isLoading,
      notificationPrefs,
      profile,
      refreshProfile,
      replayPendingAction,
      session,
      signInWithApple,
      signInWithEmail,
      signInWithGoogle,
      signOut,
      signUpWithEmail,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return ctx;
}

export function useRequireAuth() {
  const { isGuest } = useSession();
  const router = useRouter();
  const setPendingAction = usePrefsStore((s) => s.setPendingAction);

  return useCallback(
    (action: PendingGuestAction, onAuthenticated: () => void) => {
      if (!isGuest) {
        onAuthenticated();
        return true;
      }
      setPendingAction(action);
      router.push('/(auth)/welcome?modal=1');
      return false;
    },
    [isGuest, router, setPendingAction],
  );
}
