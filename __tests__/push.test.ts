import { TurboModuleRegistry } from 'react-native';
import {
  hasPushPermission,
  registerPushToken,
  requestPushPermission,
  setupPushListeners,
  unregisterPushToken,
} from '@/lib/push';

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      upsert: jest.fn(() => Promise.resolve({ error: null })),
      delete: jest.fn(() => ({ eq: jest.fn(() => Promise.resolve({ error: null })) })),
    })),
  },
}));

describe('push helpers without native Firebase modules', () => {
  const originalGet = TurboModuleRegistry.get;

  beforeEach(() => {
    TurboModuleRegistry.get = jest.fn(() => null);
  });

  afterEach(() => {
    TurboModuleRegistry.get = originalGet;
  });

  test('setupPushListeners returns noop cleanup without throwing', () => {
    const cleanup = setupPushListeners({
      onForegroundMessage: jest.fn(),
      onOpenRoute: jest.fn(),
    });
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });

  test('registerPushToken and unregisterPushToken resolve safely', async () => {
    await expect(registerPushToken('user-1')).resolves.toBeNull();
    await expect(unregisterPushToken()).resolves.toBeUndefined();
  });

  test('requestPushPermission and hasPushPermission return false safely', async () => {
    await expect(requestPushPermission()).resolves.toBe(false);
    await expect(hasPushPermission()).resolves.toBe(false);
  });
});
