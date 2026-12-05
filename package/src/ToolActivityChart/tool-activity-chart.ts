import { formatTokens } from '../utils/format-tokens';

/** A tool the agent can call: one row of the field */
export interface ToolActivityChartTool {
  /** Stable id; the key of `ToolActivityChartDay.counts` */
  id: string;
  /** Name in the tooltip and in the name of every dot */
  name: string;
  /** Any CSS color; by default the row's place in eight colors that then repeat */
  color?: string;
}

/** One day of the field: one column */
export interface ToolActivityChartDay {
  /** Short label under the column, such as `26` or `Mon`; unique unless `id` is set */
  label: string;
  /** Calls per tool id on this day; a missing, negative or non-finite count is zero */
  counts: Record<string, number>;
  /** Stable id of the day, `label` by default; used by `activeCell` and as the React key */
  id?: string;
  /** Full name of the day in the tooltip and for screen readers, such as `Tue, Nov 26`; `labels.day(label)` by default */
  title?: string;
}

/** The picked dot: a tool and a day */
export interface ToolActivityChartCell {
  /** Id of the tool, `ToolActivityChartTool.id` */
  toolId: string;
  /** Id of the day, `ToolActivityChartDay.id` or its `label` */
  day: string;
}

export interface ToolActivityChartLabels {
  title: string;
  open: string;
  today: string;
  unit: (count: number) => string;
  summary: (days: number, tools: number) => string;
  day: (label: string) => string;
  cell: (tool: string, day: string, calls: string) => string;
  chart: (title: string, total: string, days: number) => string;
  total: string;
  loading: string;
  empty: string;
  emptyDescription: string;
}

export const DEFAULT_TOOL_ACTIVITY_CHART_LABELS: ToolActivityChartLabels = {
  title: 'Tool activity',
  open: 'Open',
  today: 'Today',
  unit: (count) => (count === 1 ? 'call' : 'calls'),
  summary: (days, tools) =>
    `${days}\u00a0${days === 1 ? 'day' : 'days'} · ${tools}\u00a0${tools === 1 ? 'tool' : 'tools'}`,
  day: (label) => `Day ${label}`,
  cell: (tool, day, calls) => `${tool}, ${day}: ${calls}`,
  chart: (title, total, days) =>
    `${title}: ${total} over ${days} ${days === 1 ? 'day' : 'days'}; arrow keys show each day and tool`,
  total: 'Total',
  loading: 'Loading tool activity',
  empty: 'No tool calls yet',
  emptyDescription: 'Calls show up here day by day once the agent uses its tools.',
};

/** Colors before they repeat */
export const TOOL_ACTIVITY_CHART_TONES = 8;

export interface ToolActivityChartDot {
  toolId: string;
  day: string;
  /** Column, 0 for the oldest day */
  column: number;
  /** Row, 0 for the first tool */
  row: number;
  count: number;
  /** Strength 0–1 against the busiest day of the same tool; 0 when the tool was not used that day */
  strength: number;
}

export interface ToolActivityChartLayout {
  /** Calls over every day and tool */
  total: number;
  /** Calls on the last day */
  today: number;
  /** Day ids in column order */
  dayIds: string[];
  /** Busiest day of every tool, by tool id */
  peak: Record<string, number>;
  /** One dot per tool and day, row by row */
  dots: ToolActivityChartDot[];
}

const MIN_STRENGTH = 0.35;

function safeCount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function getToolActivityChartDayId(day: ToolActivityChartDay) {
  return day.id ?? day.label;
}

/** Sums the field and measures every dot against its own tool's busiest day, so a quiet tool still reads */
export function layoutToolActivityChart(
  tools: ToolActivityChartTool[],
  days: ToolActivityChartDay[]
): ToolActivityChartLayout {
  const dayIds = days.map(getToolActivityChartDayId);
  const peak: Record<string, number> = {};
  let total = 0;
  for (const tool of tools) {
    peak[tool.id] = days.reduce((max, day) => Math.max(max, safeCount(day.counts[tool.id])), 0);
    total += days.reduce((sum, day) => sum + safeCount(day.counts[tool.id]), 0);
  }
  const last = days[days.length - 1];
  const today = last ? tools.reduce((sum, tool) => sum + safeCount(last.counts[tool.id]), 0) : 0;
  const dots: ToolActivityChartDot[] = [];
  tools.forEach((tool, row) => {
    days.forEach((day, column) => {
      const count = safeCount(day.counts[tool.id]);
      const max = peak[tool.id];
      dots.push({
        toolId: tool.id,
        day: dayIds[column],
        column,
        row,
        count,
        strength: count > 0 && max > 0 ? MIN_STRENGTH + (1 - MIN_STRENGTH) * (count / max) : 0,
      });
    });
  });
  return { total, today, dayIds, peak, dots };
}

/** Columns that carry a label: about four, always the last day, counted back from it */
export function getToolActivityChartLabelStep(days: ToolActivityChartDay[]) {
  const longest = days.reduce((max, day) => Math.max(max, day.label.length), 0);
  const fit = longest <= 3 ? 4 : 3;
  return Math.max(1, Math.ceil(days.length / fit));
}

/** `1,794` under ten thousand, then `12.4k` and `1.3M` */
export function defaultFormatToolActivityChartValue(value: number) {
  const safe = Math.max(0, Math.round(value));
  if (safe < 10_000) {
    return safe.toLocaleString('en-US');
  }
  return formatTokens(safe);
}

export interface ToolActivityChartCall {
  /** Name of the tool, `ToolPart.toolName` */
  toolName: string;
  /** When the call happened */
  at: Date | number | string;
  /** Calls this entry stands for, 1 by default */
  count?: number;
}

export interface ToolActivityChartFromCallsOptions {
  /** Days to show, ending today; 14 by default */
  days?: number;
  /** The moment that counts as today, now by default */
  now?: Date | number;
  /** Rows in this order with these names and colors; every `id` must equal a `toolName` of the calls or its row stays at zero; by default every tool called, the busiest first */
  tools?: ToolActivityChartTool[];
  /** Label under a column, the day of the month by default */
  formatLabel?: (date: Date) => string;
  /** Name of a day in the tooltip, `Tue, Nov 26` by default */
  formatTitle?: (date: Date) => string;
}

const DAY_MS = 86_400_000;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function defaultTitle(date: Date) {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Counts tool calls per local day for the last `days` days, ending today; calls outside the window are left out */
export function toolActivityChartFromCalls(
  calls: ToolActivityChartCall[],
  options: ToolActivityChartFromCallsOptions = {}
): { tools: ToolActivityChartTool[]; days: ToolActivityChartDay[] } {
  const length = Math.max(1, Math.round(options.days ?? 14));
  const today = startOfDay(new Date(options.now ?? Date.now()));
  const formatLabel = options.formatLabel ?? ((date: Date) => String(date.getDate()));
  const formatTitle = options.formatTitle ?? defaultTitle;
  const dates = Array.from({ length }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (length - 1 - index));
    return date;
  });
  const index = new Map(dates.map((date, position) => [dayKey(date), position]));
  const counts = dates.map(() => ({}) as Record<string, number>);
  const totals = new Map<string, number>();
  for (const call of calls) {
    const at = new Date(call.at);
    if (Number.isNaN(at.getTime()) || at.getTime() >= today.getTime() + DAY_MS) {
      continue;
    }
    const position = index.get(dayKey(at));
    if (position === undefined) {
      continue;
    }
    const amount = call.count === undefined ? 1 : safeCount(call.count);
    counts[position][call.toolName] = (counts[position][call.toolName] ?? 0) + amount;
    totals.set(call.toolName, (totals.get(call.toolName) ?? 0) + amount);
  }
  const tools =
    options.tools ??
    Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => ({ id: name, name }));
  const days = dates.map((date, position) => ({
    id: dayKey(date),
    label: formatLabel(date),
    title: formatTitle(date),
    counts: counts[position],
  }));
  return { tools, days };
}
