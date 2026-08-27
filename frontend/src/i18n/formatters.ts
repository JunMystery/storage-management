import { SupportedLanguage } from './types';

const LOCALE_MAP: Record<SupportedLanguage, string> = {
  en: 'en-US',
  vi: 'vi-VN',
  ja: 'ja-JP',
  'zh-CN': 'zh-CN',
  'zh-TW': 'zh-TW',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
};

const DEFAULT_CURRENCY_MAP: Record<SupportedLanguage, string> = {
  en: 'USD',
  vi: 'VND',
  ja: 'JPY',
  'zh-CN': 'CNY',
  'zh-TW': 'TWD',
  fr: 'EUR',
  de: 'EUR',
  es: 'EUR',
};

export function formatDate(
  date: string | Date | null | undefined,
  language: SupportedLanguage,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '-';

  const defaultOptions: Intl.DateTimeFormatOptions = options || {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };

  const locale = LOCALE_MAP[language] || 'en-US';
  return new Intl.DateTimeFormat(locale, defaultOptions).format(d);
}

export function formatDateTime(
  date: string | Date | null | undefined,
  language: SupportedLanguage
): string {
  return formatDate(date, language, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(
  amount: number | null | undefined,
  language: SupportedLanguage,
  currency?: string
): string {
  if (amount == null) return '-';
  const targetCurrency = currency || DEFAULT_CURRENCY_MAP[language] || 'USD';
  const locale = LOCALE_MAP[language] || 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: targetCurrency,
    maximumFractionDigits: ['VND', 'JPY', 'KRW'].includes(targetCurrency) ? 0 : 2,
  }).format(amount);
}

export function formatNumber(
  value: number | null | undefined,
  language: SupportedLanguage,
  options?: Intl.NumberFormatOptions
): string {
  if (value == null) return '-';
  const locale = LOCALE_MAP[language] || 'en-US';
  return new Intl.NumberFormat(locale, options).format(value);
}
