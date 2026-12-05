import React, { memo, useEffect, useId, useRef, useState } from 'react';
import {
  ActionIcon,
  Button,
  CloseButton,
  Divider,
  EmptyState,
  Paper,
  Popover,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import {
  IconArrowBarUp,
  IconCheck,
  IconCpu,
  IconMinus,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconRobot,
  IconSparkles,
  IconStack2,
  IconTool,
  IconUser,
  IconX,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { useNow } from '../tasks/use-now';
import { cx } from '../utils/cx';
import {
  DEFAULT_JOB_QUEUE_LABELS,
  assignWorkers,
  countFinished,
  getActiveRateLimit,
  getDepthSeries,
  getJobProgress,
  getThroughput,
  getWaitP95,
  kindWord,
  niceMax,
  sortQueued,
  summarizeDepth,
  toMs,
  type JobQueueLabels,
  type JobQueueState,
  type JobQueueTotals,
  type QueueDepthPoint,
  type QueueJob,
  type QueueJobKind,
  type QueueRateLimit,
  type QueueWorker,
} from './job-queue';
import classes from './JobQueue.module.css';

export interface JobQueueProps {
  /** Waiting, running and recently finished jobs; finished ones only feed the counters, throughput and the depth chart */
  jobs: QueueJob[];
  /** Worker slots in the order they show; their number is the concurrency */
  workers: QueueWorker[];
  /** Heading; `labels.title`, `Queue`, by default */
  title?: React.ReactNode;
  /** Name of the queue, muted after the heading: `agent-jobs` */
  name?: string;
  /** The clock in ms, on the same scale as the job times; without it the component ticks every second while jobs wait or run */
  now?: number;
  /** How far back throughput, wait p95 and the depth chart look, in ms; `120000` by default */
  window?: number;
  /** Samples of the queue depth for the chart; computed from the enqueue and start times of `jobs` when left out */
  depth?: QueueDepthPoint[];
  /** Depth that means trouble: a dashed line on the chart, and Waiting turns amber above it */
  backpressure?: number;
  /** Stretches when the provider refused calls; while one is active the header counts down and running jobs show as held */
  rateLimits?: QueueRateLimit[];
  /** Counts since the start, when `jobs` only holds the recent ones */
  totals?: JobQueueTotals;
  /** Jobs per minute, when the host measures it; computed from `jobs` in `window` when left out */
  throughput?: number;
  /** 95th percentile of the wait in ms, when the host measures it; computed from `jobs` in `window` when left out */
  waitP95?: number;
  /** The queue is paused: workers take no new jobs */
  paused?: boolean;
  /** Shows the Pause / Resume button; called with the next paused state */
  onPausedChange?: (paused: boolean) => void;
  /** Shows the − N + stepper for the number of workers; called with the next count */
  onConcurrencyChange?: (workers: number) => void;
  /** Lowest worker count of the stepper; `1` by default */
  minConcurrency?: number;
  /** Highest worker count of the stepper; `8` by default */
  maxConcurrency?: number;
  /** Queued jobs shown as rows; the rest are small marks with a count; `3` by default */
  maxVisibleQueued?: number;
  /** Controlled id of the job whose card is open; `null` closes it */
  openJobId?: string | null;
  /** Id of the job whose card is open at mount, when `openJobId` is not given */
  defaultOpenJobId?: string | null;
  /** Called when a job card opens or closes */
  onOpenJobChange?: (id: string | null, job?: QueueJob) => void;
  /** Shows Move to front in the card of a queued job */
  onPromote?: (job: QueueJob) => void;
  /** Shows Cancel in the card of a queued or running job */
  onCancel?: (job: QueueJob) => void;
  /** Shows placeholders while the queue loads */
  loading?: boolean;
  /** Message shown instead of the queue when it could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<JobQueueLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const DEFAULT_WINDOW = 120_000;
const MAX_MARKS = 24;
const PLOT_W = 600;
const PLOT_H = 100;

const KIND_ICON: Record<QueueJobKind, typeof IconSparkles> = {
  llm: IconSparkles,
  tool: IconTool,
  agent: IconRobot,
  human: IconUser,
};

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-job-queue-model-tile-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-job-queue-model-tile-radius, var(--ae-tile-radius))',
  },
});

function KindMark({ kind = 'llm' }: { kind?: QueueJobKind }) {
  const Icon = KIND_ICON[kind];
  return (
    <span className={classes.kind} data-kind={kind} aria-hidden>
      <Icon />
    </span>
  );
}

function initial(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}

function workerName(worker: QueueWorker) {
  return (
    worker.name ??
    (worker.model ? [worker.model.name, worker.model.version].filter(Boolean).join(' ') : worker.id)
  );
}

function smoothPath(points: Array<[number, number]>) {
  const count = points.length;
  const dx = points.slice(1).map(([x], index) => x - points[index][0]);
  const slope = points
    .slice(1)
    .map(([, y], index) => (dx[index] ? (y - points[index][1]) / dx[index] : 0));
  const tangent = points.map((_, index) => {
    if (index === 0) {
      return slope[0] ?? 0;
    }
    if (index === count - 1) {
      return slope[index - 1];
    }
    const before = slope[index - 1];
    const after = slope[index];
    return before * after <= 0
      ? 0
      : (3 * (dx[index - 1] + dx[index])) /
          ((2 * dx[index] + dx[index - 1]) / before + (dx[index] + 2 * dx[index - 1]) / after);
  });
  const at = (value: number) => value.toFixed(1);
  return points.reduce((path, [x, y], index) => {
    if (index === 0) {
      return `M${at(x)} ${at(y)}`;
    }
    const [px, py] = points[index - 1];
    const third = dx[index - 1] / 3;
    return `${path} C${at(px + third)} ${at(py + tangent[index - 1] * third)} ${at(x - third)} ${at(y - tangent[index] * third)} ${at(x)} ${at(y)}`;
  }, '');
}

/** Queue monitor for agent jobs: what waits, which worker runs what, how fast the backlog drains, with Pause, the number of workers and a depth chart */
export const JobQueue = memo(function JobQueue({
  jobs,
  workers,
  title,
  name,
  now: nowProp,
  window = DEFAULT_WINDOW,
  depth,
  backpressure,
  rateLimits,
  totals,
  throughput: throughputProp,
  waitP95: waitP95Prop,
  paused = false,
  onPausedChange,
  onConcurrencyChange,
  minConcurrency = 1,
  maxConcurrency = 8,
  maxVisibleQueued = 3,
  openJobId: openProp,
  defaultOpenJobId = null,
  onOpenJobChange,
  onPromote,
  onCancel,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: JobQueueProps) {
  const labels = { ...DEFAULT_JOB_QUEUE_LABELS, ...labelsProp };
  const titleId = useId();
  const fadeId = `job-queue-fade-${titleId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const busy = jobs.some((job) => job.status === 'queued' || job.status === 'running');
  const ticking =
    nowProp === undefined && !loading && !error && (busy || (rateLimits?.length ?? 0) > 0);
  const clock = useNow(ticking, 1000);
  const now = nowProp ?? clock;
  const [innerOpen, setInnerOpen] = useState<string | null>(defaultOpenJobId);
  const openId = openProp !== undefined ? openProp : innerOpen;
  const [focusId, setFocusId] = useState<string | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  const queued = sortQueued(jobs);
  const slots = assignWorkers(jobs, workers);
  const visibleQueued = queued.slice(0, Math.max(0, maxVisibleQueued));
  const hiddenQueued = queued.slice(visibleQueued.length);
  const running = workers
    .map((worker) => slots.get(worker.id))
    .filter((job): job is QueueJob => !!job);
  const order = [...visibleQueued, ...running];
  const rovingId = order.some((job) => job.id === focusId) ? focusId : (order[0]?.id ?? null);
  const finished = countFinished(jobs, totals);
  const throughput = throughputProp ?? getThroughput(jobs, now, window);
  const waitP95 = waitP95Prop ?? getWaitP95(jobs, now, window);
  const limit = getActiveRateLimit(rateLimits, now);
  const state: JobQueueState = paused ? 'paused' : limit ? 'limited' : busy ? 'live' : 'idle';
  const held = state === 'paused' || state === 'limited';
  const over = backpressure !== undefined && queued.length > backpressure;
  const ready = !loading && !error;

  const announce =
    state === 'paused'
      ? labels.announcePaused
      : state === 'limited'
        ? labels.announceLimited
        : over
          ? labels.announceBackpressure(queued.length)
          : state === 'idle'
            ? labels.announceIdle
            : labels.announceLive;

  useEffect(() => {
    if (
      openId !== null &&
      !jobs.some(
        (job) => job.id === openId && (job.status === 'queued' || job.status === 'running')
      )
    ) {
      if (openProp === undefined) {
        setInnerOpen(null);
      }
    }
  }, [jobs, openId, openProp]);

  const setOpen = (id: string | null) => {
    if (id === openId) {
      return;
    }
    if (openProp === undefined) {
      setInnerOpen(id);
    }
    onOpenJobChange?.(id, id === null ? undefined : jobs.find((job) => job.id === id));
  };

  const focusJob = (id: string | undefined) => {
    if (!id) {
      return;
    }
    setFocusId(id);
    buttons.current.get(id)?.focus();
  };

  const onJobKey = (event: React.KeyboardEvent, id: string) => {
    const index = order.findIndex((job) => job.id === id);
    const step =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? -1
          : 0;
    if (step !== 0) {
      event.preventDefault();
      focusJob(order[Math.min(order.length - 1, Math.max(0, index + step))]?.id);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusJob(order[0]?.id);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusJob(order[order.length - 1]?.id);
    }
  };

  const jobTime = (job: QueueJob) => {
    const enqueued = toMs(job.enqueuedAt) ?? now;
    const started = toMs(job.startedAt);
    return job.status === 'running' && started !== undefined
      ? labels.duration(now - started)
      : labels.duration(now - enqueued);
  };

  const renderCard = (job: QueueJob, worker: QueueWorker | undefined) => {
    const enqueued = toMs(job.enqueuedAt) ?? now;
    const started = toMs(job.startedAt);
    const waited = (started ?? now) - enqueued;
    const meta = [kindWord(labels, job.kind), job.detail].filter(Boolean).join(' · ');
    const rows: Array<[string, string]> = [
      [labels.waited, labels.duration(waited)],
      ...(started !== undefined
        ? ([[labels.ran, labels.duration(now - started)]] as Array<[string, string]>)
        : []),
      ...(worker ? ([[labels.worker, workerName(worker)]] as Array<[string, string]>) : []),
      [labels.priority, labels[job.priority ?? 'normal']],
      ...(job.attempt !== undefined || job.maxAttempts !== undefined
        ? ([[labels.attempt, labels.attemptOf(job.attempt ?? 1, job.maxAttempts)]] as Array<
            [string, string]
          >)
        : []),
    ];
    const canPromote = onPromote && job.status === 'queued' && queued[0]?.id !== job.id;
    return (
      <div className={classes.card}>
        <div className={classes.cardHead}>
          <KindMark kind={job.kind} />
          <div className={classes.cardTitle}>
            <span className={classes.cardName} title={job.name} dir="auto">
              {job.name}
            </span>
            {meta && <span className={classes.cardMeta}>{meta}</span>}
          </div>
          <StatusBadge
            size="xs"
            status={job.status === 'running' ? (held ? 'idle' : 'running') : 'pending'}
            label={
              job.status === 'running' ? (held ? labels.held : labels.running) : labels.waiting
            }
            withIcon={false}
            className={classes.cardStatus}
          />
          <CloseButton size="sm" aria-label={labels.close} onClick={() => setOpen(null)} />
        </div>
        <dl className={classes.facts}>
          {rows.map(([term, value]) => (
            <div key={term} className={classes.fact}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {job.error && <p className={classes.cardError}>{job.error}</p>}
        {(canPromote || onCancel) && (
          <div className={classes.cardActions}>
            {canPromote && (
              <Button
                size="xs"
                variant="default"
                leftSection={<IconArrowBarUp size={14} aria-hidden />}
                onClick={() => {
                  onPromote?.(job);
                  setOpen(null);
                }}
              >
                {labels.promote}
              </Button>
            )}
            {onCancel && (
              <Button
                size="xs"
                variant="default"
                c="var(--ae-danger)"
                leftSection={<IconX size={12} aria-hidden />}
                onClick={() => {
                  onCancel(job);
                  setOpen(null);
                }}
              >
                {labels.cancel}
              </Button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderJob = (job: QueueJob, place: number | undefined, worker?: QueueWorker) => {
    const isRunning = job.status === 'running';
    const progress = isRunning ? getJobProgress(job, now) : undefined;
    const time = jobTime(job);
    const kind = kindWord(labels, job.kind);
    const retry = (job.attempt ?? 1) > 1;
    return (
      <Popover
        key={job.id}
        opened={openId === job.id}
        onChange={(opened) => {
          if (!opened && openId === job.id) {
            setOpen(null);
          }
        }}
        trapFocus
        returnFocus
        position="bottom-start"
        offset={6}
        width={280}
      >
        <Popover.Target>
          <UnstyledButton
            ref={(node: HTMLButtonElement | null) => {
              if (node) {
                buttons.current.set(job.id, node);
              } else {
                buttons.current.delete(job.id);
              }
            }}
            className={classes.job}
            data-kind={job.kind ?? 'llm'}
            data-status={job.status}
            data-held={isRunning && held ? state : undefined}
            data-priority={job.priority === 'high' ? 'high' : undefined}
            tabIndex={rovingId === job.id ? 0 : -1}
            aria-label={labels.jobLabel(job, kind, place, time)}
            onFocus={() => setFocusId(job.id)}
            onKeyDown={(event: React.KeyboardEvent) => onJobKey(event, job.id)}
            onClick={() => setOpen(openId === job.id ? null : job.id)}
            style={
              isRunning && progress !== undefined
                ? ({ '--job-queue-progress': `${progress}%` } as React.CSSProperties)
                : undefined
            }
          >
            {isRunning && (
              <span
                className={classes.fill}
                data-unknown={progress === undefined || undefined}
                aria-hidden
              />
            )}
            <KindMark kind={job.kind} />
            <span className={classes.jobName} title={job.name} dir="auto">
              {job.name}
            </span>
            {retry && !isRunning && (
              <span className={classes.retry} aria-hidden>
                {labels.retry}
              </span>
            )}
            <span className={classes.jobMeta} aria-hidden>
              {isRunning && held ? labels.held : time}
            </span>
          </UnstyledButton>
        </Popover.Target>
        <Popover.Dropdown p="md" aria-label={job.name}>
          {renderCard(job, worker)}
        </Popover.Dropdown>
      </Popover>
    );
  };

  const renderStat = (label: string, value: React.ReactNode, unit?: string, tone?: 'warning') => (
    <div className={classes.stat} data-tone={tone}>
      <Divider orientation="vertical" className={classes.statRule} />
      <span className={classes.statLabel}>{label}</span>
      <span className={classes.statValue}>
        {value}
        {unit && <span className={classes.unit}>{unit}</span>}
      </span>
    </div>
  );

  const renderChart = () => {
    const points = depth ?? getDepthSeries(jobs, now, window);
    const summary = summarizeDepth(points);
    const max = niceMax(Math.max(summary.peak, backpressure ?? 0, 1));
    const start = now - window;
    const x = (at: number) => ((at - start) / window) * PLOT_W;
    const y = (value: number) => PLOT_H - (value / max) * PLOT_H;
    const coords = points
      .map((point) => [toMs(point.at), point.depth] as const)
      .filter(
        (point): point is readonly [number, number] =>
          point[0] !== undefined && point[0] >= start && point[0] <= now
      )
      .map(([at, value]) => [x(at), y(value)] as [number, number]);
    const line = coords.length > 1 ? smoothPath(coords) : '';
    const area = line
      ? `${line} L${coords[coords.length - 1][0].toFixed(1)} ${PLOT_H} L${coords[0][0].toFixed(1)} ${PLOT_H} Z`
      : '';
    const bands = (rateLimits ?? [])
      .map((band) => [toMs(band.from), toMs(band.until)] as const)
      .filter(
        (band): band is readonly [number, number] => band[0] !== undefined && band[1] !== undefined
      )
      .map(
        ([from, until]) =>
          [Math.max(0, x(from)), Math.min(PLOT_W, x(Math.min(until, now)))] as const
      )
      .filter(([from, until]) => until > from);
    const last = coords[coords.length - 1];
    const ticks = [max, max / 2, 0];
    return (
      <div className={classes.chart}>
        <span className={classes.chartTitle}>{labels.depth}</span>
        <div className={classes.plotArea}>
          <div className={classes.yAxis} aria-hidden>
            {ticks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
          <div
            className={classes.plot}
            role="img"
            aria-label={labels.chartSummary(summary.now, summary.peak, summary.average)}
          >
            {ticks.map((tick) => (
              <span
                key={tick}
                className={classes.grid}
                style={{ top: `${(1 - tick / max) * 100}%` }}
                aria-hidden
              />
            ))}
            <svg
              viewBox={`0 0 ${PLOT_W} ${PLOT_H}`}
              preserveAspectRatio="none"
              className={classes.svg}
              aria-hidden
            >
              {bands.map(([from, until]) => (
                <rect
                  key={`${from}-${until}`}
                  className={classes.band}
                  x={from}
                  y={0}
                  width={until - from}
                  height={PLOT_H}
                />
              ))}
              <defs>
                <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className={classes.areaTop} />
                  <stop offset="1" className={classes.areaBottom} />
                </linearGradient>
              </defs>
              {area && <path className={classes.area} d={area} fill={`url(#${fadeId})`} />}
              {line && <path className={classes.line} d={line} vectorEffect="non-scaling-stroke" />}
              {backpressure !== undefined && backpressure <= max && (
                <line
                  className={classes.bp}
                  x1={0}
                  x2={PLOT_W}
                  y1={y(backpressure)}
                  y2={y(backpressure)}
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>
            {last && (
              <span
                className={classes.dot}
                style={{
                  left: `${(last[0] / PLOT_W) * 100}%`,
                  top: `${(last[1] / PLOT_H) * 100}%`,
                }}
                aria-hidden
              />
            )}
          </div>
        </div>
        <div className={classes.axis} aria-hidden>
          <span>{labels.ago(window)}</span>
          <span>{labels.now}</span>
        </div>
      </div>
    );
  };

  const renderLoading = () => (
    <div className={classes.skeleton} aria-busy aria-label={labels.loading} role="status">
      <div className={classes.skeletonStats}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className={classes.skeletonStat} />
        ))}
      </div>
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className={classes.skeletonSlot} />
      ))}
    </div>
  );

  const renderBody = () => {
    if (loading) {
      return renderLoading();
    }
    if (error) {
      return (
        <div className={classes.notice}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (workers.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconCpu />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    const busyWorkers = running.length;
    return (
      <>
        <div className={classes.stats}>
          {renderStat(labels.waiting, queued.length, undefined, over ? 'warning' : undefined)}
          {renderStat(labels.running, busyWorkers, `/${workers.length}`)}
          {renderStat(labels.throughput, throughput, labels.perMinute)}
          {renderStat(labels.waitP95, waitP95 === undefined ? '–' : labels.duration(waitP95))}
        </div>
        <Divider />
        <div className={classes.flow}>
          <div className={classes.queue}>
            <span className={classes.colHead}>
              <span className={classes.eyebrow}>{labels.queue}</span>
              <span className={classes.colCount}>{queued.length}</span>
            </span>
            {queued.length === 0 ? (
              <p className={classes.nothing}>{labels.nothingWaiting}</p>
            ) : (
              <ol className={classes.queued}>
                {visibleQueued.map((job, index) => (
                  <li key={job.id} className={classes.queuedItem}>
                    {renderJob(job, index + 1)}
                  </li>
                ))}
                {hiddenQueued.length > 0 && (
                  <li className={classes.overflow} aria-label={labels.more(hiddenQueued.length)}>
                    {hiddenQueued.slice(0, MAX_MARKS).map((job) => (
                      <span
                        key={job.id}
                        className={classes.mark}
                        data-kind={job.kind ?? 'llm'}
                        aria-hidden
                      />
                    ))}
                    {hiddenQueued.length > MAX_MARKS && (
                      <span className={classes.moreCount} aria-hidden>
                        {labels.more(hiddenQueued.length - MAX_MARKS)}
                      </span>
                    )}
                  </li>
                )}
              </ol>
            )}
          </div>
          <div className={classes.workers}>
            <span className={classes.colHead}>
              <span className={classes.eyebrow}>{labels.workers}</span>
              <span className={classes.colCount}>
                {busyWorkers}/{workers.length}
              </span>
            </span>
            <ul className={classes.slots}>
              {workers.map((worker) => {
                const job = slots.get(worker.id);
                const label = workerName(worker);
                return (
                  <li key={worker.id} className={classes.slot} data-busy={job ? true : undefined}>
                    <span className={classes.who}>
                      <ThemeIcon
                        variant="tile"
                        className={classes.tile}
                        vars={TILE_VARS}
                        aria-hidden
                      >
                        {worker.model?.icon ? (
                          <span className={classes.glyph}>{worker.model.icon}</span>
                        ) : (
                          <span className={classes.letter}>{initial(label)}</span>
                        )}
                      </ThemeIcon>
                      <span className={classes.whoName} title={label} dir="auto">
                        {label}
                      </span>
                    </span>
                    <span className={classes.rail}>
                      {job ? (
                        renderJob(job, undefined, worker)
                      ) : (
                        <span className={classes.idle}>{labels.idle}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className={classes.bins}>
            <div className={classes.bin} data-tone="success">
              <span className={classes.binHead}>
                <span className={classes.binIcon} aria-hidden>
                  <IconCheck />
                </span>
                <span className={classes.eyebrow}>{labels.done}</span>
              </span>
              <span key={finished.done} className={classes.binCount}>
                {finished.done}
              </span>
            </div>
            <div
              className={classes.bin}
              data-tone="danger"
              data-active={finished.failed > 0 || undefined}
            >
              <span className={classes.binHead}>
                <span className={classes.binIcon} aria-hidden>
                  <IconX />
                </span>
                <span className={classes.eyebrow}>{labels.failed}</span>
              </span>
              <span key={finished.failed} className={classes.binCount}>
                {finished.failed}
              </span>
            </div>
          </div>
        </div>
        <Divider />
        {renderChart()}
      </>
    );
  };

  const statusWord =
    state === 'paused'
      ? labels.paused
      : state === 'limited' && limit
        ? `${labels.limited} · ${labels.limitedFor((toMs(limit.until) ?? now) - now)}`
        : state === 'idle'
          ? labels.idle
          : labels.live;

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
      data-state={ready ? state : undefined}
    >
      <header className={classes.header}>
        <IconStack2 size={16} className={classes.headIcon} aria-hidden />
        <span className={classes.titleGroup}>
          <span id={titleId} className={classes.title}>
            {title ?? labels.title}
          </span>
          {name && (
            <span className={classes.name} title={name}>
              {name}
            </span>
          )}
          {ready && (
            <StatusBadge
              size="xs"
              status={state === 'limited' ? 'warning' : state === 'live' ? 'running' : 'idle'}
              label={statusWord}
              withIcon={state === 'live' || state === 'limited'}
              staticSign
              title={state === 'limited' ? limit?.label : undefined}
              className={classes.state}
              aria-hidden
            />
          )}
          {ready && (
            <VisuallyHidden component="span" role="status">
              {announce}
            </VisuallyHidden>
          )}
        </span>
        {ready && (onPausedChange || onConcurrencyChange) && (
          <span className={classes.tools}>
            {onPausedChange && (
              <Button
                size="xs"
                variant="default"
                className={classes.pause}
                data-paused={paused || undefined}
                aria-label={paused ? labels.resumeLabel : labels.pauseLabel}
                leftSection={
                  paused ? (
                    <IconPlayerPlay size={14} aria-hidden />
                  ) : (
                    <IconPlayerPause size={14} aria-hidden />
                  )
                }
                onClick={() => onPausedChange(!paused)}
              >
                {paused ? labels.resume : labels.pause}
              </Button>
            )}
            {onConcurrencyChange && (
              <span className={classes.stepper} role="group" aria-label={labels.workers}>
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.step}
                  aria-label={labels.fewerWorkers}
                  disabled={workers.length <= minConcurrency}
                  onClick={() => onConcurrencyChange(Math.max(minConcurrency, workers.length - 1))}
                >
                  <IconMinus size={14} aria-hidden />
                </ActionIcon>
                <output
                  className={classes.stepValue}
                  aria-live="polite"
                  aria-label={labels.workerCount(workers.length)}
                >
                  {workers.length}
                </output>
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  className={classes.step}
                  aria-label={labels.moreWorkers}
                  disabled={workers.length >= maxConcurrency}
                  onClick={() => onConcurrencyChange(Math.min(maxConcurrency, workers.length + 1))}
                >
                  <IconPlus size={14} aria-hidden />
                </ActionIcon>
              </span>
            )}
          </span>
        )}
      </header>
      <Divider />
      <div className={classes.body}>{renderBody()}</div>
    </Paper>
  );
});

JobQueue.displayName = 'JobQueue';
