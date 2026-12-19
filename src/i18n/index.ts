import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { ptAO } from './pt-AO';
import { DEFAULT_LOCALE, LOCALE_OPTIONS, type DeepStringRecord, type Locale } from './types';

export type Dictionary = DeepStringRecord<typeof ptAO>;

export const dictionaries: Record<Locale, Dictionary> = {
  'pt-AO': ptAO,
  en,
  fr,
  es,
};

export function isValidLocale(value: unknown): value is Locale {
  return value === 'pt-AO' || value === 'en' || value === 'fr' || value === 'es';
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export type TranslationParams = Record<string, string | number>;

function resolvePath(obj: unknown, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

export function translate(
  locale: Locale,
  path: string,
  params?: TranslationParams,
): string {
  const raw =
    resolvePath(getDictionary(locale), path) ??
    resolvePath(dictionaries[DEFAULT_LOCALE], path) ??
    path;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`,
  );
}

export function getMealLabel(locale: Locale, mealId: string, short = false): string {
  const dict = getDictionary(locale);
  const map = (short ? dict.mealTypesShort : dict.mealTypes) as Record<string, string>;
  return map[mealId] ?? mealId;
}

export function getMealHint(locale: Locale, mealId: string): string {
  const dict = getDictionary(locale);
  return (dict.mealHints as Record<string, string>)[mealId] ?? '';
}

export function getRegionName(locale: Locale, regionId: string | null | undefined, fallback?: string): string {
  if (!regionId) return fallback ?? translate(locale, 'common.wholeCountryShort');
  const dict = getDictionary(locale);
  return (dict.regions as Record<string, string>)[regionId] ?? fallback ?? regionId;
}

export function getRegionDescription(
  locale: Locale,
  regionId: string,
  fallback?: string | null,
): string {
  const dict = getDictionary(locale);
  return (dict.regionDescriptions as Record<string, string>)[regionId] ?? fallback ?? '';
}

export function getRegionProvincesText(locale: Locale, regionId: string): string {
  const dict = getDictionary(locale);
  return (dict.regionProvincesText as Record<string, string>)[regionId] ?? '';
}

export function getDietaryLabel(locale: Locale, tagId: string, fallback?: string): string {
  const dict = getDictionary(locale);
  return (dict.dietaryTags as Record<string, string>)[tagId] ?? fallback ?? tagId;
}

export function getDifficultyLabel(locale: Locale, difficulty: string): string {
  const dict = getDictionary(locale);
  return (dict.difficulties as Record<string, string>)[difficulty] ?? difficulty;
}

export function getCostLabel(locale: Locale, cost: string): string {
  const dict = getDictionary(locale);
  return (dict.costs as Record<string, string>)[cost] ?? cost;
}

export function getDishTypeLabel(locale: Locale, dishType: string): string {
  const dict = getDictionary(locale);
  return (dict.dishTypes as Record<string, string>)[dishType] ?? dishType;
}

export function getRecipeStatusLabel(locale: Locale, status: string): string {
  const dict = getDictionary(locale);
  return (dict.recipeStatuses as Record<string, string>)[status] ?? status;
}

export function getUnitLabel(locale: Locale, unit: string): string {
  const dict = getDictionary(locale);
  return (dict.units as Record<string, string>)[unit] ?? unit;
}

export function mapAuthError(locale: Locale, error: unknown): string {
  const dict = getDictionary(locale).auth.errors;
  const msg =
    error instanceof Error
      ? error.message.toLowerCase()
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message).toLowerCase()
        : '';
  if (msg.includes('invalid login') || msg.includes('invalid credentials') || msg.includes('wrong password')) {
    return dict.invalidCredentials;
  }
  if (msg.includes('already registered') || msg.includes('user already exists') || msg.includes('already exists')) {
    return dict.emailExists;
  }
  if (msg.includes('email not confirmed')) {
    return dict.emailNotConfirmed;
  }
  if (msg.includes('weak password') || msg.includes('password should be')) {
    return dict.weakPassword;
  }
  if (msg.includes('network') || msg.includes('fetch failed') || msg.includes('offline')) {
    return dict.network;
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return dict.rateLimit;
  }
  if (msg.includes('play services')) {
    return dict.playServices;
  }
  if (msg.includes('google native unavailable')) {
    return dict.googleUnavailable;
  }
  return dict.default;
}

export { DEFAULT_LOCALE, LOCALE_OPTIONS };
export type { Locale };
