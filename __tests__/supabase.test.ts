import Constants from 'expo-constants';
import { resolveSupabaseUrl, supabase } from '@/lib/supabase';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: { hostUri: '192.168.1.42:8081' },
  },
}));

describe('resolveSupabaseUrl', () => {
  const originalHostUri = Constants.expoConfig?.hostUri;

  afterEach(() => {
    if (Constants.expoConfig) {
      Constants.expoConfig.hostUri = originalHostUri;
    }
  });

  afterAll(() => {
    supabase.auth.stopAutoRefresh();
  });

  it('rewrites 127.0.0.1 to Metro LAN IP and preserves port', () => {
    if (Constants.expoConfig) {
      Constants.expoConfig.hostUri = '192.168.1.42:8081';
    }
    expect(resolveSupabaseUrl('http://127.0.0.1:56321')).toBe('http://192.168.1.42:56321');
  });

  it('rewrites localhost to Metro LAN IP and preserves port', () => {
    if (Constants.expoConfig) {
      Constants.expoConfig.hostUri = '10.0.0.15:8081';
    }
    expect(resolveSupabaseUrl('http://localhost:56321')).toBe('http://10.0.0.15:56321');
  });

  it('leaves production HTTPS URLs untouched', () => {
    expect(resolveSupabaseUrl('https://xyz.supabase.co')).toBe('https://xyz.supabase.co');
  });

  it('returns rawUrl unchanged when no LAN hostUri is available', () => {
    if (Constants.expoConfig) {
      Constants.expoConfig.hostUri = undefined;
    }
    expect(resolveSupabaseUrl('http://127.0.0.1:56321')).toBe('http://127.0.0.1:56321');
  });
});
