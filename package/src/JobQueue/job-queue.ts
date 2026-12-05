import type { ModelOption } from '../types';
import { formatDuration } from '../utils/format-elapsed';

export type QueueJobStatus = 'queued' | 'running' | 'done' | 'failed';

export type QueueJobKind = 'llm' | 'tool' | 'agent' | 'human';

export type QueueJobPriority = 'high' | 'normal' | 'low';

export type QueueTime = number | Date;

export interface QueueJob {
  /** Stable id, unique in `jobs` */
  id: string;
  /** Short name of the work: `Summarize ticket #4964` */
  name: string;
  /** What runs the job; picks the tint of its mark: `llm` violet, `tool` green, `agent` grey, `human` blue; `llm` by default */
  kind?: QueueJobKind;
  /** `queued` waits in line, `running` sits in a worker, `done` and `failed` count in the bins */
  status: QueueJobStatus;
  /** Moment the job joined the queue */
  enqueuedAt: QueueTime;
  /** Moment a worker took the job */
  startedAt?: QueueTime;
  /** Moment the job finished or failed */
  endedAt?: QueueTime;
  /** Id of the worker in `workers` that runs the job; without it a running job takes the first free worker */
  workerId?: string;
  /** Progress of a running job from 0 to 100; without it the bar grows with the elapsed time against `estimate` */
  progress?: number;
  /** Expected run time in ms, used for the bar when `progress` is not given */
  estimate?: number;
  /** `high` goes to the front of the line, `low` to the back; `normal` by default */
  priority?: QueueJobPriority;
  /** Attempt number, 1 for the first run; above 1 the job shows as a retry */
  attempt?: number;
  /** Attempts allowed before the job fails for good */
  maxAttempts?: number;
  /** Where the job comes from or what it touches, shown after the kind in its card: `HubSpot` */
  detail?: string;
  /** Why the job failed, shown in its card */
  error?: string;
}

export interface QueueWorker {
  /** Stable id, unique in `workers`; jobs point at it with `workerId` */
  id: string;
  /** Name of the slot; the model name when left out */
  name?: string;
  /** Model the worker runs; its `icon` goes on the tile of the slot */
  model?: ModelOption;
}

export interface QueueRateLimit {
  /** Moment the provider started to refuse calls */
  from: QueueTime;
  /** Moment calls are allowed again; the header counts down to it */
  until: QueueTime;
  /** What hit the limit, shown as the title of the status: `Token limit 2M/min` */
  label?: string;
}

export interface QueueDepthPoint {
  /** Moment of the sample */
  at: QueueTime;
  /** Jobs waiting at that moment */
  depth: number;
}

export interface JobQueueTotals {
  /** Jobs done since the queue started, when `jobs` only holds the recent ones */
  done?: number;
  /** Jobs failed since the queue started */
  failed?: number;
}

export type JobQueueState = 'live' | 'idle' | 'paused' | 'limited';

export interface JobQueueLabels {
  /** Heading of the card and its accessible name */
  title: string;
  /** Status words in the header */
  live: string;
  paused: string;
  limited: string;
  /** Countdown after `limited`: `9s` */
  limitedFor: (ms: number) => string;
  /** Announced when the state changes */
  announceLive: string;
  announceIdle: string;
  announcePaused: string;
  announceLimited: string;
  announceBackpressure: (waiting: number) => string;
  /** Pause button */
  pause: string;
  resume: string;
  pauseLabel: string;
  resumeLabel: string;
  /** Worker stepper */
  workers: string;
  fewerWorkers: string;
  moreWorkers: string;
  workerCount: (count: number) => string;
  /** Stats */
  waiting: string;
  running: string;
  throughput: string;
  perMinute: string;
  waitP95: string;
  /** Column heads */
  queue: string;
  done: string;
  failed: string;
  depth: string;
  /** Empty queue; a free worker, and the header status when nothing waits or runs */
  nothingWaiting: string;
  idle: string;
  /** Queued jobs beyond the visible ones */
  more: (count: number) => string;
  /** Running job meta while the queue is paused or rate-limited */
  held: string;
  /** Kinds */
  llm: string;
  tool: string;
  agent: string;
  human: string;
  /** Priorities */
  high: string;
  normal: string;
  low: string;
  /** Job card */
  waited: string;
  ran: string;
  worker: string;
  priority: string;
  attempt: string;
  attemptOf: (attempt: number, max?: number) => string;
  retry: string;
  promote: string;
  cancel: string;
  close: string;
  /** Accessible name of a job button: its name, the kind word, its place in line, the waited or run time */
  jobLabel: (job: QueueJob, kind: string, place: number | undefined, time: string) => string;
  /** Waited and run times of jobs and Wait p95: `0.4s`, `5.2s`, `24s`, `1m 9s` */
  duration: (ms: number) => string;
  /** Text summary of the chart */
  chartSummary: (now: number, peak: number, average: number) => string;
  /** Axis ends of the chart */
  ago: (ms: number) => string;
  now: string;
  /** Empty state when there are no workers */
  empty: string;
  emptyDescription: string;
  /** Read while loading */
  loading: string;
}

const KIND_WORD: Record<QueueJobKind, keyof JobQueueLabels> = {
  llm: 'llm',
  tool: 'tool',
  agent: 'agent',
  human: 'human',
};

export const DEFAULT_JOB_QUEUE_LABELS: JobQueueLabels = {
  title: 'Queue',
  live: 'Live',
  paused: 'Paused',
  limited: 'Rate limited',
  limitedFor: (ms) => formatDuration(Math.ceil(ms / 1000) * 1000),
  announceLive: 'Queue running',
  announceIdle: 'Queue idle, nothing to run',
  announcePaused: 'Queue paused',
  announceLimited: 'Rate limited – workers paused',
  announceBackpressure: (waiting) => `${waiting} jobs waiting, above the backpressure line`,
  pause: 'Pause',
  resume: 'Resume',
  pauseLabel: 'Pause the queue',
  resumeLabel: 'Resume the queue',
  workers: 'Workers',
  fewerWorkers: 'One worker less',
  moreWorkers: 'One worker more',
  workerCount: (count) => `${count} ${count === 1 ? 'worker' : 'workers'}`,
  waiting: 'Waiting',
  running: 'Running',
  throughput: 'Throughput',
  perMinute: '/min',
  waitP95: 'Wait p95',
  queue: 'Queue',
  done: 'Done',
  failed: 'Failed',
  depth: 'Queue depth',
  nothingWaiting: 'Nothing waiting',
  idle: 'Idle',
  more: (count) => `+${count}`,
  held: 'Paused',
  llm: 'LLM call',
  tool: 'Tool call',
  agent: 'Sub-agent',
  human: 'Human review',
  high: 'High',
  normal: 'Normal',
  low: 'Low',
  waited: 'Waited',
  ran: 'Running',
  worker: 'Worker',
  priority: 'Priority',
  attempt: 'Attempt',
  attemptOf: (attempt, max) => (max ? `${attempt} of ${max}` : `${attempt}`),
  retry: 'Retry',
  promote: 'Move to front',
  cancel: 'Cancel',
  close: 'Close',
  jobLabel: (job, kind, place, time) =>
    [
      job.name,
      kind,
      place !== undefined ? `${ordinal(place)} in line` : undefined,
      time,
      job.priority && job.priority !== 'normal' ? `${job.priority} priority` : undefined,
      job.attempt && job.attempt > 1 ? `attempt ${job.attempt}` : undefined,
    ]
      .filter(Boolean)
      .join(', '),
  duration: formatJobTime,
  chartSummary: (now, peak, average) =>
    `Queue depth: ${now} waiting now, peak ${peak}, average ${average}`,
  ago: (ms) => `${formatDuration(ms)} ago`,
  now: 'now',
  empty: 'No workers',
  emptyDescription: 'Add a worker to start taking jobs from the queue.',
  loading: 'Loading the queue',
};

export function formatJobTime(ms: number): string {
  const safe = Math.max(0, ms);
  return safe < 10_000
    ? `${(Math.floor(safe / 100) / 10).toFixed(1)}s`
    : formatDuration(Math.floor(safe / 1000) * 1000);
}

function ordinal(place: number) {
  const tens = place % 100;
  const suffix =
    tens >= 11 && tens <= 13
      ? 'th'
      : place % 10 === 1
        ? 'st'
        : place % 10 === 2
          ? 'nd'
          : place % 10 === 3
            ? 'rd'
            : 'th';
  return `${place}${suffix}`;
}

export function kindWord(labels: JobQueueLabels, kind: QueueJobKind = 'llm') {
  return labels[KIND_WORD[kind]] as string;
}

export function toMs(time: QueueTime | undefined): number | undefined {
  if (time === undefined) {
    return undefined;
  }
  const value = typeof time === 'number' ? time : time.getTime();
  return Number.isFinite(value) ? value : undefined;
}

const PRIORITY_ORDER: Record<QueueJobPriority, number> = { high: 0, normal: 1, low: 2 };

export function sortQueued(jobs: QueueJob[]): QueueJob[] {
  return jobs
    .filter((job) => job.status === 'queued')
    .map((job, index) => ({ job, index }))
    .sort(
      (a, b) =>
        PRIORITY_ORDER[a.job.priority ?? 'normal'] - PRIORITY_ORDER[b.job.priority ?? 'normal'] ||
        (toMs(a.job.enqueuedAt) ?? 0) - (toMs(b.job.enqueuedAt) ?? 0) ||
        a.index - b.index
    )
    .map(({ job }) => job);
}

export function assignWorkers(
  jobs: QueueJob[],
  workers: QueueWorker[]
): Map<string, QueueJob | undefined> {
  const slots = new Map<string, QueueJob | undefined>(
    workers.map((worker) => [worker.id, undefined])
  );
  const running = jobs.filter((job) => job.status === 'running');
  const loose: QueueJob[] = [];
  for (const job of running) {
    if (job.workerId !== undefined && slots.has(job.workerId) && !slots.get(job.workerId)) {
      slots.set(job.workerId, job);
    } else {
      loose.push(job);
    }
  }
  for (const job of loose) {
    const free = workers.find((worker) => !slots.get(worker.id));
    if (!free) {
      break;
    }
    slots.set(free.id, job);
  }
  return slots;
}

export function countFinished(jobs: QueueJob[], totals: JobQueueTotals | undefined) {
  const done = jobs.filter((job) => job.status === 'done').length;
  const failed = jobs.filter((job) => job.status === 'failed').length;
  return {
    done: totals?.done ?? done,
    failed: totals?.failed ?? failed,
  };
}

export function getThroughput(jobs: QueueJob[], now: number, window: number): number {
  const from = now - window;
  const finished = jobs.filter((job) => {
    const end = toMs(job.endedAt);
    return job.status === 'done' && end !== undefined && end > from && end <= now;
  }).length;
  return window > 0 ? Math.round((finished * 60_000) / window) : 0;
}

export function percentile(values: number[], p: number): number | undefined {
  if (values.length === 0) {
    return undefined;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.min(sorted.length - 1, Math.max(0, rank))];
}

export function getWaitP95(jobs: QueueJob[], now: number, window: number): number | undefined {
  const from = now - window;
  const waits: number[] = [];
  for (const job of jobs) {
    const enqueued = toMs(job.enqueuedAt);
    if (enqueued === undefined) {
      continue;
    }
    if (job.status === 'queued') {
      waits.push(Math.max(0, now - enqueued));
      continue;
    }
    const started = toMs(job.startedAt);
    if (started !== undefined && started > from) {
      waits.push(Math.max(0, started - enqueued));
    }
  }
  return percentile(waits, 95);
}

export function getDepthAt(jobs: QueueJob[], at: number): number {
  let depth = 0;
  for (const job of jobs) {
    const enqueued = toMs(job.enqueuedAt);
    if (enqueued === undefined || enqueued > at) {
      continue;
    }
    const left = toMs(job.startedAt) ?? (job.status === 'queued' ? undefined : toMs(job.endedAt));
    if (left === undefined || left > at) {
      depth += 1;
    }
  }
  return depth;
}

export function getDepthSeries(
  jobs: QueueJob[],
  now: number,
  window: number,
  samples = 121
): QueueDepthPoint[] {
  const start = now - window;
  const step = window / Math.max(1, samples - 1);
  const points: QueueDepthPoint[] = [{ at: start, depth: getDepthAt(jobs, start) }];
  for (let tick = Math.floor(start / step) + 1; tick * step < now; tick += 1) {
    points.push({ at: tick * step, depth: getDepthAt(jobs, tick * step) });
  }
  points.push({ at: now, depth: getDepthAt(jobs, now) });
  return points;
}

export function getActiveRateLimit(
  rateLimits: QueueRateLimit[] | undefined,
  now: number
): QueueRateLimit | undefined {
  return rateLimits?.find((limit) => {
    const from = toMs(limit.from);
    const until = toMs(limit.until);
    return from !== undefined && until !== undefined && from <= now && now < until;
  });
}

export function getJobProgress(job: QueueJob, now: number): number | undefined {
  if (job.progress !== undefined) {
    return Math.min(100, Math.max(0, job.progress));
  }
  const started = toMs(job.startedAt);
  if (job.estimate === undefined || job.estimate <= 0 || started === undefined) {
    return undefined;
  }
  return Math.min(95, Math.max(0, ((now - started) / job.estimate) * 100));
}

export function niceMax(value: number): number {
  if (value <= 4) {
    return 4;
  }
  const step = value <= 20 ? 4 : value <= 100 ? 10 : 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

export function summarizeDepth(points: QueueDepthPoint[]) {
  if (points.length === 0) {
    return { now: 0, peak: 0, average: 0 };
  }
  const depths = points.map((point) => point.depth);
  return {
    now: depths[depths.length - 1],
    peak: Math.max(...depths),
    average: Math.round(depths.reduce((sum, value) => sum + value, 0) / depths.length),
  };
}
