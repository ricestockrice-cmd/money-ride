import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { SupportedLanguage } from '@/types/database';
import { en, type TranslationDictionary } from './locales/en';
import { hi } from './locales/hi';
import { orLocale } from './locales/or';

const DICTIONARIES: Record<SupportedLanguage, TranslationDictionary> = {
  en,
  hi,
  or: orLocale,
};

interface I18nContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<SupportedLanguage>('en');

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t: DICTIONARIES[language] ?? en,
    }),
    [language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
