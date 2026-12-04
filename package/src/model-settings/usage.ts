import type { DailyUsage, ModelUsage, UsageLimit } from './types';

export type UsageLevel = 'normal' | 'warning' | 'danger';

export function getUsageLevel(
  used: number,
  limit: number,
  warnAt = 0.75,
  dangerAt = 0.9
): UsageLevel {
  const ratio = getRatio(used, limit);
  if (ratio >= dangerAt) {
    return 'danger';
  }
  return ratio >= warnAt ? 'warning' : 'normal';
}

export function getRatio(value: number, total: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, value / total));
}

/** Percentages of each value relative to the largest one, for bars that fill the row with the top item */
export function getRelativePercents(values: number[]): number[] {
  const max = Math.max(0, ...values);
  return values.map((value) => (max > 0 ? Math.round((Math.max(0, value) / max) * 1000) / 10 : 0));
}

export function formatCost(value: number, currency = 'USD', locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatLimitValue(
  value: number,
  unit: UsageLimit['unit'],
  currency?: string,
  locale = 'en-US'
) {
  if (unit === 'cost') {
    return formatCost(value, currency, locale);
  }
  return new Intl.NumberFormat(locale, {
    notation: value >= 10_000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

type DurationUnit = 'day' | 'hour' | 'minute';

function formatUnit(value: number, unit: DurationUnit, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'narrow' }).format(
    value
  );
}

/** `Resets in 2h 15m`-style duration until `resetsAt`, `null` when unknown or already passed */
export function formatResetIn(
  resetsAt: Date | string | undefined,
  now: Date = new Date(),
  locale = 'en-US'
) {
  if (!resetsAt) {
    return null;
  }
  const target = resetsAt instanceof Date ? resetsAt : new Date(resetsAt);
  const minutes = Math.ceil((target.getTime() - now.getTime()) / 60_000);
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const rest = minutes % 60;
  let parts: [number, DurationUnit][] = [[rest, 'minute']];
  if (days > 0) {
    parts = [
      [days, 'day'],
      [hours, 'hour'],
    ];
  } else if (hours > 0) {
    parts = [
      [hours, 'hour'],
      [rest, 'minute'],
    ];
  }
  return parts
    .filter(([amount], index) => index === 0 || amount > 0)
    .map(([amount, unit]) => formatUnit(amount, unit, locale))
    .join(' ');
}

export function formatUsageDay(date: Date | string, locale = 'en-US'): string {
  const value = date instanceof Date ? date : new Date(date);
  return Number.isNaN(value.getTime())
    ? String(date)
    : new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(value);
}

/** Days sorted from oldest to newest */
export function sortDailyUsage(days: DailyUsage[]): DailyUsage[] {
  const time = (day: DailyUsage) => new Date(day.date).getTime();
  return [...days].sort((a, b) => time(a) - time(b));
}

export function isUnlimited(limit: number): boolean {
  return limit === Number.POSITIVE_INFINITY;
}

export function getDisplayPercent(ratio: number): number {
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return 0;
  }
  if (ratio >= 1) {
    return 100;
  }
  return Math.min(99, Math.max(1, Math.round(ratio * 100)));
}

export function getTightestLimit(limits: UsageLimit[]): UsageLimit | null {
  let tightest: UsageLimit | null = null;
  for (const limit of limits) {
    if (isUnlimited(limit.limit) || !Number.isFinite(limit.limit) || limit.limit <= 0) {
      continue;
    }
    if (!tightest || getRatio(limit.used, limit.limit) > getRatio(tightest.used, tightest.limit)) {
      tightest = limit;
    }
  }
  return tightest;
}

export type UsageShare = {
  id: string;
  label: string;
  tokens: number;
  cost?: number;
  ratio: number;
  rest: boolean;
};

export function getUsageShares(models: ModelUsage[], restLabel: string, max = 5): UsageShare[] {
  const sorted = models
    .map((item, index) => ({ item, index, tokens: Math.max(0, item.tokens) || 0 }))
    .sort((a, b) => b.tokens - a.tokens || a.index - b.index);
  const total = sorted.reduce((sum, entry) => sum + entry.tokens, 0);
  const ratio = (tokens: number) => (total > 0 ? tokens / total : 0);
  const head = sorted.length > max ? sorted.slice(0, max - 1) : sorted;
  const tail = sorted.slice(head.length);
  const shares: UsageShare[] = head.map(({ item, index, tokens }) => ({
    id: `${index}:${item.model}`,
    label: item.model,
    tokens,
    cost: item.cost,
    ratio: ratio(tokens),
    rest: false,
  }));
  if (tail.length > 0) {
    const tokens = tail.reduce((sum, entry) => sum + entry.tokens, 0);
    const costs = tail.flatMap((entry) => (entry.item.cost === undefined ? [] : [entry.item.cost]));
    shares.push({
      id: 'rest',
      label: restLabel,
      tokens,
      cost: costs.length > 0 ? costs.reduce((sum, cost) => sum + cost, 0) : undefined,
      ratio: ratio(tokens),
      rest: true,
    });
  }
  return shares;
}

export function getDailyAverage(days: DailyUsage[]): number {
  if (days.length === 0) {
    return 0;
  }
  return days.reduce((sum, day) => sum + (Math.max(0, day.tokens) || 0), 0) / days.length;
}
