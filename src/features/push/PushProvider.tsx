import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { useSession } from '@/features/auth/SessionProvider';
import { registerPushToken, setupPushListeners } from '@/lib/push';
import { queryClient } from '@/lib/queryClient';
import { useToastStore } from '@/stores/toastStore';

function navigateFromRoute(router: ReturnType<typeof useRouter>, rawRoute: string) {
  const cleaned = rawRoute.replace(/^kitanda:\/\//, '/');
  if (cleaned.startsWith('/recipe/')) {
    router.push(cleaned as `/recipe/${string}`);
  } else if (cleaned.startsWith('/category/')) {
    router.push(cleaned as `/category/${string}`);
  } else if (cleaned.startsWith('/regions')) {
    router.push(cleaned as '/(tabs)/regions');
  } else if (cleaned.startsWith('/notifications')) {
    router.push('/notifications');
  } else {
    router.push('/(tabs)');
  }
}

export function PushProvider({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const router = useRouter();
  const showToast = useToastStore((s) => s.showToast);

  useEffect(() => {
    if (user?.id) {
      registerPushToken(user.id).catch(() => {});
    }
  }, [user?.id]);

  useEffect(() => {
    const cleanup = setupPushListeners({
      userId: user?.id,
      onForegroundMessage: (title, body, route) => {
        showToast({
          message: body ? `${title} — ${body}` : title,
          variant: 'info',
          onAction: route ? () => navigateFromRoute(router, route) : undefined,
        });
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
      },
      onOpenRoute: (route) => {
        navigateFromRoute(router, route);
      },
    });
    return cleanup;
  }, [router, showToast, user?.id]);

  return <>{children}</>;
}
