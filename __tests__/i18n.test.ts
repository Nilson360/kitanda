import { DEFAULT_LOCALE, dictionaries, mapAuthError, translate } from '@/i18n';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe('multi-language i18n', () => {
  test('default locale is pt-AO', () => {
    expect(DEFAULT_LOCALE).toBe('pt-AO');
  });

  test('all 4 locales have exact key parity with pt-AO', () => {
    const baseKeys = collectKeys(dictionaries['pt-AO'] as unknown as Record<string, unknown>);
    for (const locale of ['en', 'fr', 'es'] as const) {
      const targetKeys = collectKeys(dictionaries[locale] as unknown as Record<string, unknown>);
      expect(targetKeys).toEqual(baseKeys);
    }
  });

  test('interpolates parameters across locales', () => {
    expect(translate('pt-AO', 'home.greetingUser', { name: 'Ana' })).toBe('Olá, Ana!');
    expect(translate('en', 'home.greetingUser', { name: 'Ana' })).toBe('Hello, Ana!');
    expect(translate('fr', 'home.greetingUser', { name: 'Ana' })).toBe('Bonjour, Ana !');
    expect(translate('es', 'home.greetingUser', { name: 'Ana' })).toBe('¡Hola, Ana!');
  });

  test('maps auth errors in active locale', () => {
    expect(mapAuthError('pt-AO', new Error('Invalid login credentials'))).toContain(
      'Email ou palavra-passe errados',
    );
    expect(mapAuthError('en', new Error('Invalid login credentials'))).toContain(
      'Incorrect email or password',
    );
  });
});
