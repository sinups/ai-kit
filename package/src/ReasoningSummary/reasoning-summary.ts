import type React from 'react';
import type { EffortLevelValue } from '../model-settings/types';
import { formatDuration, type DurationUnits } from '../utils/format-elapsed';
import { formatTokens } from '../utils/format-tokens';

export type ReasoningStepKind =
  | 'search'
  | 'read'
  | 'analyze'
  | 'plan'
  | 'code'
  | 'test'
  | (string & {});

/** One step of the turn: one segment of the bar and one row of the Steps list */
export type ReasoningStep = {
  /** Stable id; a new id grows into the bar once */
  id: string;
  /** What kind of step it is: picks its colour, icon and name */
  kind: ReasoningStepKind;
  /** What it did, in the past tense: `Searched the docs for rate limits`; the kind name when missing */
  label?: string;
  /** How long it took in ms; leave it out on the running step */
  durationMs?: number;
  /** The step is going on now; it counts on its own from `startedAt` */
  running?: boolean;
  /** When the running step started, as a timestamp in ms; the moment it appeared by default */
  startedAt?: number;
  /** Id of the model that did it: ties the step to its model row */
  modelId?: string;
  /** The step failed: its segment and row are marked */
  error?: boolean;
};

/** A model that took part in the turn */
export type ReasoningModel = {
  id: string;
  name: string;
  /** Mark of the model or its vendor; the first letter of the name when missing */
  icon?: React.ReactNode;
  /** How hard it thought: four bars, lit in the colour of the kind it spent most time on */
  effort?: EffortLevelValue;
  /** What it did in this turn: `Researching` */
  role?: string;
  /** Who makes it, shown in its details */
  provider?: string;
  /** What it read and wrote */
  tokens?: { input?: number; output?: number };
  /** What it cost, in dollars */
  cost?: number;
  /** Why it was picked */
  note?: string;
};

/** A source the agent searched */
export type ReasoningSource = {
  id: string;
  name: string;
  /** What was found there: `11 issues · 3 PRs` */
  detail?: string;
  /** Opens the source */
  href?: string;
  /** Logo of the source; the first letter of the name when missing */
  icon?: React.ReactNode;
};

/** Name, colour and icon of a kind of step */
export type ReasoningKind = {
  label?: string;
  icon?: React.ReactNode;
  /** Any CSS colour, best a kit token such as `var(--ae-chart-4)` */
  color?: string;
};

export type ReasoningPanel = 'sources' | 'steps';

export type ReasoningEffort = 'low' | 'medium' | 'high' | 'max';

export interface ReasoningSummaryLabels {
  /** Header while it reasons */
  running: string;
  /** Header once it is done, before the total time */
  done: string;
  /** Live announcement once it is done */
  announce: (duration: string, steps: number) => string;
  /** Name of the card */
  region: string;
  /** Name of the list of kinds */
  kinds: string;
  /** Name of the list of models */
  models: string;
  /** Footer button with the sources */
  sources: (count: number) => string;
  /** Name of the Sources list */
  sourcesList: string;
  /** Last row of the Sources list when more were searched than passed */
  moreSources: (count: number) => string;
  /** Steps toggle and the name of the Steps list */
  steps: string;
  /** Footer text when there are no sources */
  stepCount: (count: number) => string;
  /** Names of the built-in kinds */
  kindNames: Record<'search' | 'read' | 'analyze' | 'plan' | 'code' | 'test', string>;
  /** Words of the effort levels */
  effort: Record<ReasoningEffort, string>;
  /** Accessible name of a model row */
  model: (parts: { name: string; role?: string; time: string; effort?: string }) => string;
  /** Number of steps in the model details */
  modelSteps: (count: number) => string;
  /** Tokens in the model details */
  tokens: (formatted: string) => string;
  /** Cost in the model details */
  cost: (dollars: number) => string;
  /** Word instead of the time of a failed step */
  failed: string;
  /** Text of a card without steps */
  empty: string;
  /** Time of a step or a kind; one decimal under a minute by default */
  time?: (ms: number) => string;
}

/** Overrides of the labels: every field optional, the kind names and effort words one by one */
export type ReasoningSummaryLabelsInput = Partial<
  Omit<ReasoningSummaryLabels, 'kindNames' | 'effort'>
> & {
  kindNames?: Partial<ReasoningSummaryLabels['kindNames']>;
  effort?: Partial<ReasoningSummaryLabels['effort']>;
};

export const DEFAULT_REASONING_SUMMARY_LABELS: ReasoningSummaryLabels = {
  running: 'Reasoning',
  done: 'Reasoned for',
  announce: (duration, steps) =>
    `Reasoned for ${duration}, ${steps} ${steps === 1 ? 'step' : 'steps'}`,
  region: 'Reasoning summary',
  kinds: 'Time per kind',
  models: 'Models',
  sources: (count) => `Searched ${formatCount(count)} ${count === 1 ? 'source' : 'sources'}`,
  sourcesList: 'Sources',
  moreSources: (count) => `+${formatCount(count)} more`,
  steps: 'Steps',
  stepCount: (count) => `${formatCount(count)} ${count === 1 ? 'step' : 'steps'}`,
  kindNames: {
    search: 'Search',
    read: 'Read',
    analyze: 'Analyze',
    plan: 'Plan',
    code: 'Code',
    test: 'Test',
  },
  effort: { low: 'low', medium: 'medium', high: 'high', max: 'max' },
  model: ({ name, role, time, effort }) =>
    [name, role, time, effort ? `${effort} effort` : undefined].filter(Boolean).join(', '),
  modelSteps: (count) => `${formatCount(count)} ${count === 1 ? 'step' : 'steps'}`,
  tokens: (formatted) => `${formatted} tokens`,
  cost: (dollars) => (dollars > 0 && dollars < 0.01 ? '<$0.01' : `$${dollars.toFixed(2)}`),
  failed: 'Failed',
  empty: 'No steps were recorded',
};

export const BUILT_IN_KINDS = ['search', 'read', 'analyze', 'plan', 'code', 'test'] as const;

export type BuiltInKind = (typeof BUILT_IN_KINDS)[number];

export const EFFORT_BARS: Record<ReasoningEffort, number> = { low: 1, medium: 2, high: 3, max: 4 };

export function formatCount(value: number): string {
  return Math.max(0, Math.floor(safeNumber(value))).toLocaleString('en-US');
}

export function safeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function isBuiltInKind(kind: string): kind is BuiltInKind {
  return (BUILT_IN_KINDS as readonly string[]).includes(kind);
}

export function formatReasoningTime(ms: number, units?: Partial<DurationUnits>): string {
  const safe = safeNumber(ms);
  if (safe < 60_000) {
    const seconds = Math.floor(safe / 100) / 10;
    const suffix = units?.seconds ?? 's';
    return `${seconds.toFixed(1)}${suffix}`;
  }
  return formatDuration(safe, units);
}

export function formatTotalTime(ms: number, units?: Partial<DurationUnits>): string {
  const safe = safeNumber(ms);
  if (safe < 10_000) {
    return formatReasoningTime(safe, units);
  }
  return formatDuration(Math.round(safe / 1000) * 1000, units);
}

export function stepTime(step: ReasoningStep, now: number, firstSeen?: number): number {
  if (step.running && step.durationMs === undefined) {
    const start = step.startedAt ?? firstSeen ?? now;
    return Math.max(0, now - start);
  }
  return safeNumber(step.durationMs);
}

export type KindTotal = { kind: string; ms: number; steps: number };

export function totalsByKind(steps: ReasoningStep[], times: number[]): KindTotal[] {
  const order: string[] = [];
  const totals = new Map<string, KindTotal>();
  steps.forEach((step, index) => {
    const kind = step.kind || 'other';
    const entry = totals.get(kind);
    if (entry) {
      entry.ms += times[index];
      entry.steps += 1;
    } else {
      order.push(kind);
      totals.set(kind, { kind, ms: times[index], steps: 1 });
    }
  });
  return order.map((kind) => totals.get(kind) as KindTotal);
}

export type ModelTotal = { ms: number; steps: number; mainKind?: string };

export function totalsByModel(steps: ReasoningStep[], times: number[]): Map<string, ModelTotal> {
  const result = new Map<string, ModelTotal & { byKind: Map<string, number> }>();
  steps.forEach((step, index) => {
    if (!step.modelId) {
      return;
    }
    const entry = result.get(step.modelId) ?? { ms: 0, steps: 0, byKind: new Map() };
    entry.ms += times[index];
    entry.steps += 1;
    entry.byKind.set(step.kind, (entry.byKind.get(step.kind) ?? 0) + times[index]);
    result.set(step.modelId, entry);
  });
  const out = new Map<string, ModelTotal>();
  result.forEach((entry, id) => {
    let mainKind: string | undefined;
    let best = -1;
    entry.byKind.forEach((ms, kind) => {
      if (ms > best) {
        best = ms;
        mainKind = kind;
      }
    });
    out.set(id, { ms: entry.ms, steps: entry.steps, mainKind });
  });
  return out;
}

export function effortBars(effort: EffortLevelValue | undefined): number {
  return effort && effort in EFFORT_BARS ? EFFORT_BARS[effort as ReasoningEffort] : 0;
}

export function modelTokens(tokens: ReasoningModel['tokens']): number | undefined {
  if (!tokens) {
    return undefined;
  }
  const sum = safeNumber(tokens.input) + safeNumber(tokens.output);
  return sum > 0 ? sum : undefined;
}

export function formatModelTokens(tokens: ReasoningModel['tokens']): string | undefined {
  const sum = modelTokens(tokens);
  return sum === undefined ? undefined : formatTokens(sum);
}

export function initialOf(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?';
}
