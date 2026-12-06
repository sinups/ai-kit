import type React from 'react';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';
import type { StatusMarkStatus } from '../primitives/StatusMark/StatusMark';

export type AgentLoopStepStatus = 'queued' | 'running' | 'done' | 'failed';

export type AgentLoopRunStatus = 'waiting' | 'running' | 'done' | 'failed';

export interface AgentLoopTool {
  /** Name of the tool, read out and shown in the card of the step, for example `GitHub` */
  name: string;
  /** Logo of the tool on a small tile */
  icon?: React.ReactNode;
}

export interface AgentLoopStep {
  /** Stable id; `from` and `to` of a loop point at it */
  id: string;
  /** One word for the step, for example `Plan`, `Build` or `QA` */
  label: string;
  /** `queued` by default */
  status?: AgentLoopStepStatus;
  /** Name of the agent doing the step, shown in its card */
  agent?: string;
  /** Model the agent runs on, for example `Opus 5.5` */
  model?: string;
  /** Logo of the model or the agent on a small tile after the label; its name comes from `model` */
  icon?: React.ReactNode;
  /** What the step did or is doing, one short line */
  summary?: string;
  /** Time the step took over all its runs, in milliseconds */
  durationMs?: number;
  /** Tokens the step spent over all its runs */
  tokens?: number;
  /** 0–1 on the running step; left out, its bar sweeps */
  progress?: number;
  /** Tools the step works with, shown as overlapping tiles */
  tools?: AgentLoopTool[];
}

export interface AgentLoopBack {
  /** Stable id, `<from>-><to>` by default */
  id?: string;
  /** Id of the later step the run went back from */
  from: string;
  /** Id of the earlier step (or the same one) it went back to */
  to: string;
  /** How many times the run took this way back; 0 draws a dashed possible path */
  count: number;
  /** Trigger in a few words, for example `checks failed` */
  label?: string;
  /** Why the run went back each time, oldest first */
  reasons?: string[];
}

export interface AgentLoopArtifact {
  /** Stable id, used as the key */
  id: string;
  /** Name of the output, for example `Checkout · 1440px` */
  title: string;
  /** Grey line under the title, for example `Pending · QA` */
  caption?: string;
  /** Thumbnail in the tile, usually an `<img>`; left out, the tile shows an empty surface */
  preview?: React.ReactNode;
  /** Logo before the title on a small tile, for example the tool that made it */
  icon?: React.ReactNode;
  /** Opens the artifact as a link */
  href?: string;
  /** Opens the artifact in the host, for example in a lightbox; ignored when `href` is set */
  onClick?: () => void;
}

export type AgentLoopTarget = { type: 'step'; id: string } | { type: 'loop'; id: string };

export interface AgentLoopLabels {
  title: string;
  steps: string;
  loops: string;
  iteration: (iteration: number) => string;
  tokens: (formatted: string) => string;
  stepQueued: string;
  stepRunning: string;
  stepDone: string;
  stepFailed: string;
  runWaiting: string;
  runRunning: (step: string) => string;
  runDone: string;
  runFailed: (step: string) => string;
  waiting: string;
  noValue: string;
  stepOf: (index: number, total: number) => string;
  ran: (times: number) => string;
  tools: string;
  moreTools: (count: number) => string;
  wentBack: string;
  times: (count: number) => string;
  backTo: (from: string, to: string) => string;
  timesSpoken: (count: number) => string;
  loopLabel: string;
  reasons: string;
  noReasons: string;
  empty: string;
  emptyDescription: string;
  loading: string;
  artifacts: string;
}

export const DEFAULT_AGENT_LOOP_LABELS: AgentLoopLabels = {
  title: 'Agent loop',
  steps: 'Steps',
  loops: 'Times the run went back',
  iteration: (iteration) => `Iteration ${iteration}`,
  tokens: (formatted) => `${formatted} tokens`,
  stepQueued: 'Queued',
  stepRunning: 'Running',
  stepDone: 'Done',
  stepFailed: 'Failed',
  runWaiting: 'Waiting',
  runRunning: (step) => `Running · ${step}`,
  runDone: 'Done',
  runFailed: (step) => `Failed · ${step}`,
  waiting: 'Waiting for its turn',
  noValue: '–',
  stepOf: (index, total) => `Step ${index} of ${total}`,
  ran: (times) => `Ran ${times} times`,
  tools: 'Tools',
  moreTools: (count) => `+${count}`,
  wentBack: 'Went back',
  times: (count) => `${count}×`,
  backTo: (from, to) => `${from} back to ${to}`,
  timesSpoken: (count) => (count === 0 ? 'never' : count === 1 ? 'once' : `${count} times`),
  loopLabel: 'went back',
  reasons: 'Reasons',
  noReasons: 'No reasons recorded',
  empty: 'No steps in this loop',
  emptyDescription: 'Pass the steps of the run in order.',
  loading: 'Loading the loop',
  artifacts: 'Artifacts',
};

export interface AgentLoopLane {
  id: string;
  loop: AgentLoopBack;
  fromIndex: number;
  toIndex: number;
  lane: number;
}

export function getLoopId(loop: AgentLoopBack): string {
  return loop.id ?? `${loop.from}->${loop.to}`;
}

export function placeLoops(steps: AgentLoopStep[], loops: AgentLoopBack[]): AgentLoopLane[] {
  const index = new Map(steps.map((step, position) => [step.id, position]));
  const seen = new Set<string>();
  const kept: Omit<AgentLoopLane, 'lane'>[] = [];
  for (const loop of loops) {
    const id = getLoopId(loop);
    const fromIndex = index.get(loop.from);
    const toIndex = index.get(loop.to);
    if (seen.has(id) || fromIndex === undefined || toIndex === undefined || toIndex > fromIndex) {
      continue;
    }
    seen.add(id);
    kept.push({ id, loop, fromIndex, toIndex });
  }
  return kept
    .sort(
      (a, b) =>
        a.fromIndex - a.toIndex - (b.fromIndex - b.toIndex) ||
        a.fromIndex - b.fromIndex ||
        a.toIndex - b.toIndex
    )
    .map((entry, lane) => ({ ...entry, lane }));
}

export function countWentBack(lanes: AgentLoopLane[]): number {
  return lanes.reduce((sum, { loop }) => sum + Math.max(0, Math.floor(loop.count)), 0);
}

export function countRuns(lanes: AgentLoopLane[], stepIndex: number): number {
  return lanes.reduce(
    (sum, { loop, fromIndex, toIndex }) =>
      toIndex <= stepIndex && stepIndex <= fromIndex ? sum + Math.max(0, loop.count) : sum,
    1
  );
}

export function sumTokens(steps: AgentLoopStep[]): number | undefined {
  const known = steps.filter((step) => isFiniteNumber(step.tokens));
  return known.length ? known.reduce((sum, step) => sum + (step.tokens ?? 0), 0) : undefined;
}

export function getRunStatus(steps: AgentLoopStep[]): {
  status: AgentLoopRunStatus;
  step?: AgentLoopStep;
} {
  const running = steps.find((step) => step.status === 'running');
  if (running) {
    return { status: 'running', step: running };
  }
  const failed = steps.find((step) => step.status === 'failed');
  if (failed) {
    return { status: 'failed', step: failed };
  }
  if (steps.length > 0 && steps.every((step) => step.status === 'done')) {
    return { status: 'done' };
  }
  return { status: 'waiting' };
}

export function getRunLabel(run: ReturnType<typeof getRunStatus>, labels: AgentLoopLabels): string {
  if (run.status === 'failed') {
    return labels.runFailed(run.step?.label ?? '');
  }
  if (run.status === 'running') {
    return labels.runRunning(run.step?.label ?? '');
  }
  return run.status === 'done' ? labels.runDone : labels.runWaiting;
}

export function getStepStatusLabel(status: AgentLoopStepStatus, labels: AgentLoopLabels): string {
  return {
    queued: labels.stepQueued,
    running: labels.stepRunning,
    done: labels.stepDone,
    failed: labels.stepFailed,
  }[status];
}

export const RUN_UI_STATUS: Record<AgentLoopRunStatus, AgentUiStatus> = {
  waiting: 'idle',
  running: 'running',
  done: 'success',
  failed: 'error',
};

export const STEP_MARK_STATUS: Record<AgentLoopStepStatus, StatusMarkStatus | null> = {
  queued: 'queued',
  running: null,
  done: 'success',
  failed: 'error',
};

export function clampProgress(progress: number | undefined): number | undefined {
  return isFiniteNumber(progress) ? Math.min(1, Math.max(0, progress)) : undefined;
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
