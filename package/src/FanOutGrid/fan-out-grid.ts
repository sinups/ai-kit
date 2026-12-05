import { formatCost } from '../model-settings/usage';
import { formatDuration } from '../utils/format-elapsed';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';

export type FanOutTaskStatus =
  | 'queued'
  | 'running'
  | 'retrying'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface FanOutTask {
  /** Stable unique id; a retried task keeps it */
  id: string;
  /** What this one task works on, for example the domain, page or ticket */
  title: string;
  /** Where the task is now; picks the tint of its cell */
  status: FanOutTaskStatus;
  /** Worker that runs the task, shown in its details */
  worker?: string;
  /** Moment the task started, in the same clock as `now`: a timestamp or ms from the start of the job */
  startedAt?: number | Date;
  /** Moment the task ended, in the same clock as `startedAt` */
  endedAt?: number | Date;
  /** Money the task spent */
  cost?: number;
  /** Attempts so far; 2 and more show in its details */
  attempts?: number;
  /** What the task found or produced, up to four lines in its details */
  result?: string;
  /** Why the task failed, up to four lines in its details */
  error?: string;
}

export const FAN_OUT_LEGEND_ORDER: FanOutTaskStatus[] = [
  'completed',
  'running',
  'retrying',
  'failed',
  'cancelled',
];

export interface FanOutGridLabels {
  /** Heading of the grid, `Fan-out` by default */
  title: string;
  /** Legend word for queued tasks, `queued` by default */
  queued: string;
  /** Legend word for running tasks, `running` by default */
  running: string;
  /** Legend word for retrying tasks, `retrying` by default */
  retrying: string;
  /** Legend word for completed tasks, `done` by default */
  completed: string;
  /** Legend word for failed tasks, `failed` by default */
  failed: string;
  /** Legend word for cancelled tasks, `cancelled` by default */
  cancelled: string;
  /** Status in the details of a queued task, `Queued` by default */
  statusQueued: string;
  /** Status in the details of a running task, `Running` by default */
  statusRunning: string;
  /** Status in the details of a retrying task, `Retrying` by default */
  statusRetrying: string;
  /** Status in the details of a completed task, `Done` by default */
  statusCompleted: string;
  /** Status in the details of a failed task, `Failed` by default */
  statusFailed: string;
  /** Status in the details of a cancelled task, `Cancelled` by default */
  statusCancelled: string;
  /** Read with the progress in the header, `37 of 240 done` by default */
  progress: (done: number, total: number) => string;
  /** Estimate in the header while the job runs, `~15s left` by default */
  timeLeft: (time: string) => string;
  /** Time in the header once nothing is left to run, `Finished in 26s` by default */
  finishedIn: (time: string) => string;
  /** Read before the total cost in the header, `Cost` by default */
  totalCost: string;
  /** Accessible name of the grid, `240 tasks – arrow keys move, Enter keeps the details` by default */
  grid: (total: number) => string;
  /** Accessible name of the legend, `Show only` by default */
  legend: string;
  /** Button that retries every failed task, `Retry failed` by default */
  retryFailed: string;
  /** Attempt in the details of a task tried more than once, `attempt 2` by default */
  attempt: (attempt: number) => string;
  /** Announced in steps of ten percent, `120 of 240 done, 2 failed.` by default */
  announceProgress: (done: number, total: number, failed: number) => string;
  /** Announced once nothing is left to run, `Finished: 238 done, 2 failed, $3.09.` by default */
  announceFinished: (done: number, failed: number, cost: string | undefined) => string;
  /** Title of the grid without tasks, `No tasks yet` by default */
  emptyTitle: string;
  /** Text under the title of the empty grid */
  emptyDescription: string;
  /** Accessible name of the placeholder while tasks load, `Loading tasks` by default */
  loading: string;
}

export const DEFAULT_FAN_OUT_GRID_LABELS: FanOutGridLabels = {
  title: 'Fan-out',
  queued: 'queued',
  running: 'running',
  retrying: 'retrying',
  completed: 'done',
  failed: 'failed',
  cancelled: 'cancelled',
  statusQueued: 'Queued',
  statusRunning: 'Running',
  statusRetrying: 'Retrying',
  statusCompleted: 'Done',
  statusFailed: 'Failed',
  statusCancelled: 'Cancelled',
  progress: (done, total) => `${done} of ${total} done`,
  timeLeft: (time) => `~${time} left`,
  finishedIn: (time) => `Finished in ${time}`,
  totalCost: 'Cost',
  grid: (total) =>
    `${total} ${total === 1 ? 'task' : 'tasks'} – arrow keys move, Enter keeps the details`,
  legend: 'Show only',
  retryFailed: 'Retry failed',
  attempt: (attempt) => `attempt ${attempt}`,
  announceProgress: (done, total, failed) =>
    `${done} of ${total} done${failed > 0 ? `, ${failed} failed` : ''}.`,
  announceFinished: (done, failed, cost) =>
    `Finished: ${done} done, ${failed} failed${cost ? `, ${cost}` : ''}.`,
  emptyTitle: 'No tasks yet',
  emptyDescription: 'Tasks show up here as soon as the job fans out, one cell each.',
  loading: 'Loading tasks',
};

const STATUS_LABEL_KEY: Record<FanOutTaskStatus, keyof FanOutGridLabels> = {
  queued: 'statusQueued',
  running: 'statusRunning',
  retrying: 'statusRetrying',
  completed: 'statusCompleted',
  failed: 'statusFailed',
  cancelled: 'statusCancelled',
};

const UI_STATUS: Record<FanOutTaskStatus, AgentUiStatus> = {
  queued: 'pending',
  running: 'running',
  retrying: 'warning',
  completed: 'success',
  failed: 'error',
  cancelled: 'disabled',
};

export function getFanOutStatusLabel(status: FanOutTaskStatus, labels: FanOutGridLabels): string {
  return labels[STATUS_LABEL_KEY[status]] as string;
}

export function getFanOutUiStatus(status: FanOutTaskStatus): AgentUiStatus {
  return UI_STATUS[status];
}

export type FanOutCounts = Record<FanOutTaskStatus, number>;

export interface FanOutSummary {
  /** Tasks in the job */
  total: number;
  /** Tasks per status */
  counts: FanOutCounts;
  /** Cost of every task, `undefined` when none has a cost */
  cost: number | undefined;
  /** Nothing is queued, running or retrying any more */
  finished: boolean;
  /** Estimated ms until the job ends, `undefined` until three timed tasks completed or once finished */
  remaining: number | undefined;
  /** Ms from the first start to the last end once finished, `undefined` without times */
  elapsed: number | undefined;
  /** Ids of the failed tasks, in the order of the cells */
  failedIds: string[];
}

export function readTime(value: number | Date | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  const ms = value instanceof Date ? value.getTime() : value;
  return Number.isFinite(ms) ? ms : undefined;
}

export function getTaskDuration(task: FanOutTask, now?: number | Date): number | undefined {
  const start = readTime(task.startedAt);
  const end = readTime(task.endedAt) ?? (task.status === 'running' ? readTime(now) : undefined);
  if (start === undefined || end === undefined) {
    return undefined;
  }
  return Math.max(0, end - start);
}

export const MIN_TIMED_FOR_ESTIMATE = 3;

export function summarizeFanOut(
  tasks: readonly FanOutTask[],
  options: { workers?: number; now?: number | Date } = {}
): FanOutSummary {
  const counts: FanOutCounts = {
    queued: 0,
    running: 0,
    retrying: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
  };
  let cost: number | undefined;
  let first: number | undefined;
  let last: number | undefined;
  let timedTotal = 0;
  let timedCount = 0;
  const failedIds: string[] = [];
  for (const task of tasks) {
    counts[task.status] += 1;
    if (task.cost !== undefined && Number.isFinite(task.cost)) {
      cost = (cost ?? 0) + task.cost;
    }
    if (task.status === 'failed') {
      failedIds.push(task.id);
    }
    const start = readTime(task.startedAt);
    const end = readTime(task.endedAt);
    if (start !== undefined) {
      first = first === undefined ? start : Math.min(first, start);
    }
    if (end !== undefined) {
      last = last === undefined ? end : Math.max(last, end);
    }
    if (task.status === 'completed' && start !== undefined && end !== undefined) {
      timedTotal += Math.max(0, end - start);
      timedCount += 1;
    }
  }
  const active = counts.running + counts.retrying;
  const finished = tasks.length > 0 && counts.queued + active === 0;
  let remaining: number | undefined;
  if (!finished && timedCount >= MIN_TIMED_FOR_ESTIMATE) {
    const average = timedTotal / timedCount;
    const at = readTime(options.now);
    let work = (counts.queued + counts.retrying) * average;
    for (const task of tasks) {
      if (task.status !== 'running') {
        continue;
      }
      const start = readTime(task.startedAt);
      const spent = at !== undefined && start !== undefined ? at - start : average / 2;
      work += Math.max(average * 0.1, average - spent);
    }
    const workers = Math.max(1, options.workers ?? active);
    remaining = work / workers;
  }
  const elapsed =
    finished && first !== undefined && last !== undefined ? Math.max(0, last - first) : undefined;
  return { total: tasks.length, counts, cost, finished, remaining, elapsed, failedIds };
}

export function formatRemaining(ms: number): string {
  if (ms < 10_000) {
    return `${Math.max(0.1, Math.round(ms / 100) / 10)}s`;
  }
  return formatDuration(ms);
}

export function getProgressStep(done: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.floor((done / total) * 10);
}

export const defaultFormatFanOutCost = (amount: number) => formatCost(amount);
