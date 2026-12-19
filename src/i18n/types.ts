export type Locale = 'pt-AO' | 'en' | 'fr' | 'es';

export const DEFAULT_LOCALE: Locale = 'pt-AO';

export interface LocaleOption {
  code: Locale;
  label: string;
  nativeLabel: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'pt-AO', label: 'Português (Angola)', nativeLabel: 'Português (Angola)' },
  { code: 'en', label: 'Inglês', nativeLabel: 'English' },
  { code: 'fr', label: 'Francês', nativeLabel: 'Français' },
  { code: 'es', label: 'Espanhol', nativeLabel: 'Español' },
];

export type TranslationValue = string | { [key: string]: TranslationValue };
export type DeepStringRecord<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringRecord<T[K]>;
};
