import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSession } from '@/features/auth/SessionProvider';
import { supabase } from '@/lib/supabase';
import { colors } from '@/theme/tokens';

export default function AuthCallbackScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const router = useRouter();
  const { refreshProfile, replayPendingAction } = useSession();

  useEffect(() => {
    let active = true;
    (async () => {
      if (code) {
        try {
          await supabase.auth.exchangeCodeForSession(code);
        } catch {
          // Proceed to check existing session
        }
      }
      if (!active) return;
      const profile = await refreshProfile();
      if (!active) return;
      if (profile && !profile.onboarding_completed_at) {
        router.replace('/(onboarding)/preferences');
      } else {
        router.replace('/(tabs)');
        replayPendingAction();
      }
    })();
    return () => {
      active = false;
    };
  }, [code, refreshProfile, replayPendingAction, router]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <ActivityIndicator size="large" color={colors.red} />
    </View>
  );
}
