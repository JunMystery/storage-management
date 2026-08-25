import React, { createContext, useState, useEffect, useCallback } from 'react';
import { SupportedLanguage, TranslationSchema } from './types';
import { en } from './locales/en';
import { vi } from './locales/vi';
import { formatDate as fmtDate, formatDateTime as fmtDateTime, formatCurrency as fmtCurrency, formatNumber as fmtNumber } from './formatters';

const STORAGE_KEY = 'app_language';

const dictionaries: Record<SupportedLanguage, TranslationSchema> = {
  en,
  vi,
};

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

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') {
        return saved;
      }
    } catch {
      // Fallback if localStorage is inaccessible
    }
    return 'en';
  });

  const setLanguage = useCallback((newLang: SupportedLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
      document.documentElement.lang = newLang;
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const dict = dictionaries[language] || dictionaries.en;
      const keys = key.split('.');
      let result: any = dict;

      for (const k of keys) {
        if (result && typeof result === 'object' && k in result) {
          result = result[k];
        } else {
          // Fallback to English dictionary if key missing in current language
          let fallback: any = dictionaries.en;
          for (const fbKey of keys) {
            if (fallback && typeof fallback === 'object' && fbKey in fallback) {
              fallback = fallback[fbKey];
            } else {
              fallback = null;
              break;
            }
          }
          result = fallback ?? key;
          break;
        }
      }

      if (typeof result !== 'string') {
        return key;
      }

      if (params) {
        return Object.entries(params).reduce((str, [paramKey, val]) => {
          return str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(val));
        }, result);
      }

      return result;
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
