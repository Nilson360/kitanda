import {
  createResetPasswordSchema,
  createSignUpSchema,
  getPasswordStrength,
} from '@/lib/validation';

describe('validation schemas', () => {
  test('computes password strength from 0 to 4', () => {
    expect(getPasswordStrength('')).toBe(0);
    expect(getPasswordStrength('abc')).toBe(0);
    expect(getPasswordStrength('abcd1234')).toBe(2);
    expect(getPasswordStrength('Abcd12345678!')).toBe(4);
  });

  test('validates sign-up schema', () => {
    const schema = createSignUpSchema('pt-AO');
    expect(
      schema.safeParse({
        name: 'Maria',
        email: 'maria@exemplo.ao',
        password: 'Password1',
        acceptTerms: true,
      }).success,
    ).toBe(true);

    expect(
      schema.safeParse({
        name: 'M',
        email: 'invalid',
        password: 'short',
        acceptTerms: false,
      }).success,
    ).toBe(false);
  });

  test('validates reset password match', () => {
    const schema = createResetPasswordSchema('pt-AO');
    expect(schema.safeParse({ password: 'Password1', confirmPassword: 'Password2' }).success).toBe(
      false,
    );
    expect(schema.safeParse({ password: 'Password1', confirmPassword: 'Password1' }).success).toBe(
      true,
    );
  });
});
