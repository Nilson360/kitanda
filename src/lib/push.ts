import * as Application from 'expo-application';
import { PermissionsAndroid, Platform, TurboModuleRegistry } from 'react-native';
import { supabase } from './supabase';

type MessagingModule = typeof import('@react-native-firebase/messaging');
type AppModule = typeof import('@react-native-firebase/app');

function hasFirebaseNativeModules(): boolean {
  if (Platform.OS === 'web') {
    return false;
  }
  return Boolean(
    TurboModuleRegistry.get('NativeRNFBTurboApp') &&
      TurboModuleRegistry.get('NativeRNFBTurboMessaging'),
  );
}

function getMessagingInstance() {
  if (!hasFirebaseNativeModules()) {
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const appMod = require('@react-native-firebase/app') as AppModule;
    if (!appMod.getApps || appMod.getApps().length === 0) {
      return null;
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const msgMod = require('@react-native-firebase/messaging') as MessagingModule;
    return { messaging: msgMod.getMessaging(), mod: msgMod };
  } catch {
    return null;
  }
}

export async function requestPushPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    if (Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        return false;
      }
    }
    const inst = getMessagingInstance();
    if (!inst) return false;
    return true;
  }

  const inst = getMessagingInstance();
  if (!inst) return false;
  const authStatus = await inst.mod.requestPermission(inst.messaging);
  return (
    authStatus === inst.mod.AuthorizationStatus.AUTHORIZED ||
    authStatus === inst.mod.AuthorizationStatus.PROVISIONAL
  );
}

export async function hasPushPermission(): Promise<boolean> {
  const inst = getMessagingInstance();
  if (!inst) return false;
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }
  const authStatus = await inst.mod.hasPermission(inst.messaging);
  return (
    authStatus === inst.mod.AuthorizationStatus.AUTHORIZED ||
    authStatus === inst.mod.AuthorizationStatus.PROVISIONAL
  );
}

export async function registerPushToken(userId: string): Promise<string | null> {
  const inst = getMessagingInstance();
  if (!inst) return null;
  try {
    const token = await inst.mod.getToken(inst.messaging);
    if (!token) return null;
    await supabase.from('push_tokens').upsert(
      {
        user_id: userId,
        token,
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
        device_name: Application.applicationName ?? 'Kitanda device',
        app_version: Application.nativeApplicationVersion ?? '1.0.0',
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: 'token' },
    );
    return token;
  } catch {
    return null;
  }
}

export async function unregisterPushToken(): Promise<void> {
  const inst = getMessagingInstance();
  if (!inst) return;
  try {
    const token = await inst.mod.getToken(inst.messaging);
    if (token) {
      await supabase.from('push_tokens').delete().eq('token', token);
    }
    await inst.mod.deleteToken(inst.messaging);
  } catch {
    // Graceful no-op when offline or unconfigured
  }
}

export interface PushListenersOptions {
  userId?: string;
  onForegroundMessage: (title: string, body: string, route?: string) => void;
  onOpenRoute: (route: string) => void;
}

export function setupPushListeners({
  userId,
  onForegroundMessage,
  onOpenRoute,
}: PushListenersOptions): () => void {
  const inst = getMessagingInstance();
  if (!inst) return () => {};

  const unsubs: (() => void)[] = [];

  if (userId) {
    unsubs.push(
      inst.mod.onTokenRefresh(inst.messaging, async (newToken) => {
        try {
          await supabase.from('push_tokens').upsert(
            {
              user_id: userId,
              token: newToken,
              platform: Platform.OS === 'ios' ? 'ios' : 'android',
              device_name: Application.applicationName ?? 'Kitanda device',
              app_version: Application.nativeApplicationVersion ?? '1.0.0',
              last_seen_at: new Date().toISOString(),
            },
            { onConflict: 'token' },
          );
        } catch {
          // ignore
        }
      }),
    );
  }

  unsubs.push(
    inst.mod.onMessage(inst.messaging, (remoteMessage) => {
      const title = remoteMessage.notification?.title ?? 'Kitanda';
      const body = remoteMessage.notification?.body ?? '';
      const route =
        typeof remoteMessage.data?.route === 'string' ? remoteMessage.data.route : undefined;
      onForegroundMessage(title, body, route);
    }),
  );

  unsubs.push(
    inst.mod.onNotificationOpenedApp(inst.messaging, (remoteMessage) => {
      const route =
        typeof remoteMessage.data?.route === 'string' ? remoteMessage.data.route : undefined;
      if (route) onOpenRoute(route);
    }),
  );

  inst.mod
    .getInitialNotification(inst.messaging)
    .then((remoteMessage) => {
      const route =
        typeof remoteMessage?.data?.route === 'string' ? remoteMessage.data.route : undefined;
      if (route) onOpenRoute(route);
    })
    .catch(() => {});

  return () => {
    unsubs.forEach((fn) => fn());
  };
}
