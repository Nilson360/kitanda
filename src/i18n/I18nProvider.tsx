import React, { createContext, useCallback, useContext, useMemo } from 'react';
import {
  DEFAULT_LOCALE,
  getCostLabel,
  getDictionary,
  getDietaryLabel,
  getDifficultyLabel,
  getDishTypeLabel,
  getMealHint,
  getMealLabel,
  getRecipeStatusLabel,
  getRegionDescription,
  getRegionName,
  getRegionProvincesText,
  getUnitLabel,
  LOCALE_OPTIONS,
  mapAuthError,
  translate,
  type Dictionary,
  type Locale,
  type TranslationParams,
} from '@/i18n';
import { usePrefsStore } from '@/stores/prefsStore';
import { supabase } from '@/lib/supabase';

interface I18nContextValue {
  locale: Locale;
  dict: Dictionary;
  setLocale: (locale: Locale, userId?: string) => Promise<void>;
  t: (path: string, params?: TranslationParams) => string;
  mealLabel: (id: string, short?: boolean) => string;
  mealHint: (id: string) => string;
  regionName: (id: string | null | undefined, fallback?: string) => string;
  regionDescription: (id: string, fallback?: string | null) => string;
  regionProvincesText: (id: string) => string;
  dietaryLabel: (id: string, fallback?: string) => string;
  difficultyLabel: (difficulty: string) => string;
  costLabel: (cost: string) => string;
  dishTypeLabel: (dishType: string) => string;
  recipeStatusLabel: (status: string) => string;
  unitLabel: (unit: string) => string;
  authError: (error: unknown) => string;
  localeOptions: typeof LOCALE_OPTIONS;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = usePrefsStore((s) => s.locale) ?? DEFAULT_LOCALE;
  const setStoredLocale = usePrefsStore((s) => s.setLocale);

  const setLocale = useCallback(
    async (next: Locale, userId?: string) => {
      setStoredLocale(next);
      if (userId) {
        try {
          await supabase.from('profiles').update({ locale: next }).eq('id', userId);
        } catch {
          // Ignore sync failure when offline; local preference is already saved
        }
      }
    },
    [setStoredLocale],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
      setLocale,
      t: (path, params) => translate(locale, path, params),
      mealLabel: (id, short) => getMealLabel(locale, id, short),
      mealHint: (id) => getMealHint(locale, id),
      regionName: (id, fallback) => getRegionName(locale, id, fallback),
      regionDescription: (id, fallback) => getRegionDescription(locale, id, fallback),
      regionProvincesText: (id) => getRegionProvincesText(locale, id),
      dietaryLabel: (id, fallback) => getDietaryLabel(locale, id, fallback),
      difficultyLabel: (d) => getDifficultyLabel(locale, d),
      costLabel: (c) => getCostLabel(locale, c),
      dishTypeLabel: (d) => getDishTypeLabel(locale, d),
      recipeStatusLabel: (s) => getRecipeStatusLabel(locale, s),
      unitLabel: (u) => getUnitLabel(locale, u),
      authError: (err) => mapAuthError(locale, err),
      localeOptions: LOCALE_OPTIONS,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // Safe fallback for isolated unit tests rendering outside provider
    const locale = DEFAULT_LOCALE;
    return {
      locale,
      dict: getDictionary(locale),
      setLocale: async () => {},
      t: (path, params) => translate(locale, path, params),
      mealLabel: (id, short) => getMealLabel(locale, id, short),
      mealHint: (id) => getMealHint(locale, id),
      regionName: (id, fallback) => getRegionName(locale, id, fallback),
      regionDescription: (id, fallback) => getRegionDescription(locale, id, fallback),
      regionProvincesText: (id) => getRegionProvincesText(locale, id),
      dietaryLabel: (id, fallback) => getDietaryLabel(locale, id, fallback),
      difficultyLabel: (d) => getDifficultyLabel(locale, d),
      costLabel: (c) => getCostLabel(locale, c),
      dishTypeLabel: (d) => getDishTypeLabel(locale, d),
      recipeStatusLabel: (s) => getRecipeStatusLabel(locale, s),
      unitLabel: (u) => getUnitLabel(locale, u),
      authError: (err) => mapAuthError(locale, err),
      localeOptions: LOCALE_OPTIONS,
    };
  }
  return ctx;
}
