import { SupportedLanguage } from './types';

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

  const locale = language === 'vi' ? 'vi-VN' : 'en-US';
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
  const targetCurrency = currency || (language === 'vi' ? 'VND' : 'USD');
  const locale = language === 'vi' ? 'vi-VN' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: targetCurrency,
    maximumFractionDigits: targetCurrency === 'VND' ? 0 : 2,
  }).format(amount);
}

export function formatNumber(
  value: number | null | undefined,
  language: SupportedLanguage,
  options?: Intl.NumberFormatOptions
): string {
  if (value == null) return '-';
  const locale = language === 'vi' ? 'vi-VN' : 'en-US';
  return new Intl.NumberFormat(locale, options).format(value);
}
