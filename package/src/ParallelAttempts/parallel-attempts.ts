import type { ModelOption } from '../types';
import { formatCost } from '../model-settings/usage';
import type { BackgroundTaskStatus } from '../tasks/types';

export type ParallelAttemptStatus = 'queued' | 'running' | 'done' | 'failed' | 'cancelled';

export interface ParallelAttempt {
  /** Stable id; picks and keys rows */
  id: string;
  /** Model that makes the attempt; `icon` is shown on a small tile, `version` after the name */
  model: ModelOption;
  /** How this attempt goes about the task, shown after the model name */
  approach?: string;
  /** `running` fills the bar, `done` turns it green, `failed` red where it stopped */
  status: ParallelAttemptStatus;
  /** Progress from 0 to 100 while it runs, and where a failed or stopped one ended */
  progress?: number;
  /** What the attempt does right now, shown under the name while it runs */
  step?: string;
  /** Score from 0 to 100 once done; the highest done attempt is marked Best */
  score?: number;
  /** One line about the outcome, or the error of a failed attempt */
  note?: string;
  /** Moment the attempt started; with `endedAt` gives its time */
  startedAt?: number | Date;
  /** Moment the attempt finished */
  endedAt?: number | Date;
  /** Money spent on the attempt so far */
  cost?: number;
}

export interface ParallelAttemptsLabels {
  /** Heading, `Best of 3` by default and `Parallel attempts` while there are none */
  title: (count: number) => string;
  /** Finished attempts in the header, `1 of 3 done` by default */
  done: (finished: number, total: number) => string;
  /** Tag of the attempt with the highest score */
  best: string;
  /** Button that picks a finished attempt */
  use: string;
  /** Shown on the picked attempt */
  inUse: string;
  /** Accessible name of the pick button */
  useAction: (model: string, score?: number) => string;
  /** Accessible name of the pick button of the picked attempt */
  usingAction: (model: string, score?: number) => string;
  /** Read before the score */
  score: string;
  /** Read before the percentage of a running attempt */
  progress: string;
  /** Read before the total cost in the header */
  totalCost: string;
  /** Status word of a failed attempt */
  failed: string;
  /** Status word of a stopped attempt */
  cancelled: string;
  /** Status word of a done attempt without a score */
  finished: string;
  /** Line of an attempt that has not started */
  queued: string;
  /** Line of a running attempt without `step` */
  running: string;
  /** Title of the empty list */
  empty: string;
  /** Text under the title of the empty list */
  emptyDescription: string;
  /** Accessible name of the list while it loads */
  loading: string;
}

export const DEFAULT_PARALLEL_ATTEMPTS_LABELS: ParallelAttemptsLabels = {
  title: (count) => (count > 0 ? `Best of ${count}` : 'Parallel attempts'),
  done: (finished, total) => `${finished} of ${total} done`,
  best: 'Best',
  use: 'Use this one',
  inUse: 'In use',
  useAction: (model, score) =>
    score === undefined ? `Use ${model}` : `Use ${model}, score ${score}`,
  usingAction: (model, score) =>
    score === undefined ? `Using ${model}` : `Using ${model}, score ${score}`,
  score: 'score',
  progress: 'progress',
  totalCost: 'total cost',
  failed: 'Failed',
  cancelled: 'Stopped',
  finished: 'Done',
  queued: 'Waiting to start',
  running: 'Working…',
  empty: 'No attempts yet',
  emptyDescription:
    'Attempts show up here as soon as the agent starts them, each with its own bar.',
  loading: 'Loading attempts',
};

export function modelName(model: ModelOption): string {
  return model.version ? `${model.name} ${model.version}` : model.name;
}

export function isSettled(attempt: ParallelAttempt): boolean {
  return attempt.status === 'done' || attempt.status === 'failed' || attempt.status === 'cancelled';
}

export function isPickable(attempt: ParallelAttempt): boolean {
  return attempt.status === 'done';
}

export function clampPercent(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

export function getBarPercent(attempt: ParallelAttempt): number {
  if (attempt.status === 'done') {
    return 100;
  }
  if (attempt.status === 'queued') {
    return 0;
  }
  return clampPercent(attempt.progress);
}

export function getBestAttempt(attempts: readonly ParallelAttempt[]): ParallelAttempt | undefined {
  if (attempts.length === 0 || !attempts.every(isSettled)) {
    return undefined;
  }
  let best: ParallelAttempt | undefined;
  for (const attempt of attempts) {
    if (
      attempt.status !== 'done' ||
      attempt.score === undefined ||
      !Number.isFinite(attempt.score)
    ) {
      continue;
    }
    if (!best || (attempt.score as number) > (best.score as number)) {
      best = attempt;
    }
  }
  return best;
}

export function getTotalCost(attempts: readonly ParallelAttempt[]): number | undefined {
  const costs = attempts
    .map((attempt) => attempt.cost)
    .filter((cost): cost is number => cost !== undefined && Number.isFinite(cost));
  return costs.length === 0 ? undefined : costs.reduce((sum, cost) => sum + cost, 0);
}

export function resolvePicked(
  attempts: readonly ParallelAttempt[],
  picked: string | null | undefined,
  autoPick: boolean
): string | null {
  if (picked !== undefined) {
    return picked !== null &&
      attempts.some((attempt) => attempt.id === picked && isPickable(attempt))
      ? picked
      : null;
  }
  return autoPick ? (getBestAttempt(attempts)?.id ?? null) : null;
}

export function toTaskStatus(status: ParallelAttemptStatus): BackgroundTaskStatus {
  return status === 'done' ? 'completed' : status;
}

export function defaultFormatCost(amount: number): string {
  return formatCost(amount);
}
