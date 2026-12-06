import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Badge, Button, EmptyState, Paper, Skeleton, Tooltip, rem } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  IconAlertTriangle,
  IconCheck,
  IconCircleCheck,
  IconHistory,
  IconUser,
  type Icon,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../utils/cx';
import { formatDuration } from '../utils/format-elapsed';
import {
  DEFAULT_RUN_RECAP_LABELS,
  RUN_RECAP_KINDS,
  countLane,
  findNearestPoint,
  getRecapStatus,
  groupRunRecapLanes,
  layoutRunRecapChart,
  summarizeRunRecap,
  toRecapTime,
  type RunRecapEvent,
  type RunRecapKind,
  type RunRecapLabels,
  type RunRecapStatus,
} from './run-recap';
import classes from './RunRecap.module.css';

export interface RunRecapProps {
  /** Everything that happened while the person was away, in any order; `[]` by default */
  events?: RunRecapEvent[];
  /** When the person left or went idle; the chart starts here */
  since: number | Date | string;
  /** Now; the chart ends here. The time of the first render by default */
  until?: number | Date | string;
  /** Main action of a card: Approve, Merge, Retry. Return a promise to keep the button waiting; a rejection puts the card back with a line */
  onAction?: (event: RunRecapEvent) => void | Promise<unknown>;
  /** Opens the details of a `needs` card; adds Review next to its main action */
  onReview?: (event: RunRecapEvent) => void;
  /** Takes back an action or something an agent finished; adds Undo to resolved cards */
  onUndo?: (event: RunRecapEvent) => void | Promise<unknown>;
  /** Does an undone finished event again; adds Redo to undone cards */
  onRedo?: (event: RunRecapEvent) => void | Promise<unknown>;
  /** Opens the full list of a lane; turns `+2 more` under a lane longer than `limit` into a button */
  onShowAll?: (kind: RunRecapKind) => void;
  /** Most cards a lane shows, `3` by default */
  limit?: number;
  /** Replays the night on mount: the line draws, dots pop onto their peaks and cards rise, `true` by default */
  animateAppearance?: boolean;
  /** Locale of times and numbers, the browser locale by default */
  locale?: string;
  /** The recap is being loaded: placeholders instead of the chart and the lanes */
  loading?: boolean;
  /** The recap could not be loaded: the message replaces the chart and the lanes */
  error?: string;
  /** Adds Retry to the load error */
  onRetry?: () => void;
  /** Level of the recap heading, `3` by default; lane headings are one level below */
  headingOrder?: 2 | 3 | 4 | 5;
  /** Overrides of the default English labels */
  labels?: Partial<RunRecapLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Busy = 'action' | 'undo' | 'redo';
type FocusPart = 'action' | 'undo' | 'redo' | 'tag';

const EMPTY_EVENTS: RunRecapEvent[] = [];
const REPLAY_MS = 420;
const REPLAY_END_MS = 900;
const SNAP_PX = 24;

const KIND_ICONS: Record<RunRecapKind, Icon> = {
  needs: IconUser,
  failed: IconAlertTriangle,
  done: IconCircleCheck,
};

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === 'object' && value !== null && 'then' in value;
}

function without<T>(map: Record<string, T>, id: string): Record<string, T> {
  const { [id]: _, ...rest } = map;
  return rest;
}

function useFormatters(locale: string | undefined) {
  return useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' });
    const full = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' });
    const number = new Intl.NumberFormat(locale);
    return {
      time: (value: number) => short.format(value),
      date: (value: number) => full.format(value),
      number: (value: number) => number.format(value),
    };
  }, [locale]);
}

function KindIcon({ kind, className }: { kind: RunRecapKind; className?: string }) {
  const Glyph = KIND_ICONS[kind];
  return <Glyph className={className} aria-hidden />;
}

function Num({ value, component: Tag = 'b' }: { value: string; component?: 'b' | 'span' }) {
  const [initial] = useState(value);
  const [moved, setMoved] = useState(false);
  if (!moved && value !== initial) {
    setMoved(true);
  }
  return (
    <Tag key={value} className={classes.number} data-changed={moved || undefined}>
      {value}
    </Tag>
  );
}

interface CardProps {
  event: RunRecapEvent;
  status: RunRecapStatus;
  busy: Busy | undefined;
  rejected: boolean;
  acted: boolean;
  hot: boolean;
  delay: string | undefined;
  labels: RunRecapLabels;
  format: ReturnType<typeof useFormatters>;
  onAction?: () => void;
  onReview?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onHot: (on: boolean) => void;
  cardRef: (node: HTMLLIElement | null) => void;
}

function RecapCard({
  event,
  status,
  busy,
  rejected,
  acted,
  hot,
  delay,
  labels,
  format,
  onAction,
  onReview,
  onUndo,
  onRedo,
  onHot,
  cardRef,
}: CardProps) {
  const errorId = useId();
  const time = toRecapTime(event.at) ?? 0;
  const failure = event.kind === 'failed';
  const action = event.action ?? (failure ? labels.retry : labels.approve);
  const doneLabel = event.doneLabel ?? (failure ? labels.fixed : labels.done);
  const resolved = status === 'resolved';
  const undone = status === 'undone';
  const open = status === 'open';
  const showsAction = open && event.kind !== 'done' && Boolean(onAction);
  const waiting = Boolean(busy);

  let line: React.ReactNode = null;
  if (busy) {
    line = (
      <span className={classes.line}>
        {failure && busy === 'action' ? labels.retrying : labels.working}
      </span>
    );
  } else if (rejected) {
    line = (
      <span id={errorId} className={classes.line} data-tone="danger">
        {labels.actionFailed}
      </span>
    );
  } else if (resolved || undone) {
    line = (
      <div className={classes.tag} tabIndex={-1} data-tag data-acted={acted || undefined}>
        <StatusBadge
          status={undone ? 'idle' : 'success'}
          label={undone ? labels.undone : doneLabel}
          size="xs"
          withIcon={false}
        />
      </div>
    );
  }

  const describedBy = rejected ? errorId : undefined;

  return (
    <Paper
      ref={cardRef}
      component="li"
      variant="card"
      className={classes.card}
      data-kind={event.kind}
      data-status={status}
      data-hot={hot || undefined}
      style={delay ? ({ '--_delay': delay } as React.CSSProperties) : undefined}
      onPointerEnter={(enter: React.PointerEvent) => enter.pointerType !== 'touch' && onHot(true)}
      onPointerLeave={() => onHot(false)}
      onFocus={() => onHot(true)}
      onBlur={(blur: React.FocusEvent<HTMLLIElement>) => {
        if (!blur.currentTarget.contains(blur.relatedTarget as Node | null)) {
          onHot(false);
        }
      }}
    >
      <div className={classes.top}>
        <span className={classes.mark} aria-hidden>
          <span className={classes.tile}>
            {resolved && event.kind !== 'done' ? (
              <IconCheck className={classes.tileGlyph} data-tone="success" />
            ) : (
              (event.icon ?? <KindIcon kind={event.kind} className={classes.tileGlyph} />)
            )}
          </span>
        </span>
        <span className={classes.title} title={event.title} dir="auto">
          {event.title}
        </span>
      </div>
      <div className={classes.meta}>
        <span className={classes.detail} title={event.detail} dir="auto">
          {event.detail}
        </span>
        {event.count !== undefined && event.count > 1 && (
          <Badge size="xs" className={classes.amount}>
            {format.number(event.count)}
          </Badge>
        )}
        <time
          className={classes.time}
          dateTime={new Date(time).toISOString()}
          title={format.date(time)}
        >
          {format.time(time)}
        </time>
      </div>
      <div className={classes.foot}>
        <div className={classes.state}>{line}</div>
        {open && event.kind === 'needs' && onReview && (
          <Button
            size="xs"
            variant="subtle"
            color="gray"
            className={classes.button}
            data-part="review"
            disabled={waiting}
            aria-label={labels.actionName(labels.review, event.title)}
            onClick={onReview}
          >
            {labels.review}
          </Button>
        )}
        {showsAction && (
          <Button
            size="xs"
            variant="default"
            className={classes.button}
            data-part="action"
            loading={busy === 'action'}
            loaderProps={{ color: 'currentColor' }}
            title={action}
            aria-label={labels.actionName(action, event.title)}
            aria-describedby={describedBy}
            onClick={onAction}
          >
            <span className={classes.actionText}>{action}</span>
          </Button>
        )}
        {resolved && onUndo && (
          <Button
            size="xs"
            variant="subtle"
            color="gray"
            className={classes.button}
            data-part="undo"
            loading={busy === 'undo'}
            aria-label={labels.actionName(labels.undo, event.title)}
            aria-describedby={describedBy}
            onClick={onUndo}
          >
            {labels.undo}
          </Button>
        )}
        {undone && onRedo && (
          <Button
            size="xs"
            variant="subtle"
            color="gray"
            className={classes.button}
            data-part="redo"
            loading={busy === 'redo'}
            aria-label={labels.actionName(labels.redo, event.title)}
            aria-describedby={describedBy}
            onClick={onRedo}
          >
            {labels.redo}
          </Button>
        )}
      </div>
    </Paper>
  );
}

function LoadingBoard({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label}>
      <Skeleton className={classes.chartSkeleton} aria-hidden />
      <div className={classes.board} aria-hidden>
        {RUN_RECAP_KINDS.map((kind) => (
          <div key={kind} className={classes.lane}>
            <div className={classes.laneHead}>
              <Skeleton height={rem(10)} width="45%" />
            </div>
            <ul className={classes.cards}>
              {[0, 1].map((index) => (
                <Paper key={index} component="li" variant="card" className={classes.card}>
                  <Skeleton height={rem(10)} width="75%" mt={rem(5)} />
                  <Skeleton height={rem(8)} width="55%" mt={rem(10)} />
                  <Skeleton className={classes.buttonSkeleton} />
                </Paper>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** What agents did while the person was away: counts, a chart of the night and lanes of cards acted on in place */
export const RunRecap = memo(function RunRecap({
  events: eventsProp,
  since,
  until,
  onAction,
  onReview,
  onUndo,
  onRedo,
  onShowAll,
  limit = 3,
  animateAppearance = true,
  locale,
  loading = false,
  error,
  onRetry,
  headingOrder = 3,
  labels: labelsProp,
  className,
  style,
}: RunRecapProps) {
  const events = eventsProp ?? EMPTY_EVENTS;
  const labels = { ...DEFAULT_RUN_RECAP_LABELS, ...labelsProp };
  const Heading = `h${headingOrder}` as const;
  const LaneHeading = `h${headingOrder + 1}` as 'h3' | 'h4' | 'h5' | 'h6';
  const format = useFormatters(locale);
  const headId = useId();
  const gradientId = `run-recap-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [renderedAt] = useState(() => Date.now());
  const [own, setOwn] = useState<Record<string, RunRecapStatus>>({});
  const [busy, setBusy] = useState<Record<string, Busy>>({});
  const [rejected, setRejected] = useState<Record<string, true>>({});
  const [acted, setActed] = useState<Record<string, true>>({});
  const [announcement, setAnnouncement] = useState('');
  const [hot, setHot] = useState<string | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [replaying, setReplaying] = useState(animateAppearance);
  const canHover = useMediaQuery('(hover: hover)') ?? false;
  const rootRef = useRef<HTMLElement>(null);
  const cards = useRef(new Map<string, HTMLLIElement>());
  const focus = useRef<{ id: string; parts: FocusPart[] } | null>(null);
  const pending = useRef(new Map<string, { status: RunRecapStatus; message: string }>());
  const latest = useRef(events);
  latest.current = events;

  const sinceTime = toRecapTime(since) ?? renderedAt;
  const untilTime = Math.max(toRecapTime(until) ?? renderedAt, sinceTime);
  const lanes = useMemo(() => groupRunRecapLanes(events), [events]);
  const timedEvents = useMemo(() => RUN_RECAP_KINDS.flatMap((kind) => lanes[kind]), [lanes]);
  const chart = useMemo(
    () => layoutRunRecapChart(timedEvents, sinceTime, untilTime),
    [timedEvents, sinceTime, untilTime]
  );
  const pointById = useMemo(
    () => new Map(chart.points.map((point) => [point.id, point])),
    [chart.points]
  );
  const summary = summarizeRunRecap(timedEvents, own);

  useEffect(() => {
    if (!replaying) {
      return undefined;
    }
    const timer = window.setTimeout(() => setReplaying(false), REPLAY_END_MS);
    return () => window.clearTimeout(timer);
  }, [replaying]);

  const confirm = () => {
    for (const [id, wait] of pending.current) {
      const current = latest.current.find((event) => event.id === id);
      if (!current || current.status === wait.status) {
        pending.current.delete(id);
      }
      if (current?.status === wait.status) {
        setActed((map) => ({ ...map, [id]: true }));
        setAnnouncement(wait.message);
      }
    }
  };

  useEffect(confirm, [events]);

  useEffect(() => {
    const target = focus.current;
    if (!target) {
      return;
    }
    const card = cards.current.get(target.id);
    for (const part of target.parts) {
      const selector = part === 'tag' ? '[data-tag]' : `[data-part="${part}"]`;
      const node = card?.querySelector<HTMLElement>(selector);
      if (node) {
        focus.current = null;
        node.focus();
        return;
      }
    }
  });

  const hasFocus = () => {
    const root = rootRef.current;
    return Boolean(root && root.contains(root.ownerDocument.activeElement));
  };

  const run = (event: RunRecapEvent, what: Busy) => () => {
    const handler = what === 'action' ? onAction : what === 'undo' ? onUndo : onRedo;
    let next: RunRecapStatus = 'resolved';
    if (what === 'undo') {
      next = event.kind === 'done' ? 'undone' : 'open';
    }
    const failure = event.kind === 'failed';
    const doneLabel = event.doneLabel ?? (failure ? labels.fixed : labels.done);
    const result = next === 'resolved' ? doneLabel : labels.undone;
    let parts: FocusPart[] = ['undo', 'tag'];
    if (next === 'open') {
      parts = ['action', 'tag'];
    } else if (next === 'undone') {
      parts = ['redo', 'tag'];
    }

    const hadFocus = hasFocus();
    const keepFocus = (target: FocusPart[]) => {
      const active = rootRef.current?.ownerDocument.activeElement;
      const dropped = !active || active === active.ownerDocument.body;
      if (hasFocus() || (hadFocus && dropped)) {
        focus.current = { id: event.id, parts: target };
      }
    };

    const settle = () => {
      setBusy((map) => without(map, event.id));
      keepFocus(parts);
      const message = labels.announce(result, event.title);
      if (event.status !== undefined) {
        pending.current.set(event.id, { status: next, message });
        confirm();
        return;
      }
      setOwn((map) => ({ ...map, [event.id]: next }));
      setActed((map) => ({ ...map, [event.id]: true }));
      setAnnouncement(message);
    };

    setRejected((map) => without(map, event.id));
    const outcome = handler?.(event);
    if (isThenable(outcome)) {
      setBusy((map) => ({ ...map, [event.id]: what }));
      Promise.resolve(outcome).then(settle, () => {
        setBusy((map) => without(map, event.id));
        keepFocus([what, 'tag']);
        setRejected((map) => ({ ...map, [event.id]: true }));
        setAnnouncement(labels.announce(labels.actionFailed, event.title));
      });
      return;
    }
    settle();
  };

  const pointAt = (pointer: React.PointerEvent<HTMLDivElement>) => {
    const box = pointer.currentTarget.getBoundingClientRect();
    if (box.width <= 0) {
      return;
    }
    const x = Math.min(1, Math.max(0, (pointer.clientX - box.left) / box.width));
    const nearest = findNearestPoint(chart.points, x, SNAP_PX / box.width);
    setCursor(nearest ? nearest.x : x);
    setHot(nearest ? nearest.id : null);
  };

  const failed = Boolean(error) && !loading;
  const empty = !loading && !failed && timedEvents.length === 0;
  const eventById = new Map(timedEvents.map((event) => [event.id, event]));
  const delayOf = (id: string) => {
    const point = pointById.get(id);
    return replaying && point ? `${Math.round(point.x * REPLAY_MS)}ms` : undefined;
  };

  const counts: { kind: RunRecapKind; value: number; word: string }[] = [
    { kind: 'done', value: summary.done, word: labels.countDone(summary.done) },
    { kind: 'needs', value: summary.needs, word: labels.countNeeds(summary.needs) },
    { kind: 'failed', value: summary.failed, word: labels.countFailed(summary.failed) },
  ];

  let body: React.ReactNode;
  if (loading) {
    body = <LoadingBoard label={labels.loading} />;
  } else if (failed) {
    body = (
      <div className={classes.error} role="alert">
        <ErrorMessage
          layout="row"
          fullWidth
          message={error ?? ''}
          onRetry={onRetry}
          labels={{ retry: labels.loadRetry }}
        />
      </div>
    );
  } else if (empty) {
    body = (
      <EmptyState
        className={classes.empty}
        icon={<IconHistory />}
        title={labels.empty}
        description={labels.emptyDescription}
      />
    );
  } else {
    body = (
      <>
        <div
          className={classes.chart}
          aria-hidden
          onPointerMove={pointAt}
          onPointerLeave={() => {
            setCursor(null);
            setHot(null);
          }}
        >
          <svg className={classes.svg} viewBox="0 0 1000 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className={classes.areaTop} />
                <stop offset="1" className={classes.areaBottom} />
              </linearGradient>
            </defs>
            <g className={classes.grid}>
              {[25, 50, 75].map((y) => (
                <line key={y} x1="0" x2="1000" y1={y} y2={y} vectorEffect="non-scaling-stroke" />
              ))}
              {chart.ticks.map((tick) => (
                <line
                  key={tick}
                  x1={tick * 1000}
                  x2={tick * 1000}
                  y1="0"
                  y2="100"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
            <path className={classes.area} d={chart.area} fill={`url(#${gradientId})`} />
            <path
              className={classes.curve}
              d={chart.line}
              pathLength={1}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className={classes.frame} />
          {cursor !== null && (
            <span className={classes.cursor} style={{ left: `${cursor * 100}%` }} />
          )}
          {chart.points.map((point) => {
            const event = eventById.get(point.id);
            if (!event) {
              return null;
            }
            const time = toRecapTime(event.at) ?? 0;
            const delay = delayOf(point.id);
            return (
              <Tooltip
                key={point.id}
                label={`${format.time(time)} · ${event.title}`}
                opened={canHover && hot === point.id}
                position="top"
                offset={8}
              >
                <span
                  className={classes.dot}
                  data-kind={event.kind}
                  data-status={getRecapStatus(event, own)}
                  data-hot={hot === point.id || undefined}
                  style={
                    {
                      left: `${point.x * 100}%`,
                      top: `${point.y * 100}%`,
                      ...(delay ? { '--_delay': delay } : {}),
                    } as React.CSSProperties
                  }
                />
              </Tooltip>
            );
          })}
        </div>
        <div className={classes.ends} aria-hidden>
          <span>{format.time(sinceTime)}</span>
          <span>{format.time(untilTime)}</span>
        </div>
        <div className={classes.board}>
          {RUN_RECAP_KINDS.map((kind) => {
            const list = lanes[kind];
            const shown = list.slice(0, Math.max(1, limit));
            const rest = list.length - shown.length;
            const laneHeadId = `${headId}-${kind}`;
            const name = {
              needs: labels.laneNeeds,
              failed: labels.laneFailed,
              done: labels.laneDone,
            }[kind];
            const emptyLine = {
              needs: labels.emptyNeeds,
              failed: labels.emptyFailed,
              done: labels.emptyDone,
            }[kind];
            return (
              <section
                key={kind}
                className={classes.lane}
                data-kind={kind}
                aria-labelledby={laneHeadId}
              >
                <LaneHeading id={laneHeadId} className={classes.laneHead}>
                  <span className={classes.laneName}>
                    <KindIcon kind={kind} className={classes.kindIcon} />
                    {name}
                  </span>
                  <Badge size="xs" className={classes.laneCount}>
                    <Num component="span" value={format.number(countLane(kind, list, own))} />
                  </Badge>
                </LaneHeading>
                {list.length === 0 ? (
                  <p className={classes.laneEmpty}>{emptyLine}</p>
                ) : (
                  <ul className={classes.cards}>
                    {shown.map((event) => (
                      <RecapCard
                        key={event.id}
                        event={event}
                        status={getRecapStatus(event, own)}
                        busy={busy[event.id]}
                        rejected={Boolean(rejected[event.id])}
                        acted={Boolean(acted[event.id])}
                        hot={hot === event.id}
                        delay={delayOf(event.id)}
                        labels={labels}
                        format={format}
                        onAction={onAction ? run(event, 'action') : undefined}
                        onReview={onReview ? () => onReview(event) : undefined}
                        onUndo={onUndo ? run(event, 'undo') : undefined}
                        onRedo={onRedo ? run(event, 'redo') : undefined}
                        onHot={(on) =>
                          setHot((current) =>
                            on ? event.id : current === event.id ? null : current
                          )
                        }
                        cardRef={(node) => {
                          if (node) {
                            cards.current.set(event.id, node);
                          } else {
                            cards.current.delete(event.id);
                          }
                        }}
                      />
                    ))}
                  </ul>
                )}
                {rest > 0 &&
                  (onShowAll ? (
                    <Button
                      size="xs"
                      variant="subtle"
                      color="gray"
                      className={classes.more}
                      onClick={() => onShowAll(kind)}
                    >
                      {labels.more(rest)}
                    </Button>
                  ) : (
                    <p className={classes.moreText}>{labels.more(rest)}</p>
                  ))}
              </section>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <Paper
      ref={rootRef}
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={headId}
      aria-busy={loading || undefined}
      data-replay={(replaying && !loading) || undefined}
    >
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      <header className={classes.head}>
        <div className={classes.heading}>
          <Heading id={headId} className={classes.recapTitle}>
            {labels.title}
          </Heading>
          <div className={classes.since}>
            {loading ? (
              <Skeleton height={rem(8)} width={rem(120)} />
            ) : (
              <>
                <time dateTime={new Date(sinceTime).toISOString()} title={format.date(sinceTime)}>
                  {labels.since(format.time(sinceTime))}
                </time>
                <Badge size="xs" className={classes.away}>
                  {formatDuration(untilTime - sinceTime, labels.durationUnits)}
                </Badge>
              </>
            )}
          </div>
        </div>
        {!loading && !failed && !empty && (
          <ul className={classes.counts} aria-label={labels.summary}>
            {counts.map((count) => (
              <li key={count.kind} className={classes.count} data-kind={count.kind}>
                <KindIcon kind={count.kind} className={classes.kindIcon} />
                <Num value={format.number(count.value)} />
                <span>{count.word}</span>
              </li>
            ))}
          </ul>
        )}
      </header>
      {body}
    </Paper>
  );
});

RunRecap.displayName = 'RunRecap';
