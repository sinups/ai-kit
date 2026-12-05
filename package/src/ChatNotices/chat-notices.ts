const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export interface AwayDurationUnits {
  /** Suffix after a number of minutes, `m` by default */
  minutes: string;
  /** Suffix after a number of hours, `h` by default */
  hours: string;
  /** Suffix after a number of days, `d` by default */
  days: string;
}

export const DEFAULT_AWAY_DURATION_UNITS: AwayDurationUnits = {
  minutes: 'm',
  hours: 'h',
  days: 'd',
};

/** Coarse away duration: `45m`, `3h`, `2d`; under a minute is `1m` */
export function formatAwayDuration(ms: number, units?: Partial<AwayDurationUnits>): string {
  const { minutes, hours, days } = { ...DEFAULT_AWAY_DURATION_UNITS, ...units };
  const safe = Number.isFinite(ms) ? Math.max(0, ms) : 0;
  if (safe >= DAY) {
    return `${Math.floor(safe / DAY)}${days}`;
  }
  if (safe >= HOUR) {
    return `${Math.floor(safe / HOUR)}${hours}`;
  }
  return `${Math.max(1, Math.floor(safe / MINUTE))}${minutes}`;
}

export function formatSpend(amount: number, currency = 'USD', locale = 'en'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
