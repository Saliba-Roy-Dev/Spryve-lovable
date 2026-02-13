/**
 * Locale-aware formatters for dates and numbers
 * Supports EN, FR, AR with proper Arabic numerals and date patterns
 */

import { format, parseISO, isValid } from 'date-fns';
import { enUS, fr, arSA } from 'date-fns/locale';
import type { Language } from '@/contexts/LanguageContext';

// ============================================================
// DATE FORMATTING
// ============================================================

/**
 * Get the date-fns locale object for a given language
 */
export function getDateLocale(lang: Language) {
  switch (lang) {
    case 'fr':
      return fr;
    case 'ar':
      return arSA;
    default:
      return enUS;
  }
}

/**
 * Get the default date pattern for a given language
 */
function getDefaultDatePattern(lang: Language): string {
  switch (lang) {
    case 'fr':
      return 'd MMM yyyy'; // 23 janv. 2025
    case 'ar':
      return 'd MMM yyyy'; // ٢٣ يناير ٢٠٢٥
    default:
      return 'MMM d, yyyy'; // Jan 23, 2025
  }
}

/**
 * Safely parse a date string or Date object
 */
function parseDate(date: string | Date | null | undefined): Date | null {
  if (!date) return null;
  
  try {
    if (date instanceof Date) {
      return isValid(date) ? date : null;
    }
    
    const parsed = parseISO(date);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Format a date according to the current language
 * @param date - Date string or Date object
 * @param lang - Current language
 * @param pattern - Optional custom date-fns pattern
 * @param fallback - Optional fallback text if date is invalid
 * @returns Formatted date string or fallback
 */
export function formatDate(
  date: string | Date | null | undefined,
  lang: Language,
  pattern?: string,
  fallback?: string
): string {
  const parsedDate = parseDate(date);
  
  if (!parsedDate) {
    return fallback ?? '';
  }
  
  try {
    return format(parsedDate, pattern ?? getDefaultDatePattern(lang), {
      locale: getDateLocale(lang),
    });
  } catch {
    return fallback ?? '';
  }
}

/**
 * Format a date with time
 */
export function formatDateTime(
  date: string | Date | null | undefined,
  lang: Language,
  fallback?: string
): string {
  const pattern = lang === 'ar' ? 'd MMM yyyy, HH:mm' : 'MMM d, yyyy, HH:mm';
  return formatDate(date, lang, pattern, fallback);
}

/**
 * Format a relative date (e.g., "2 days ago")
 * Uses Intl.RelativeTimeFormat for proper locale support
 */
export function formatRelativeDate(
  date: string | Date | null | undefined,
  lang: Language,
  fallback?: string
): string {
  const parsedDate = parseDate(date);
  
  if (!parsedDate) {
    return fallback ?? '';
  }
  
  const now = new Date();
  const diffInMs = parsedDate.getTime() - now.getTime();
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));
  
  const locale = lang === 'ar' ? 'ar' : lang === 'fr' ? 'fr' : 'en';
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  
  if (Math.abs(diffInDays) < 1) {
    const diffInHours = Math.round(diffInMs / (1000 * 60 * 60));
    if (Math.abs(diffInHours) < 1) {
      const diffInMinutes = Math.round(diffInMs / (1000 * 60));
      return rtf.format(diffInMinutes, 'minute');
    }
    return rtf.format(diffInHours, 'hour');
  }
  
  if (Math.abs(diffInDays) < 30) {
    return rtf.format(diffInDays, 'day');
  }
  
  const diffInMonths = Math.round(diffInDays / 30);
  if (Math.abs(diffInMonths) < 12) {
    return rtf.format(diffInMonths, 'month');
  }
  
  const diffInYears = Math.round(diffInDays / 365);
  return rtf.format(diffInYears, 'year');
}

// ============================================================
// NUMBER FORMATTING
// ============================================================

/**
 * Get the Intl locale string for a given language
 */
function getIntlLocale(lang: Language): string {
  switch (lang) {
    case 'fr':
      return 'fr-FR';
    case 'ar':
      return 'ar'; // Uses Arabic-Indic numerals
    default:
      return 'en-US';
  }
}

/**
 * Format a number according to the current language
 * Uses proper Arabic numerals (٠١٢٣٤٥٦٧٨٩) for Arabic
 * @param value - Number to format
 * @param lang - Current language
 * @param options - Optional Intl.NumberFormat options
 * @returns Formatted number string
 */
export function formatNumber(
  value: number | null | undefined,
  lang: Language,
  options?: Intl.NumberFormatOptions
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }
  
  try {
    return new Intl.NumberFormat(getIntlLocale(lang), options).format(value);
  } catch {
    return String(value);
  }
}

/**
 * Format a currency amount
 * @param amount - Amount in minor units (cents) or major units depending on isMinor
 * @param lang - Current language
 * @param currency - Currency code (default: USD)
 * @param isMinor - If true, amount is in minor units (cents)
 */
export function formatCurrency(
  amount: number | null | undefined,
  lang: Language,
  currency: string = 'USD',
  isMinor: boolean = false
): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '';
  }
  
  const value = isMinor ? amount / 100 : amount;
  
  try {
    return new Intl.NumberFormat(getIntlLocale(lang), {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value}`;
  }
}

/**
 * Format a percentage
 */
export function formatPercent(
  value: number | null | undefined,
  lang: Language,
  decimals: number = 0
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }
  
  try {
    return new Intl.NumberFormat(getIntlLocale(lang), {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value / 100);
  } catch {
    return `${value}%`;
  }
}

/**
 * Format a compact number (e.g., 1K, 1M)
 */
export function formatCompact(
  value: number | null | undefined,
  lang: Language
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }
  
  try {
    return new Intl.NumberFormat(getIntlLocale(lang), {
      notation: 'compact',
      compactDisplay: 'short',
    }).format(value);
  } catch {
    return String(value);
  }
}

/**
 * Format a count with optional plus sign for large numbers
 * e.g., "+500" for resources
 */
export function formatCount(
  value: number | null | undefined,
  lang: Language,
  showPlus: boolean = false
): string {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }
  
  const formatted = formatNumber(value, lang);
  return showPlus && value > 0 ? `+${formatted}` : formatted;
}

/**
 * Format a price stored in minor units (cents) as a proper currency string
 * e.g., 750 → "$7.50", 2250 → "$22.50"
 * @param amountMinor - Amount in minor units (cents)
 * @param lang - Current language
 * @param currency - Currency code (default: USD)
 */
export function formatMinorCurrency(
  amountMinor: number | null | undefined,
  lang: Language,
  currency: string = 'USD'
): string {
  if (amountMinor === null || amountMinor === undefined || isNaN(amountMinor)) {
    return '';
  }
  return formatCurrency(amountMinor, lang, currency, true);
}

/**
 * Format a price with interval label
 * e.g., "$7.50 / month", "$22.50 / quarter", "$90.00 / year"
 * @param amountMinor - Amount in minor units (cents)
 * @param interval - 'month' | 'quarter' | 'year'
 * @param lang - Current language
 * @param currency - Currency code (default: USD)
 */
export function formatPricePerInterval(
  amountMinor: number | null | undefined,
  interval: string,
  lang: Language,
  currency: string = 'USD'
): string {
  const price = formatMinorCurrency(amountMinor, lang, currency);
  if (!price) return '';

  const intervalLabels: Record<string, Record<Language, string>> = {
    month: { en: 'month', fr: 'mois', ar: 'شهر' },
    quarter: { en: 'quarter', fr: 'trimestre', ar: 'ربع سنة' },
    year: { en: 'year', fr: 'an', ar: 'سنة' },
  };

  const label = intervalLabels[interval]?.[lang] || interval;
  return `${price} / ${label}`;
}
