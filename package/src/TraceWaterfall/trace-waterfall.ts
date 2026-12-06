import type { ReactNode } from 'react';
import { formatDuration } from '../utils/format-elapsed';

export type TraceSpanKind = 'agent' | 'subagent' | 'llm' | 'tool';

export type TraceSpanStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export type TraceMeasure = 'time' | 'cost' | 'tokens';

export type TraceWaterfallView = 'trace' | 'cost' | 'plan';

export interface TraceBudget {
  /** Time the run may take in ms; the end of the plan by default */
  duration?: number;
  /** Money the run may spend, in the unit of `cost` */
  cost?: number;
}

export type TraceRunStatus = 'live' | 'done' | 'failed';

export interface TraceSpan {
  /** Stable id; keeps the row in place when the tree is passed again */
  id: string;
  /** Name of the agent, the model call or the tool, for example `web_search` */
  title: string;
  /** What the span is: it picks the tint of the bar */
  kind: TraceSpanKind;
  /** Lifecycle status; a `running` span has no `end` yet and grows into "now", a `queued` step of a plan has not started */
  status: TraceSpanStatus;
  /** Start in ms from the start of the run; ignored while the span is `queued` */
  start: number;
  /** End in ms from the start of the run; leave it out while the span runs */
  end?: number;
  /** Planned start in ms from the start of the run, for `view="plan"` */
  plannedStart?: number;
  /** Planned end in ms from the start of the run, for `view="plan"`; the step is planned to take `plannedEnd - plannedStart` */
  plannedEnd?: number;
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
  /** Option of the switch that lays the bars out by tokens */
  measureTokens: string;
  /** Heading of `view="cost"`, `Run cost` by default */
  costTitle: string;
  /** Heading of `view="plan"`, `Plan vs actual` by default */
  planTitle: string;
  /** Heading of the column of steps in `view="cost"` and `view="plan"` */
  step: string;
  /** Total cost in the summary of `view="cost"` */
  totalCost: string;
  /** Total tokens in the summary of `view="cost"` */
  totalTokens: string;
  /** Muted split of the total tokens, `4.1k in · 960 out` */
  tokensSplit: (tokensIn: string, tokensOut: string) => string;
  /** Most expensive step in the summary of `view="cost"`; it opens that step */
  mostExpensive: string;
  /** Tag on the most expensive call in `view="cost"` */
  top: string;
  /** Column of input tokens in `view="cost"` */
  columnIn: string;
  /** Column of output tokens in `view="cost"` */
  columnOut: string;
  /** Column of durations in `view="cost"` */
  columnTime: string;
  /** Run time against the plan in the header of `view="plan"` */
  time: string;
  /** Verdict of a run that keeps to its plan */
  onPlan: string;
  /** Verdict of a run expected to finish early, with the gap */
  ahead: (gap: string) => string;
  /** Verdict of a run expected to finish late, with the gap */
  behind: (gap: string) => string;
  /** Read for a step that took longer than planned */
  late: (gap: string) => string;
  /** Read for a step that took less than planned */
  early: (gap: string) => string;
  /** Planned duration of a step, in its name and details */
  planned: (duration: string) => string;
  /** When a queued step is expected to start */
  expectedAt: (time: string) => string;
  /** Chip under the line of the planned finish */
  planFinish: (time: string) => string;
  /** Chip under the line of the expected finish */
  eta: (time: string) => string;
  /** Legend of the dashed planned bar */
  legendPlan: string;
  /** Legend of the bar of what really ran */
  legendActual: string;
  /** Legend of the part past the plan */
  legendOver: string;
  /** Planned duration in the details */
  plannedDuration: string;
  /** Kind `agent` */
  kindAgent: string;
  /** Kind `subagent` */
  kindSubagent: string;
  /** Kind `llm` */
  kindLlm: string;
  /** Kind `tool` */
  kindTool: string;
  /** Status `queued` */
  statusQueued: string;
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
  measureTokens: 'Tokens',
  costTitle: 'Run cost',
  planTitle: 'Plan vs actual',
  step: 'Step',
  totalCost: 'Total cost',
  totalTokens: 'Total tokens',
  tokensSplit: (tokensIn, tokensOut) => `${tokensIn} in · ${tokensOut} out`,
  mostExpensive: 'Most expensive',
  top: 'Top',
  columnIn: 'In',
  columnOut: 'Out',
  columnTime: 'Time',
  time: 'Time',
  onPlan: 'On plan',
  ahead: (gap) => `${gap} ahead`,
  behind: (gap) => `+${gap} behind`,
  late: (gap) => `${gap} late`,
  early: (gap) => `${gap} early`,
  planned: (duration) => `planned ${duration}`,
  expectedAt: (time) => `expected at ${time}`,
  planFinish: (time) => `Plan ${time}`,
  eta: (time) => `ETA ${time}`,
  legendPlan: 'Plan',
  legendActual: 'Actual',
  legendOver: 'Over plan',
  plannedDuration: 'Planned',
  kindAgent: 'Agent',
  kindSubagent: 'Sub-agent',
  kindLlm: 'LLM call',
  kindTool: 'Tool call',
  statusQueued: 'Queued',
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
  tokensIn: number;
  tokensOut: number;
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
export const CLOCK_TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600].map(
  (seconds) => seconds * 1000
);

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
  return root.status === 'running' || root.status === 'queued' ? 'live' : 'done';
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

export function getAxis(
  extent: number,
  minRange: number,
  steps?: readonly number[]
): { range: number; ticks: number[] } {
  const target = Math.max(minRange, extent * HEADROOM);
  if (!(target > 0)) {
    return { range: 1, ticks: [0] };
  }
  const step = steps?.find((candidate) => candidate * MAX_TICKS >= target) ?? niceStep(target);
  const range = Math.ceil(target / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let tick = 0; tick < range - step / 2; tick += step) {
    ticks.push(Number(tick.toPrecision(12)));
  }
  return { range, ticks };
}

function sortKey(span: TraceSpan): number {
  return span.status === 'queued' && span.plannedStart !== undefined
    ? finite(span.plannedStart)
    : finite(span.start);
}

function byStart(a: TraceSpan, b: TraceSpan) {
  return sortKey(a) - sortKey(b);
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
  ): { descendants: number; cost: number; tokensIn: number; tokensOut: number } => {
    if (seen.has(span.id)) {
      return { descendants: 0, cost: 0, tokensIn: 0, tokensOut: 0 };
    }
    seen.add(span.id);
    const queued = span.status === 'queued';
    const start = finite(span.start);
    const end = queued ? start : spanEnd(span, now);
    const own = Math.max(0, finite(span.cost));
    const ownIn = Math.max(0, finite(span.tokensIn));
    const ownOut = Math.max(0, finite(span.tokensOut));
    const row: TraceRow = {
      span,
      level,
      parentId,
      hidden,
      descendants: 0,
      duration: end - start,
      cost: own,
      tokensIn: ownIn,
      tokensOut: ownOut,
      offset: 0,
      extent: 0,
    };
    rows.push(row);
    if (!queued) {
      first = Math.min(first, start);
      last = Math.max(last, end);
    }
    totals.cost += own;
    totals.tokens += ownIn + ownOut;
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
    cumulative += measure === 'tokens' ? ownIn + ownOut : own;
    const childHidden = hidden || folded.has(span.id);
    for (const child of [...(span.children ?? [])].sort(byStart)) {
      const nested = visit(child, level + 1, span.id, childHidden);
      row.descendants += nested.descendants + 1;
      row.cost += nested.cost;
      row.tokensIn += nested.tokensIn;
      row.tokensOut += nested.tokensOut;
    }
    if (measure !== 'time') {
      row.offset = costStart;
      row.extent = cumulative - costStart;
    } else {
      row.offset = start;
      row.extent = end - start;
    }
    return {
      descendants: row.descendants,
      cost: row.cost,
      tokensIn: row.tokensIn,
      tokensOut: row.tokensOut,
    };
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

  const extent = measure === 'time' ? last : cumulative;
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

export interface TracePlanRow {
  plannedOffset: number;
  plannedExtent: number;
  offset: number;
  extent: number;
  within: number;
  delta: number | undefined;
  expected: boolean;
}

export interface TracePlan {
  rows: Record<string, TracePlanRow>;
  plannedFinish: number;
  eta: number;
  gap: number;
  hasPlan: boolean;
}

const ON_PLAN_MS = 1000;

function plannedRange(span: TraceSpan): [number, number] | null {
  const { plannedStart, plannedEnd } = span;
  if (
    typeof plannedStart !== 'number' ||
    typeof plannedEnd !== 'number' ||
    !Number.isFinite(plannedStart) ||
    !Number.isFinite(plannedEnd)
  ) {
    return null;
  }
  return [plannedStart, Math.max(plannedStart, plannedEnd)];
}

export function layoutPlan(rows: TraceRow[], now: number): TracePlan {
  const result: Record<string, TracePlanRow> = {};
  const settled: { plannedEnd: number; slip: number }[] = [];
  let plannedFinish = 0;
  let eta = 0;
  let hasPlan = false;
  const ordered = rows
    .map((row) => ({ row, range: plannedRange(row.span) }))
    .sort(
      (a, b) =>
        (a.range ? a.range[0] : finite(a.row.span.start)) -
        (b.range ? b.range[0] : finite(b.row.span.start))
    );
  for (const { row, range } of ordered) {
    const { span } = row;
    const queued = span.status === 'queued';
    const start = finite(span.start);
    if (!range) {
      const end = queued ? start : start + row.duration;
      result[span.id] = {
        plannedOffset: start,
        plannedExtent: 0,
        offset: start,
        extent: queued ? 0 : row.duration,
        within: queued ? 0 : row.duration,
        delta: undefined,
        expected: false,
      };
      eta = Math.max(eta, end);
      continue;
    }
    hasPlan = true;
    const [plannedStart, plannedEnd] = range;
    const plannedExtent = plannedEnd - plannedStart;
    plannedFinish = Math.max(plannedFinish, plannedEnd);
    let offset: number;
    let extent: number;
    let expectedEnd: number;
    let delta: number | undefined;
    if (queued) {
      const before = settled.filter((item) => item.plannedEnd <= plannedStart + 1e-9);
      const slip = before.length ? Math.max(...before.map((item) => item.slip)) : 0;
      offset = Math.max(now, plannedStart + slip);
      extent = plannedExtent;
      expectedEnd = offset + plannedExtent;
    } else if (span.status === 'running') {
      offset = start;
      extent = row.duration;
      expectedEnd = Math.max(start + row.duration, start + plannedExtent, now);
      delta = row.duration > plannedExtent ? row.duration - plannedExtent : undefined;
    } else {
      offset = start;
      extent = row.duration;
      expectedEnd = start + row.duration;
      delta = span.status === 'completed' ? row.duration - plannedExtent : undefined;
    }
    settled.push({ plannedEnd, slip: expectedEnd - plannedEnd });
    eta = Math.max(eta, expectedEnd);
    result[span.id] = {
      plannedOffset: plannedStart,
      plannedExtent,
      offset,
      extent,
      within: queued ? extent : Math.min(extent, plannedExtent),
      delta,
      expected: queued,
    };
  }
  const gap = hasPlan ? eta - plannedFinish : 0;
  return {
    rows: result,
    plannedFinish,
    eta,
    gap: Math.abs(gap) < ON_PLAN_MS ? 0 : gap,
    hasPlan,
  };
}

export function getPlanExtent(plan: TracePlan, now: number, last: number): number {
  return Math.max(plan.plannedFinish, plan.eta, now, last);
}

export const PLAN_CHIP_GAP = 6;

export function placePlanChips(
  anchors: readonly [number, number],
  widths: readonly [number, number],
  lane: number,
  gap = PLAN_CHIP_GAP
): [number, number] | null {
  const [first, second] = anchors;
  const [firstWidth, secondWidth] = widths;
  if (lane <= 0 || firstWidth <= 0 || secondWidth <= 0) {
    return null;
  }
  if (firstWidth + gap + secondWidth > lane) {
    return null;
  }
  const firstStart = Math.min(
    Math.max(first - firstWidth, 0),
    lane - firstWidth - gap - secondWidth
  );
  const secondStart = Math.min(Math.max(second, firstStart + firstWidth + gap), lane - secondWidth);
  return [Math.round(firstStart), Math.round(secondStart)];
}
