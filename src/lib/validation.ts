import { z } from 'zod';
import { translate, type Locale } from '@/i18n';

export function getPasswordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-zA-Z]/.test(password) && /\d/.test(password)) score++;
  if (password.length >= 12) score++;
  if (/[^a-zA-Z0-9]/.test(password) || (/[a-z]/.test(password) && /[A-Z]/.test(password))) {
    score++;
  }
  return Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
}

export function createSignUpSchema(locale: Locale) {
  return z.object({
    name: z.string().trim().min(2, translate(locale, 'auth.validation.nameRequired')),
    email: z.string().trim().email(translate(locale, 'auth.validation.emailInvalid')),
    password: z
      .string()
      .min(8, translate(locale, 'auth.validation.passwordMin'))
      .regex(/[a-zA-Z]/, translate(locale, 'auth.validation.passwordLettersNumbers'))
      .regex(/\d/, translate(locale, 'auth.validation.passwordLettersNumbers')),
    acceptTerms: z.boolean().refine((v) => v === true, {
      message: translate(locale, 'auth.validation.termsRequired'),
    }),
  });
}

export function createSignInSchema(locale: Locale) {
  return z.object({
    email: z.string().trim().email(translate(locale, 'auth.validation.emailInvalid')),
    password: z.string().min(1, translate(locale, 'auth.validation.passwordMin')),
  });
}

export function createForgotPasswordSchema(locale: Locale) {
  return z.object({
    email: z.string().trim().email(translate(locale, 'auth.validation.emailInvalid')),
  });
}

export function createResetPasswordSchema(locale: Locale) {
  return z
    .object({
      password: z
        .string()
        .min(8, translate(locale, 'auth.validation.passwordMin'))
        .regex(/[a-zA-Z]/, translate(locale, 'auth.validation.passwordLettersNumbers'))
        .regex(/\d/, translate(locale, 'auth.validation.passwordLettersNumbers')),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: translate(locale, 'auth.validation.passwordsMismatch'),
      path: ['confirmPassword'],
    });
}
