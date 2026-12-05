import type { ReactNode } from 'react';
import { formatDuration } from '../utils/format-elapsed';

export type TraceSpanKind = 'agent' | 'subagent' | 'llm' | 'tool';

export type TraceSpanStatus = 'running' | 'completed' | 'failed' | 'cancelled';

export type TraceMeasure = 'time' | 'cost';

export type TraceRunStatus = 'live' | 'done' | 'failed';

export interface TraceSpan {
  /** Stable id; keeps the row in place when the tree is passed again */
  id: string;
  /** Name of the agent, the model call or the tool, for example `web_search` */
  title: string;
  /** What the span is: it picks the tint of the bar */
  kind: TraceSpanKind;
  /** Lifecycle status; a `running` span has no `end` yet and grows into "now" */
  status: TraceSpanStatus;
  /** Start in ms from the start of the run */
  start: number;
  /** End in ms from the start of the run; leave it out while the span runs */
  end?: number;
  /** A few muted words after the name, for example the query; `model` is shown without it */
  detail?: string;
  /** Model that served the span, for example `Opus 5.5` */
  model?: string;
  /** Small mark on the tile, such as the logo of the tool; a swatch in the color of the kind without it */
  icon?: ReactNode;
  /** Cost of the span itself; agents add up their children, so do not pre-sum */
  cost?: number;
  /** Input tokens of the span itself */
  tokensIn?: number;
  /** Output tokens of the span itself */
  tokensOut?: number;
  /** Short preview of the input, shown in the details */
  input?: string;
  /** Short preview of the output, shown in the details */
  output?: string;
  /** Failure message, shown in the details */
  error?: string;
  /** Spans started by this one */
  children?: TraceSpan[];
}

export interface TraceWaterfallLabels {
  /** Heading of the waterfall, `Trace` by default */
  title: string;
  /** Heading of the column of span names */
  span: string;
  /** Total time of the run */
  duration: string;
  /** Total cost of the run */
  cost: string;
  /** Total tokens of the run */
  tokens: string;
  /** Number of model calls */
  llmCalls: string;
  /** Number of tool calls */
  toolCalls: string;
  /** Number of failed spans */
  errors: string;
  /** Status of a run that is going on */
  live: string;
  /** Status of a finished run */
  done: string;
  /** Status of a run that failed */
  failed: string;
  /** Accessible name of the switch between the time and the cost axis */
  measure: string;
  /** Option of the switch that lays the bars out in time */
  measureTime: string;
  /** Option of the switch that lays the bars out by cost */
  measureCost: string;
  /** Kind `agent` */
  kindAgent: string;
  /** Kind `subagent` */
  kindSubagent: string;
  /** Kind `llm` */
  kindLlm: string;
  /** Kind `tool` */
  kindTool: string;
  /** Status `running` */
  statusRunning: string;
  /** Status `completed` */
  statusCompleted: string;
  /** Status `failed` */
  statusFailed: string;
  /** Status `cancelled` */
  statusCancelled: string;
  /** Tag on the slowest finished model or tool call */
  slowest: string;
  /** Offset of the span from the start of the run, in the details */
  started: string;
  /** Input tokens, in the details */
  tokensIn: string;
  /** Output tokens, in the details */
  tokensOut: string;
  /** Heading of the input preview */
  input: string;
  /** Heading of the output preview */
  output: string;
  /** Heading of the failure message */
  error: string;
  /** Close button of the details */
  close: string;
  /** Read for the `+N` chip of a folded span */
  hiddenSpans: (count: number) => string;
  /** Title of the empty waterfall */
  emptyTitle: string;
  /** Text under the title of the empty waterfall */
  emptyDescription: string;
  /** Accessible name of the waterfall while it loads */
  loading: string;
}

export const DEFAULT_TRACE_WATERFALL_LABELS: TraceWaterfallLabels = {
  title: 'Trace',
  span: 'Span',
  duration: 'Duration',
  cost: 'Cost',
  tokens: 'Tokens',
  llmCalls: 'LLM calls',
  toolCalls: 'Tool calls',
  errors: 'Errors',
  live: 'Live',
  done: 'Done',
  failed: 'Failed',
  measure: 'Axis',
  measureTime: 'Time',
  measureCost: 'Cost',
  kindAgent: 'Agent',
  kindSubagent: 'Sub-agent',
  kindLlm: 'LLM call',
  kindTool: 'Tool call',
  statusRunning: 'Running',
  statusCompleted: 'Done',
  statusFailed: 'Failed',
  statusCancelled: 'Cancelled',
  slowest: 'Slowest',
  started: 'Started',
  tokensIn: 'Tokens in',
  tokensOut: 'Tokens out',
  input: 'Input',
  output: 'Output',
  error: 'Error',
  close: 'Close',
  hiddenSpans: (count) => `${count} hidden ${count === 1 ? 'span' : 'spans'}`,
  emptyTitle: 'No spans yet',
  emptyDescription: 'Model calls, tool calls and sub-agents appear here as the agent runs.',
  loading: 'Loading trace',
};

export interface TraceRow {
  span: TraceSpan;
  level: number;
  parentId: string | undefined;
  hidden: boolean;
  descendants: number;
  duration: number;
  cost: number;
  offset: number;
  extent: number;
}

export interface TraceTotals {
  duration: number;
  cost: number;
  tokens: number;
  llmCalls: number;
  toolCalls: number;
  errors: number;
}

export interface TraceLayout {
  rows: TraceRow[];
  totals: TraceTotals;
  range: number;
  ticks: number[];
  slowestId: string | null;
}

const NICE_STEPS = [1, 2, 2.5, 5, 10];
const HEADROOM = 1.15;
const MAX_TICKS = 5;

function finite(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

export function spanEnd(span: TraceSpan, now: number): number {
  const start = finite(span.start);
  if (typeof span.end === 'number' && Number.isFinite(span.end)) {
    return Math.max(start, span.end);
  }
  return Math.max(start, now);
}

export function latestEnd(root: TraceSpan | null | undefined): number {
  let latest = 0;
  const visit = (span: TraceSpan) => {
    latest = Math.max(latest, finite(span.start), finite(span.end));
    span.children?.forEach(visit);
  };
  if (root) {
    visit(root);
  }
  return latest;
}

export function hasRunningSpan(root: TraceSpan | null | undefined): boolean {
  if (!root) {
    return false;
  }
  return root.status === 'running' || (root.children ?? []).some(hasRunningSpan);
}

export function getRunStatus(root: TraceSpan): TraceRunStatus {
  if (root.status === 'failed') {
    return 'failed';
  }
  return root.status === 'running' ? 'live' : 'done';
}

export function niceStep(span: number, maxTicks = MAX_TICKS): number {
  if (!(span > 0)) {
    return 1;
  }
  const rough = span / maxTicks;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = NICE_STEPS.find((candidate) => candidate * power >= rough) ?? 10;
  return step * power;
}

export function getAxis(extent: number, minRange: number): { range: number; ticks: number[] } {
  const target = Math.max(minRange, extent * HEADROOM);
  if (!(target > 0)) {
    return { range: 1, ticks: [0] };
  }
  const step = niceStep(target);
  const range = Math.ceil(target / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let tick = 0; tick < range - step / 2; tick += step) {
    ticks.push(Number(tick.toPrecision(12)));
  }
  return { range, ticks };
}

function byStart(a: TraceSpan, b: TraceSpan) {
  return finite(a.start) - finite(b.start);
}

export function layoutTrace(
  root: TraceSpan | null | undefined,
  {
    now,
    measure = 'time',
    collapsed = [],
    minRange = 10_000,
    markSlowest = true,
  }: {
    now: number;
    measure?: TraceMeasure;
    collapsed?: readonly string[];
    minRange?: number;
    markSlowest?: boolean;
  }
): TraceLayout {
  const rows: TraceRow[] = [];
  const totals: TraceTotals = {
    duration: 0,
    cost: 0,
    tokens: 0,
    llmCalls: 0,
    toolCalls: 0,
    errors: 0,
  };
  if (!root) {
    return { rows, totals, ...getAxis(0, measure === 'time' ? minRange : 0), slowestId: null };
  }
  const folded = new Set(collapsed);
  const seen = new Set<string>();
  let cumulative = 0;
  let first = Infinity;
  let last = 0;

  const visit = (
    span: TraceSpan,
    level: number,
    parentId: string | undefined,
    hidden: boolean
  ): { descendants: number; cost: number } => {
    if (seen.has(span.id)) {
      return { descendants: 0, cost: 0 };
    }
    seen.add(span.id);
    const start = finite(span.start);
    const end = spanEnd(span, now);
    const own = Math.max(0, finite(span.cost));
    const row: TraceRow = {
      span,
      level,
      parentId,
      hidden,
      descendants: 0,
      duration: end - start,
      cost: own,
      offset: 0,
      extent: 0,
    };
    rows.push(row);
    first = Math.min(first, start);
    last = Math.max(last, end);
    totals.cost += own;
    totals.tokens += Math.max(0, finite(span.tokensIn)) + Math.max(0, finite(span.tokensOut));
    if (span.kind === 'llm') {
      totals.llmCalls += 1;
    }
    if (span.kind === 'tool') {
      totals.toolCalls += 1;
    }
    if (span.status === 'failed') {
      totals.errors += 1;
    }
    const costStart = cumulative;
    cumulative += own;
    const childHidden = hidden || folded.has(span.id);
    for (const child of [...(span.children ?? [])].sort(byStart)) {
      const nested = visit(child, level + 1, span.id, childHidden);
      row.descendants += nested.descendants + 1;
      row.cost += nested.cost;
    }
    if (measure === 'cost') {
      row.offset = costStart;
      row.extent = cumulative - costStart;
    } else {
      row.offset = start;
      row.extent = end - start;
    }
    return { descendants: row.descendants, cost: row.cost };
  };

  visit(root, 1, undefined, false);
  totals.duration = Number.isFinite(first) ? Math.max(0, last - first) : 0;

  let slowestId: string | null = null;
  if (markSlowest) {
    const calls = rows.filter(
      (row) =>
        (row.span.kind === 'llm' || row.span.kind === 'tool') && row.span.status === 'completed'
    );
    if (calls.length > 1) {
      slowestId = calls.reduce((slowest, row) => (row.duration > slowest.duration ? row : slowest))
        .span.id;
    }
  }

  const extent = measure === 'cost' ? cumulative : last;
  const axis = getAxis(extent, measure === 'time' ? minRange : 0);
  return { rows, totals, ...axis, slowestId };
}

export function getHiddenCalls(rows: TraceRow[], index: number): TraceRow[] {
  const { level } = rows[index];
  const calls: TraceRow[] = [];
  for (let i = index + 1; i < rows.length && rows[i].level > level; i += 1) {
    if (rows[i].span.kind === 'llm' || rows[i].span.kind === 'tool') {
      calls.push(rows[i]);
    }
  }
  return calls;
}

function trimZero(value: string): string {
  return value.replace(/\.0$/, '');
}

export function formatTraceDuration(ms: number): string {
  if (!Number.isFinite(ms)) {
    return '';
  }
  const safe = Math.max(0, ms);
  if (safe < 1000) {
    return `${Math.round(safe)}ms`;
  }
  if (safe < 9950) {
    return `${trimZero((safe / 1000).toFixed(1))}s`;
  }
  if (safe < 59_500) {
    return `${Math.round(safe / 1000)}s`;
  }
  return formatDuration(safe);
}

export function formatTraceTick(ms: number, step: number): string {
  if (step >= 60_000 && ms > 0) {
    return formatDuration(ms);
  }
  if (step >= 1000 || ms === 0) {
    return `${trimZero((ms / 1000).toFixed(step % 1000 === 0 ? 0 : 1))}s`;
  }
  return `${Math.round(ms)}ms`;
}

export function formatTraceCost(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '$0';
  }
  if (amount < 0.001) {
    return '<$0.001';
  }
  if (amount < 0.1) {
    return `$${Number(amount.toFixed(3))}`;
  }
  return `$${amount.toFixed(2)}`;
}

const INSIDE_FROM = 0.74;
const TAG_PAD = 8;
const TAG_GAP = 4;

export type TraceTagSide = 'after' | 'inside' | 'before';

export interface TraceTagPlace {
  side: TraceTagSide;
  slowSide: 'with' | 'after' | 'before';
}

export function placeTag(
  trackWidth: number,
  range: number,
  offset: number,
  extent: number,
  label: number | undefined,
  slow: number
): TraceTagPlace {
  const end = (offset + extent) / range;
  if (!trackWidth || label === undefined) {
    return end > INSIDE_FROM
      ? { side: 'inside', slowSide: 'before' }
      : { side: 'after', slowSide: 'with' };
  }
  const startPx = (trackWidth * offset) / range;
  const barPx = (trackWidth * extent) / range;
  const endPx = startPx + barPx;
  const labelPx = label + TAG_PAD;
  if (endPx + TAG_GAP + labelPx + slow <= trackWidth) {
    return { side: 'after', slowSide: 'with' };
  }
  if (labelPx + TAG_GAP <= barPx) {
    if (!slow || endPx + TAG_GAP + slow <= trackWidth) {
      return { side: 'inside', slowSide: 'after' };
    }
    return { side: 'inside', slowSide: 'before' };
  }
  return startPx >= labelPx + slow + TAG_GAP
    ? { side: 'before', slowSide: 'with' }
    : { side: 'after', slowSide: 'with' };
}
