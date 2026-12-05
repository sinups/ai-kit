import { formatDuration } from '../utils/format-elapsed';

/** Standard parts of an agent's time; each gives a part its default label */
export type TimeSplitKind = 'working' | 'tools' | 'waiting' | 'idle';

export interface TimeSplitPart {
  /** Stable id, used by `livePart`, `activePart` and as the React key */
  id: string;
  /** Time spent in this part, in milliseconds; a negative or non-finite value counts as nothing */
  ms: number;
  /** Name of the part; `labels[kind]` by default, the id without a kind */
  label?: string;
  /** What the time was spent on; picks the default label and, when every part shown has its own kind, the color: working first, tools second, waiting third, idle fourth */
  kind?: TimeSplitKind;
  /** Any CSS color; by default the color of the part's kind, or of its position when the parts shown do not each have their own kind */
  color?: string;
}

export interface TimeSplitLabels {
  title: string;
  open: string;
  total: string;
  working: string;
  tools: string;
  waiting: string;
  idle: string;
  other: (count: number) => string;
  lessThanOnePercent: string;
  part: (label: string, time: string, share: string) => string;
  live: string;
  loading: string;
  empty: string;
  emptyDescription: string;
  retry?: string;
}

export const DEFAULT_TIME_SPLIT_LABELS: TimeSplitLabels = {
  title: 'Time split',
  open: 'Open',
  total: 'Total time',
  working: 'Working',
  tools: 'Tool calls',
  waiting: 'Waiting on you',
  idle: 'Idle',
  other: (count) => `Other (${count})`,
  lessThanOnePercent: '<1%',
  part: (label, time, share) => `${label}: ${time}, ${share}`,
  live: 'at work now',
  loading: 'Loading the time split',
  empty: 'No time recorded yet',
  emptyDescription: 'Time shows up here once the agent starts working.',
};

export const TIME_SPLIT_MAX_PARTS = 4;
/** Id of the slice that merges the parts past the third largest */
export const TIME_SPLIT_OTHER_ID = '__other';
export const TIME_SPLIT_DEFAULT_TICKS = 60;
export const TIME_SPLIT_MIN_TICKS = 12;
export const TIME_SPLIT_MAX_TICKS = 160;

const KIND_TONE: Record<TimeSplitKind, TimeSplitSlice['tone']> = {
  working: '1',
  tools: '2',
  waiting: '3',
  idle: '4',
};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export interface TimeSplitSlice {
  /** Id of the part, or `TIME_SPLIT_OTHER_ID` for the merged rest */
  id: string;
  /** Ids of the parts this slice shows: one, or every part merged into `Other` */
  partIds: string[];
  label: string;
  ms: number;
  /** Share of the total, 0–1 */
  ratio: number;
  /** Whole percent; the percents of all slices add up to 100 */
  percent: number;
  /** Ticks of the strip this slice fills */
  ticks: number;
  /** Index of the first tick of this slice */
  start: number;
  /** Color, 1–4, by kind or by position, or `other` for the merged rest */
  tone: '1' | '2' | '3' | '4' | 'other';
  color?: string;
}

export interface TimeSplitLayout {
  total: number;
  ticks: number;
  slices: TimeSplitSlice[];
}

function safeMs(ms: number) {
  return Number.isFinite(ms) && ms > 0 ? ms : 0;
}

function allocate(weights: number[], total: number, minimum = 0) {
  const sum = weights.reduce((acc, weight) => acc + weight, 0);
  if (sum <= 0) {
    return weights.map(() => 0);
  }
  const base = weights.map((weight) => (weight > 0 ? minimum : 0));
  const free = Math.max(0, total - base.reduce((acc, value) => acc + value, 0));
  const exact = weights.map((weight) => (weight / sum) * free);
  const result = exact.map((value, index) => base[index] + Math.floor(value));
  let left = total - result.reduce((acc, value) => acc + value, 0);
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value), weight: weights[index] }))
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.rest - a.rest || b.weight - a.weight || a.index - b.index);
  for (let i = 0; left > 0; i = (i + 1) % order.length) {
    result[order[i].index] += 1;
    left -= 1;
  }
  return result;
}

export function clampTimeSplitTicks(ticks: number | undefined) {
  if (ticks === undefined || !Number.isFinite(ticks)) {
    return TIME_SPLIT_DEFAULT_TICKS;
  }
  return Math.min(TIME_SPLIT_MAX_TICKS, Math.max(TIME_SPLIT_MIN_TICKS, Math.round(ticks)));
}

export function getTimeSplitLabel(
  part: TimeSplitPart,
  labels: TimeSplitLabels = DEFAULT_TIME_SPLIT_LABELS
) {
  if (part.label) {
    return part.label;
  }
  return part.kind ? labels[part.kind] : part.id;
}

/** Splits the parts over the strip: past four parts the three largest stay in place and the rest join one `Other (n)` slice at the end */
export function layoutTimeSplit(
  parts: TimeSplitPart[],
  ticks?: number,
  labels: TimeSplitLabels = DEFAULT_TIME_SPLIT_LABELS
): TimeSplitLayout {
  const tickCount = clampTimeSplitTicks(ticks);
  const clean = parts.map((part) => ({ part, ms: safeMs(part.ms) }));
  let kept = clean;
  let rest: typeof clean = [];
  if (clean.length > TIME_SPLIT_MAX_PARTS) {
    const largest = new Set(
      clean
        .map((entry, index) => ({ index, ms: entry.ms }))
        .sort((a, b) => b.ms - a.ms || a.index - b.index)
        .slice(0, TIME_SPLIT_MAX_PARTS - 1)
        .map(({ index }) => index)
    );
    kept = clean.filter((_, index) => largest.has(index));
    rest = clean.filter((_, index) => !largest.has(index));
  }
  const kinds = kept.map(({ part }) => part.kind);
  const toneByKind = kinds.every(
    (kind, index) => kind !== undefined && kinds.indexOf(kind) === index
  );
  const entries: Omit<TimeSplitSlice, 'ratio' | 'percent' | 'ticks' | 'start'>[] = kept.map(
    ({ part, ms }, index) => ({
      id: part.id,
      partIds: [part.id],
      label: getTimeSplitLabel(part, labels),
      ms,
      tone:
        toneByKind && part.kind
          ? KIND_TONE[part.kind]
          : (String(index + 1) as TimeSplitSlice['tone']),
      color: part.color,
    })
  );
  if (rest.length > 0) {
    entries.push({
      id: TIME_SPLIT_OTHER_ID,
      partIds: rest.map(({ part }) => part.id),
      label: labels.other(rest.length),
      ms: rest.reduce((acc, entry) => acc + entry.ms, 0),
      tone: 'other',
    });
  }
  const total = entries.reduce((acc, entry) => acc + entry.ms, 0);
  const weights = entries.map((entry) => entry.ms);
  const percents = allocate(weights, 100);
  const tickShares = allocate(weights, tickCount, 1);
  let start = 0;
  const slices = entries.map((entry, index) => {
    const slice: TimeSplitSlice = {
      ...entry,
      ratio: total > 0 ? entry.ms / total : 0,
      percent: percents[index],
      ticks: tickShares[index],
      start,
    };
    start += slice.ticks;
    return slice;
  });
  return { total, ticks: tickCount, slices };
}

export function formatTimeSplitShare(
  slice: TimeSplitSlice,
  labels: TimeSplitLabels = DEFAULT_TIME_SPLIT_LABELS
) {
  if (slice.ms > 0 && slice.percent === 0) {
    return labels.lessThanOnePercent;
  }
  return `${slice.percent}%`;
}

/** `45h 10m` up to 100 hours, then days: `4d 12h`; under a second `0s` */
export function defaultFormatTimeSplitDuration(ms: number) {
  const safe = safeMs(ms);
  if (safe < 1000) {
    return '0s';
  }
  if (safe < 100 * HOUR) {
    return formatDuration(safe);
  }
  const days = Math.floor(safe / DAY);
  const hours = Math.floor((safe % DAY) / HOUR);
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}
