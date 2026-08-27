import React, { createContext, useState, useEffect, useCallback } from 'react';
import { SupportedLanguage, TranslationSchema } from './types';
import { en } from './locales/en';
import { vi } from './locales/vi';
import { ja } from './locales/ja';
import { zhCN } from './locales/zh-CN';
import { zhTW } from './locales/zh-TW';
import { fr } from './locales/fr';
import { de } from './locales/de';
import { es } from './locales/es';
import {
  formatDate as fmtDate,
  formatDateTime as fmtDateTime,
  formatCurrency as fmtCurrency,
  formatNumber as fmtNumber,
} from './formatters';

const STORAGE_KEY = 'app_language';

const dictionaries: Record<SupportedLanguage, TranslationSchema> = {
  en,
  vi,
  ja,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  fr,
  de,
  es,
};

const VALID_LANGUAGES: SupportedLanguage[] = ['en', 'vi', 'ja', 'zh-CN', 'zh-TW', 'fr', 'de', 'es'];

interface I18nContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  formatDate: (date: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions) => string;
  formatDateTime: (date: string | Date | null | undefined) => string;
  formatCurrency: (amount: number | null | undefined, currency?: string) => string;
  formatNumber: (value: number | null | undefined, options?: Intl.NumberFormatOptions) => string;
}

export const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Clean Architecture: Recursive Multi-Strategy Key Lookup
function lookupPath(dict: any, path: string): string | null {
  if (!dict || !path) return null;
  const parts = path.split('.');
  let current = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return null;
    }
  }
  return typeof current === 'string' ? current : null;
}

function resolveKey(dict: TranslationSchema, key: string): string | null {
  // Strategy 1: Direct path (e.g. "nav.dashboard", "assets.title", "common.save")
  const direct = lookupPath(dict, key);
  if (direct !== null) return direct;

  // Strategy 2: If key has "core." or "modules." prefix, try stripped path
  if (key.startsWith('core.')) {
    const stripped = lookupPath(dict, key.slice(5));
    if (stripped !== null) return stripped;
  }
  if (key.startsWith('modules.')) {
    const stripped = lookupPath(dict, key.slice(8));
    if (stripped !== null) return stripped;
  }

  // Strategy 3: If key lacks prefix, try checking core or modules namespace explicitly
  const coreLookup = lookupPath(dict.core, key);
  if (coreLookup !== null) return coreLookup;

  const modulesLookup = lookupPath(dict.modules, key);
  if (modulesLookup !== null) return modulesLookup;

  return null;
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null;
      if (saved && VALID_LANGUAGES.includes(saved)) {
        return saved;
      }
    } catch {
      // Fallback
    }
    return 'en';
  });

  const setLanguage = useCallback((newLang: SupportedLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
      document.documentElement.lang = newLang;
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = dictionaries[language] || dictionaries.en;
      let text = resolveKey(dict, key);

      // Strategy 4: Fallback to English dictionary
      if (text === null && language !== 'en') {
        text = resolveKey(dictionaries.en, key);
      }

      // Strategy 5: Return raw key if completely unresolvable
      if (text === null) {
        text = key;
      }

      // Token parameter substitution
      if (params) {
        return Object.entries(params).reduce((str, [paramKey, val]) => {
          return str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(val));
        }, text);
      }

      return text;
    },
    [language]
  );

  const formatDate = useCallback(
    (date: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions) =>
      fmtDate(date, language, options),
    [language]
  );

  const formatDateTime = useCallback(
    (date: string | Date | null | undefined) => fmtDateTime(date, language),
    [language]
  );

  const formatCurrency = useCallback(
    (amount: number | null | undefined, currency?: string) =>
      fmtCurrency(amount, language, currency),
    [language]
  );

  const formatNumber = useCallback(
    (value: number | null | undefined, options?: Intl.NumberFormatOptions) =>
      fmtNumber(value, language, options),
    [language]
  );

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        t,
        formatDate,
        formatDateTime,
        formatCurrency,
        formatNumber,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};
