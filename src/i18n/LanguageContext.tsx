import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppLanguage,
  DEFAULT_LANGUAGE,
  getLanguageMeta,
  isSupportedLanguage,
  LanguageMeta,
} from './types';
import { translate, TranslationKey } from './uiTranslations';
import { WholeAppDomTranslator } from './domTranslator';
import { subscribeTranslatingState, translateTextNow } from './translationClient';

const LANG_STORAGE_KEY = 'cyberland_lang_v1';
const BILINGUAL_STORAGE_KEY = 'cyberland_bilingual_terms_v1';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  meta: LanguageMeta;
  isRtl: boolean;
  bilingualTerms: boolean;
  setBilingualTerms: (enabled: boolean) => void;
  isTranslating: boolean;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  translateDynamic: (text: string) => Promise<string>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(stored)) return stored;
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_LANGUAGE;
}

function loadInitialBilingual(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(BILINGUAL_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(loadInitialLanguage);
  const [bilingualTerms, setBilingualState] = useState<boolean>(loadInitialBilingual);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const translatorRef = useRef<WholeAppDomTranslator | null>(null);

  const meta = useMemo(() => getLanguageMeta(lang), [lang]);

  useEffect(() => {
    const unsubscribe = subscribeTranslatingState((busy) => {
      setIsTranslating(busy);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = meta.dir;
    }
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang, meta.dir]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BILINGUAL_STORAGE_KEY, bilingualTerms ? '1' : '0');
    } catch {
      // Ignore storage write errors
    }
  }, [bilingualTerms]);

  // Run the whole-app DOM translator whenever lang or bilingualTerms changes
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!translatorRef.current) {
      translatorRef.current = new WholeAppDomTranslator();
    }
    const translator = translatorRef.current;
    // Wait one animation frame so React commits Layer-1 localized strings first
    const rafId = window.requestAnimationFrame(() => {
      void translator.setLanguage(lang, bilingualTerms);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [lang, bilingualTerms]);

  useEffect(() => {
    return () => {
      translatorRef.current?.destroy();
      translatorRef.current = null;
    };
  }, []);

  const setLang = useCallback((next: AppLanguage) => {
    if (!isSupportedLanguage(next)) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLangState(next);
  }, []);

  const setBilingualTerms = useCallback((enabled: boolean) => {
    setBilingualState(Boolean(enabled));
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  );

  const translateDynamic = useCallback(
    (text: string) => translateTextNow(text, lang, bilingualTerms),
    [lang, bilingualTerms]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      meta,
      isRtl: meta.dir === 'rtl',
      bilingualTerms,
      setBilingualTerms,
      isTranslating,
      t,
      translateDynamic,
    }),
    [lang, setLang, meta, bilingualTerms, setBilingualTerms, isTranslating, t, translateDynamic]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    const meta = getLanguageMeta(DEFAULT_LANGUAGE);
    return {
      lang: DEFAULT_LANGUAGE,
      setLang: () => undefined,
      meta,
      isRtl: false,
      bilingualTerms: false,
      setBilingualTerms: () => undefined,
      isTranslating: false,
      t: (key, vars) => translate(DEFAULT_LANGUAGE, key, vars),
      translateDynamic: async (text) => text,
    };
  }
  return ctx;
}
