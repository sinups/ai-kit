export type PlanStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';

export interface PlanStep {
  /** Stable id of the step; keys, timers and `aria-current` follow it, not the index */
  id: string;
  /** What the step does, one line */
  title: string;
  /** Grey line under the title */
  detail?: string;
  /** Tool the step calls, shown as a monospace chip, for example `stripe.query` */
  tool?: string;
  /** `pending` by default */
  status?: PlanStepStatus;
  /** Time the step took in milliseconds; on the running step it replaces the live timer */
  durationMs?: number;
  /** When the running step started, epoch milliseconds; the step then shows a live timer */
  startedAt?: number;
}

export type PlanRunStatus = 'idle' | 'running' | 'done' | 'failed';

export interface PlanRun {
  status: PlanRunStatus;
  /** 1-based position of the running, failed or next step; 0 while idle or done */
  position: number;
  total: number;
  /** Sum of the reported durations of the finished steps */
  finishedMs: number;
  /** Start of the running step, when it reports one */
  runningSince?: number;
}

export function getPlanStepStatus(step: PlanStep): PlanStepStatus {
  return step.status ?? 'pending';
}

function isTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

export function getPlanRun(steps: readonly PlanStep[]): PlanRun {
  const total = steps.length;
  const statuses = steps.map(getPlanStepStatus);
  const finishedMs = steps.reduce(
    (sum, step, index) =>
      statuses[index] !== 'running' && isTime(step.durationMs) ? sum + step.durationMs : sum,
    0
  );
  const running = statuses.indexOf('running');
  if (running >= 0) {
    const step = steps[running];
    return {
      status: 'running',
      position: running + 1,
      total,
      finishedMs,
      runningSince: isTime(step.startedAt) ? step.startedAt : undefined,
    };
  }
  const failed = statuses.indexOf('failed');
  if (failed >= 0) {
    return { status: 'failed', position: failed + 1, total, finishedMs };
  }
  if (total > 0 && statuses.every((status) => status === 'done' || status === 'skipped')) {
    return { status: 'done', position: 0, total, finishedMs };
  }
  if (statuses.some((status) => status !== 'pending')) {
    return { status: 'running', position: statuses.indexOf('pending') + 1, total, finishedMs };
  }
  return { status: 'idle', position: 0, total, finishedMs };
}

/** Elapsed time of a run: the finished steps plus the running one, `undefined` when nothing reports time */
export function getPlanRunElapsed(run: PlanRun, steps: readonly PlanStep[], now: number) {
  const running = run.status === 'running' ? steps[run.position - 1] : undefined;
  const runningMs =
    running && getPlanStepStatus(running) === 'running'
      ? isTime(running.durationMs)
        ? running.durationMs
        : run.runningSince !== undefined
          ? Math.max(0, now - run.runningSince)
          : undefined
      : undefined;
  if (runningMs === undefined && run.finishedMs === 0) {
    return undefined;
  }
  return run.finishedMs + (runningMs ?? 0);
}

/** Step time as affectUI shows it: tenths of a second under a minute, `1m 5s` above */
export function formatPlanStepTime(ms: number): string {
  if (!isTime(ms)) {
    return '';
  }
  if (ms < 60_000) {
    return `${(Math.floor(ms / 100) / 10).toFixed(1)}s`;
  }
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

/** Steps a plan carries: only entries with an id and a title, in order */
export function readPlanSteps(steps: unknown): PlanStep[] {
  if (!Array.isArray(steps)) {
    return [];
  }
  return steps.filter(
    (step): step is PlanStep =>
      !!step &&
      typeof step === 'object' &&
      typeof (step as PlanStep).id === 'string' &&
      typeof (step as PlanStep).title === 'string'
  );
}

/** Time estimate a plan carries, trimmed; empty when it is missing or not a string */
export function readPlanEstimate(estimate: unknown): string {
  return typeof estimate === 'string' ? estimate.trim() : '';
}

/** Elapsed time of the whole run in whole seconds: `4s`, `2m 5s`, `3m` */
export function formatPlanRunTime(ms: number): string {
  if (!isTime(ms)) {
    return '';
  }
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const rest = seconds % 60;
  const minutes = Math.floor(seconds / 60);
  return rest ? `${minutes}m ${rest}s` : `${minutes}m`;
}
