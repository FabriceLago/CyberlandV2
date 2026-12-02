export type AppLanguage = 'fr' | 'en' | 'es' | 'de' | 'ar';

export interface LanguageMeta {
  code: AppLanguage;
  shortCode: string;
  nativeName: string;
  englishName: string;
  speechLang: string;
  locale: string;
  dir: 'ltr' | 'rtl';
}

export const DEFAULT_LANGUAGE: AppLanguage = 'fr';

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'fr',
    shortCode: 'FR',
    nativeName: 'Français',
    englishName: 'French',
    speechLang: 'fr-FR',
    locale: 'fr-FR',
    dir: 'ltr',
  },
  {
    code: 'en',
    shortCode: 'EN',
    nativeName: 'English',
    englishName: 'English',
    speechLang: 'en-US',
    locale: 'en-US',
    dir: 'ltr',
  },
  {
    code: 'es',
    shortCode: 'ES',
    nativeName: 'Español',
    englishName: 'Spanish',
    speechLang: 'es-ES',
    locale: 'es-ES',
    dir: 'ltr',
  },
  {
    code: 'de',
    shortCode: 'DE',
    nativeName: 'Deutsch',
    englishName: 'German',
    speechLang: 'de-DE',
    locale: 'de-DE',
    dir: 'ltr',
  },
  {
    code: 'ar',
    shortCode: 'AR',
    nativeName: 'العربية',
    englishName: 'Arabic',
    speechLang: 'ar-SA',
    locale: 'ar-SA',
    dir: 'rtl',
  },
];

export function isSupportedLanguage(value: unknown): value is AppLanguage {
  return (
    value === 'fr' ||
    value === 'en' ||
    value === 'es' ||
    value === 'de' ||
    value === 'ar'
  );
}

export function getLanguageMeta(lang: AppLanguage): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];
}
