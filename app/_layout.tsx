import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useFonts } from 'expo-font';
import * as Linking from 'expo-linking';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OfflineBanner, Toast } from '@/components';
import { SessionProvider, useSession } from '@/features/auth/SessionProvider';
import { PushProvider } from '@/features/push/PushProvider';
import { I18nProvider } from '@/i18n/I18nProvider';
import { asyncStoragePersister, queryClient } from '@/lib/queryClient';
import { usePrefsStore } from '@/stores/prefsStore';
import { colors } from '@/theme/tokens';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync().catch(() => {});

function NavigationGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const { isLoading, session, profile } = useSession();
  const hasSeenWelcome = usePrefsStore((s) => s.hasSeenWelcome);
  const promptedWelcomeRef = useRef(false);

  useEffect(() => {
    if (session || hasSeenWelcome) {
      promptedWelcomeRef.current = false;
    }
  }, [hasSeenWelcome, session]);

  useEffect(() => {
    if (isLoading) return;
    const first = segments[0];

    if (
      !session &&
      !hasSeenWelcome &&
      first !== '(auth)' &&
      first !== 'auth' &&
      !promptedWelcomeRef.current
    ) {
      promptedWelcomeRef.current = true;
      router.push('/(auth)/welcome');
      return;
    }

    if (
      session &&
      profile &&
      !profile.onboarding_completed_at &&
      first !== '(onboarding)' &&
      first !== 'auth'
    ) {
      router.replace('/(onboarding)/preferences');
    }
  }, [hasSeenWelcome, isLoading, profile, router, segments, session]);

  useEffect(() => {
    const sub = Linking.addEventListener('url', ({ url }) => {
      const parsed = Linking.parse(url);
      if (parsed.path === 'auth/reset-password') {
        const code = typeof parsed.queryParams?.code === 'string' ? parsed.queryParams.code : undefined;
        router.push({ pathname: '/(auth)/reset-password', params: code ? { code } : undefined });
      } else if (parsed.path === 'auth/callback') {
        const code = typeof parsed.queryParams?.code === 'string' ? parsed.queryParams.code : undefined;
        router.push({ pathname: '/auth/callback', params: code ? { code } : undefined });
      } else if (parsed.path?.startsWith('recipe/')) {
        const slug = parsed.path.replace('recipe/', '');
        if (slug) router.push(`/recipe/${slug}`);
      } else if (parsed.path?.startsWith('category/')) {
        const meal = parsed.path.replace('category/', '');
        if (meal) router.push(`/category/${meal}`);
      } else if (parsed.path === 'notifications') {
        router.push('/notifications');
      } else if (parsed.path === 'regions') {
        const r = typeof parsed.queryParams?.r === 'string' ? parsed.queryParams.r : undefined;
        router.push({ pathname: '/(tabs)/regions', params: r ? { r } : undefined });
      }
    });
    return () => sub.remove();
  }, [router]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.red }} />;
  }

  return (
    <SafeAreaProvider>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ persister: asyncStoragePersister }}
      >
        <I18nProvider>
          <SessionProvider>
            <PushProvider>
              <NavigationGuard>
                <StatusBar style="dark" />
                <View style={{ flex: 1, backgroundColor: colors.bg }}>
                  <OfflineBanner />
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      contentStyle: { backgroundColor: colors.bg },
                    }}
                  >
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen
                      name="(auth)"
                      options={{ presentation: 'modal' }}
                    />
                    <Stack.Screen name="(onboarding)" />
                    <Stack.Screen name="category/[mealType]" />
                    <Stack.Screen name="recipe/[slug]/index" />
                    <Stack.Screen name="recipe/[slug]/ingredients" />
                    <Stack.Screen name="recipe/[slug]/cook" />
                    <Stack.Screen name="recipe/[slug]/story" />
                    <Stack.Screen
                      name="publish/index"
                      options={{ presentation: 'modal' }}
                    />
                    <Stack.Screen name="notifications" />
                    <Stack.Screen name="account" />
                    <Stack.Screen name="auth/callback" />
                    <Stack.Screen name="dev/catalog" />
                  </Stack>
                  <Toast />
                </View>
              </NavigationGuard>
            </PushProvider>
          </SessionProvider>
        </I18nProvider>
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}
