import type { SupportedCurrency } from '@/types/database';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

/**
 * Formats an amount using Indian numbering (lakhs/crores) for INR by default.
 */
export function formatCurrency(
  amount: number,
  currency: SupportedCurrency = 'INR',
  options: { showDecimals?: boolean } = {},
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const { showDecimals = false } = options;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 2,
  }).format(safeAmount);
}

/**
 * Returns today's date as YYYY-MM-DD in the user's timezone (default Asia/Kolkata).
 */
export function getTodayISODate(timeZone: string = DEFAULT_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Formats a YYYY-MM-DD date string or Date into DD-MM-YYYY.
 */
export function formatDateDDMMYYYY(
  value: string | Date,
  timeZone: string = DEFAULT_TIMEZONE,
): string {
  if (typeof value === 'string') {
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
    if (isoMatch) {
      return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
    }
  }

  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(date);

  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  return `${day}-${month}-${year}`;
}

/**
 * Returns a human-readable month label such as "December 2026" in Asia/Kolkata.
 */
export function formatMonthYearLabel(
  date: Date = new Date(),
  timeZone: string = DEFAULT_TIMEZONE,
): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Returns time-of-day greeting for Indian users.
 */
export function getGreetingKey(
  date: Date = new Date(),
  timeZone: string = DEFAULT_TIMEZONE,
): 'morning' | 'afternoon' | 'evening' {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hour12: false,
  }).format(date);
  const hour = Number.parseInt(hourStr, 10);

  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
