import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Divider,
  EmptyState,
  Paper,
  Popover,
  SegmentedControl,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import {
  IconChartBar,
  IconCheck,
  IconChevronRight,
  IconTimeline,
  IconRobot,
  IconSparkles,
  IconTool,
  IconX,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { cx } from '../utils/cx';
import { formatTokens } from '../utils/format-tokens';
import { getTreeItemProps, getTreeKeyAction, type TreeRow } from '../utils/tree-a11y';
import {
  DEFAULT_TRACE_WATERFALL_LABELS,
  formatTraceCost,
  formatTraceDuration,
  formatTraceTick,
  CLOCK_TICK_STEPS,
  getAxis,
  getHiddenCalls,
  getPlanExtent,
  getRunStatus,
  hasRunningSpan,
  latestEnd,
  layoutPlan,
  layoutTrace,
  placePlanChips,
  placeTag,
  type TraceBudget,
  type TraceMeasure,
  type TracePlanRow,
  type TraceRow as TraceLayoutRow,
  type TraceRunStatus,
  type TraceSpan,
  type TraceSpanKind,
  type TraceSpanStatus,
  type TraceWaterfallLabels,
  type TraceWaterfallView,
} from './trace-waterfall';
import classes from './TraceWaterfall.module.css';

export interface TraceWaterfallProps {
  /** The whole run as a tree of spans; pass it again on every change, ids keep rows in place */
  root?: TraceSpan | null;
  /** What the waterfall shows: `trace` every span on a time axis with the totals of the run, `cost` the steps of the run stepping across to its cost or tokens with In, Out, Cost and Time columns, `plan` every step over its dashed planned bar with the expected finish; `trace` by default */
  view?: TraceWaterfallView;
  /** Axis of the bars when controlled: `time` lays them out by start and end, `cost` and `tokens` step them across to the total; `view="plan"` always uses `time` */
  measure?: TraceMeasure;
  /** Axis of the bars when uncontrolled, `time` by default and `cost` in `view="cost"` */
  defaultMeasure?: TraceMeasure;
  /** Called when the axis is switched */
  onMeasureChange?: (measure: TraceMeasure) => void;
  /** Shows the switch between `measures` in the header; `true` by default in `view="cost"` */
  withMeasureSwitch?: boolean;
  /** Options of the switch, `['time', 'cost']` by default and `['cost', 'tokens']` in `view="cost"` */
  measures?: TraceMeasure[];
  /** Time and money the run may take, shown against the run in the header of `view="plan"`; the time is the end of the plan by default */
  budget?: TraceBudget;
  /** Clock of the run in ms from its start, for a replay or a faster demo; wins over `startedAt` */
  now?: number;
  /** When the run started; without `now` the waterfall ticks its own clock from here while a span runs */
  startedAt?: number | Date;
  /** Ids of folded spans when controlled; pair it with `onCollapsedChange` */
  collapsed?: string[];
  /** Ids of folded spans when uncontrolled */
  defaultCollapsed?: string[];
  /** Called with the ids of folded spans when a span is folded or opened */
  onCollapsedChange?: (collapsed: string[]) => void;
  /** Id of the span whose details are open, when controlled */
  openId?: string | null;
  /** Id of the span whose details are open, when uncontrolled */
  defaultOpenId?: string | null;
  /** Called when the details open, with the span, or close */
  onOpenChange?: (id: string | null, span?: TraceSpan) => void;
  /** Marks the slowest finished model or tool call with a small tag, `true` by default */
  markSlowest?: boolean;
  /** Shortest time the axis shows in ms, `10000` by default; it grows in round steps as the run gets longer */
  minRange?: number;
  /** Formats every cost, dollars such as `$0.042` by default */
  formatCost?: (amount: number) => string;
  /** Formats every duration, `900ms`, `6.9s`, `38s`, `1m 5s` by default */
  formatDuration?: (ms: number) => string;
  /** Heading of the waterfall, `labels.title` by default; the input or the name of the root span follows it */
  title?: React.ReactNode;
  /** Shows placeholder rows while the trace loads */
  loading?: boolean;
  /** Message shown instead of the spans when the trace could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<TraceWaterfallLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const TICK_MS = 200;
const NUMBER_COLUMNS = ['in', 'out', 'amount', 'time'] as const;
const DEFAULT_MEASURES: Record<TraceWaterfallView, TraceMeasure[]> = {
  trace: ['time', 'cost'],
  cost: ['cost', 'tokens'],
  plan: [],
};
const SKELETON_ROWS = 4;
const SLOW_GAP = 6;
const REOPEN_GUARD_MS = 400;

const RUN_STATUS: Record<TraceRunStatus, AgentUiStatus> = {
  live: 'running',
  done: 'success',
  failed: 'error',
};

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-trace-waterfall-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-trace-waterfall-icon-radius, var(--ae-tile-radius))',
  },
});

const KIND_ICON: Record<TraceSpanKind, typeof IconRobot> = {
  agent: IconRobot,
  subagent: IconRobot,
  llm: IconSparkles,
  tool: IconTool,
};

function kindLabel(kind: TraceSpanKind, labels: TraceWaterfallLabels) {
  return {
    agent: labels.kindAgent,
    subagent: labels.kindSubagent,
    llm: labels.kindLlm,
    tool: labels.kindTool,
  }[kind];
}

function statusLabel(status: TraceSpanStatus, labels: TraceWaterfallLabels) {
  return {
    queued: labels.statusQueued,
    running: labels.statusRunning,
    completed: labels.statusCompleted,
    failed: labels.statusFailed,
    cancelled: labels.statusCancelled,
  }[status];
}

function toEpoch(value: number | Date | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  const time = value instanceof Date ? value.getTime() : value;
  return Number.isFinite(time) ? time : undefined;
}

function useRunTime(
  root: TraceSpan | null | undefined,
  nowProp: number | undefined,
  startedAt: number | Date | undefined
): number {
  const start = toEpoch(startedAt);
  const ticking = nowProp === undefined && start !== undefined && hasRunningSpan(root);
  const [wall, setWall] = useState(() => Date.now());
  useEffect(() => {
    if (!ticking) {
      return;
    }
    setWall(Date.now());
    const id = window.setInterval(() => setWall(Date.now()), TICK_MS);
    return () => window.clearInterval(id);
  }, [ticking]);
  if (nowProp !== undefined) {
    return nowProp;
  }
  const settled = latestEnd(root);
  return ticking && start !== undefined ? Math.max(settled, wall - start) : settled;
}

function spanMark(status: TraceSpanStatus) {
  return status === 'completed'
    ? 'success'
    : status === 'failed'
      ? 'error'
      : status === 'cancelled'
        ? 'cancelled'
        : status;
}

function signed(ms: number, formatDuration: (ms: number) => string) {
  return `${ms < 0 ? '\u2212' : '+'}${formatDuration(Math.abs(ms))}`;
}

/** Waterfall of one agent run: every sub-agent, model call and tool call as a bar on a time, cost or tokens axis, with the totals of the run, or every step of a plan against what really ran */
export const TraceWaterfall = memo(function TraceWaterfall({
  root,
  view = 'trace',
  measure: measureProp,
  defaultMeasure,
  onMeasureChange,
  withMeasureSwitch = view === 'cost',
  measures,
  budget,
  now: nowProp,
  startedAt,
  collapsed: collapsedProp,
  defaultCollapsed,
  onCollapsedChange,
  openId: openIdProp,
  defaultOpenId,
  onOpenChange,
  markSlowest = true,
  minRange = 10_000,
  formatCost = formatTraceCost,
  formatDuration = formatTraceDuration,
  title,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: TraceWaterfallProps) {
  const labels = { ...DEFAULT_TRACE_WATERFALL_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const [measure, setMeasure] = useUncontrolled<TraceMeasure>({
    value: measureProp,
    defaultValue: defaultMeasure,
    finalValue: view === 'cost' ? 'cost' : 'time',
    onChange: onMeasureChange,
  });
  const axisMeasure: TraceMeasure = view === 'plan' ? 'time' : measure;
  const switchMeasures = measures ?? DEFAULT_MEASURES[view];
  const [collapsed, setCollapsed] = useUncontrolled<string[]>({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    finalValue: [],
    onChange: onCollapsedChange,
  });
  const [openId, setOpenIdState] = useUncontrolled<string | null>({
    value: openIdProp,
    defaultValue: defaultOpenId,
    finalValue: null,
  });
  const [focusId, setFocusId] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const initialIds = useRef<Set<string> | null>(null);
  const closedAt = useRef<{ id: string; at: number } | null>(null);
  const scaleRef = useRef<HTMLSpanElement>(null);
  const labelRefs = useRef(new Map<string, HTMLElement>());
  const slowRef = useRef<HTMLElement | null>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});
  const [slowWidth, setSlowWidth] = useState(0);
  const finishRef = useRef<HTMLSpanElement>(null);
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [chipLane, setChipLane] = useState<{ lane: number; widths: [number, number] }>({
    lane: 0,
    widths: [0, 0],
  });
  const now = useRunTime(root, nowProp, startedAt);

  const skipRoot = view !== 'trace' && !!root?.children?.length;
  const levelShift = skipRoot ? 1 : 0;
  const { layout, plan, rows } = useMemo(() => {
    const traced = layoutTrace(root, {
      now,
      measure: axisMeasure,
      collapsed,
      minRange,
      markSlowest: markSlowest && view === 'trace',
    });
    const steps = skipRoot ? traced.rows.filter((row) => row.level > 1) : traced.rows;
    if (view !== 'plan') {
      return { layout: traced, plan: null, rows: steps };
    }
    const planned = layoutPlan(steps, now);
    const axis = getAxis(getPlanExtent(planned, now, latestEnd(root)), minRange, CLOCK_TICK_STEPS);
    return { layout: { ...traced, ...axis }, plan: planned, rows: steps };
  }, [root, now, axisMeasure, collapsed, minRange, markSlowest, view, skipRoot]);

  if (initialIds.current === null && !loading && root) {
    initialIds.current = new Set(layout.rows.map((row) => row.span.id));
  }

  const visible = rows.filter((row) => !row.hidden);
  const folded = new Set(collapsed);
  const treeRows: TreeRow[] = visible.map((row) => ({
    level: row.level - levelShift,
    expanded: row.descendants > 0 ? !folded.has(row.span.id) : undefined,
  }));
  const flat = view !== 'trace' && rows.every((row) => row.descendants === 0);
  const calls = rows.filter((row) => row.span.kind === 'llm' || row.span.kind === 'tool');
  const priciest =
    view === 'cost'
      ? calls.reduce<TraceLayoutRow | null>(
          (best, row) => (row.cost > 0 && (!best || row.cost > best.cost) ? row : best),
          null
        )
      : null;
  const focusIndex = Math.max(
    0,
    visible.findIndex((row) => row.span.id === focusId)
  );
  const live = axisMeasure === 'time' && hasRunningSpan(root);
  const runStatus = root ? getRunStatus(root) : null;
  const runLabel = runStatus ? labels[runStatus] : '';

  const setOpenId = (id: string | null) => {
    setOpenIdState(id);
    const span = id ? layout.rows.find((row) => row.span.id === id)?.span : undefined;
    onOpenChange?.(id, span);
  };

  const toggleOpen = (id: string) => {
    const recent = closedAt.current;
    if (recent && recent.id === id && Date.now() - recent.at < REOPEN_GUARD_MS) {
      closedAt.current = null;
      return;
    }
    setOpenId(openId === id ? null : id);
  };

  const closeDetails = () => {
    if (!openId) {
      setOpenId(null);
      return;
    }
    const id = openId;
    closedAt.current = { id, at: Date.now() };
    const active = document.activeElement;
    const dialog = document.getElementById(`${baseId}-dialog-${id}`);
    const focusWasInside = !active || active === document.body || !!dialog?.contains(active);
    setOpenId(null);
    if (focusWasInside) {
      focusRow(id);
    }
  };

  const toggleFold = (id: string, fold?: boolean) => {
    const isFolded = folded.has(id);
    const next = fold ?? !isFolded;
    if (next === isFolded) {
      return;
    }
    setCollapsed(next ? [...collapsed, id] : collapsed.filter((item) => item !== id));
  };

  const focusRow = (id: string) => {
    setFocusId(id);
    rowRefs.current.get(id)?.focus();
  };

  const revealStep = (id: string) => {
    const ancestors = new Set<string>();
    let parent = layout.rows.find((row) => row.span.id === id)?.parentId;
    while (parent) {
      ancestors.add(parent);
      const current = parent;
      parent = layout.rows.find((row) => row.span.id === current)?.parentId;
    }
    if (collapsed.some((item) => ancestors.has(item))) {
      setCollapsed(collapsed.filter((item) => !ancestors.has(item)));
    }
    setFocusId(id);
    setOpenId(id);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.getAttribute('role') !== 'treeitem') {
      return;
    }
    const current = visible.findIndex((row) => row.span.id === target.dataset.id);
    if (current === -1) {
      return;
    }
    const action = getTreeKeyAction(event.key, treeRows, current);
    if (!action) {
      return;
    }
    event.preventDefault();
    const id = visible[action.index].span.id;
    if (action.type === 'focus') {
      focusRow(id);
    } else if (action.type === 'expand') {
      toggleFold(id, false);
    } else if (action.type === 'collapse') {
      toggleFold(id, true);
    } else {
      toggleOpen(id);
    }
  };

  const hasBody = !loading && !error && !!root;
  useEffect(() => {
    const node = scaleRef.current;
    if (!hasBody || !node || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      setTrackWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasBody]);

  useIsomorphicEffect(() => {
    let changed = false;
    const next: Record<string, number> = {};
    labelRefs.current.forEach((node, id) => {
      next[id] = Math.ceil(node.getBoundingClientRect().width);
      if (next[id] !== labelWidths[id]) {
        changed = true;
      }
    });
    if (changed || Object.keys(next).length !== Object.keys(labelWidths).length) {
      setLabelWidths(next);
    }
    const slow = slowRef.current ? Math.ceil(slowRef.current.getBoundingClientRect().width) : 0;
    if (slow !== slowWidth) {
      setSlowWidth(slow);
    }
    const lane = finishRef.current
      ? Math.round(finishRef.current.getBoundingClientRect().width)
      : 0;
    const widths = [0, 1].map((index) =>
      Math.ceil(chipRefs.current[index]?.getBoundingClientRect().width ?? 0)
    ) as [number, number];
    if (
      lane !== chipLane.lane ||
      widths[0] !== chipLane.widths[0] ||
      widths[1] !== chipLane.widths[1]
    ) {
      setChipLane({ lane, widths });
    }
  });

  useEffect(() => {
    if (focusId && !visible.some((row) => row.span.id === focusId)) {
      const row = layout.rows.find((item) => item.span.id === focusId);
      const parent = row?.parentId;
      setFocusId(parent ?? null);
    }
  }, [focusId, visible, layout.rows]);

  const renderTile = (span: TraceSpan, large = false) => (
    <ThemeIcon
      variant="tile"
      className={classes.icon}
      size={large ? 28 : undefined}
      vars={large ? undefined : TILE_VARS}
      data-kind={span.kind}
      data-status={span.status}
      aria-hidden
    >
      {span.icon ?? React.createElement(KIND_ICON[span.kind])}
    </ThemeIcon>
  );

  const renderDetails = (row: TraceLayoutRow) => {
    const { span } = row;
    const nameId = `${baseId}-details-${span.id}`;
    const planRow = plan?.rows[span.id];
    const facts = [
      {
        label: labels.duration,
        value: span.status === 'queued' ? undefined : formatDuration(row.duration),
      },
      {
        label: labels.plannedDuration,
        value: planRow?.plannedExtent ? formatDuration(planRow.plannedExtent) : undefined,
      },
      {
        label: labels.started,
        value: span.status === 'queued' ? undefined : `+${formatDuration(span.start)}`,
      },
      { label: labels.cost, value: row.cost > 0 ? formatCost(row.cost) : undefined },
      {
        label: labels.tokensIn,
        value: span.tokensIn !== undefined ? formatTokens(span.tokensIn) : undefined,
      },
      {
        label: labels.tokensOut,
        value: span.tokensOut !== undefined ? formatTokens(span.tokensOut) : undefined,
      },
    ].filter((fact) => fact.value);
    const meta = [kindLabel(span.kind, labels), span.model ?? span.detail]
      .filter(Boolean)
      .join(' · ');
    return (
      <Popover.Dropdown
        id={`${baseId}-dialog-${span.id}`}
        role="dialog"
        className={classes.details}
        aria-labelledby={nameId}
      >
        <div className={classes.detailsHeader}>
          {renderTile(span, true)}
          <div className={classes.detailsName}>
            <span id={nameId} className={classes.detailsTitle} dir="auto">
              {span.title}
            </span>
            <span className={classes.detailsMeta} dir="auto">
              {meta}
            </span>
          </div>
          <StatusBadge
            size="xs"
            status={
              span.status === 'running'
                ? 'running'
                : span.status === 'failed'
                  ? 'error'
                  : span.status === 'cancelled'
                    ? 'idle'
                    : span.status === 'queued'
                      ? 'pending'
                      : 'success'
            }
            label={statusLabel(span.status, labels)}
            withIcon={span.status !== 'completed'}
          />
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-label={labels.close}
            className={classes.close}
            onClick={closeDetails}
          >
            <IconX size={14} />
          </ActionIcon>
        </div>
        <dl className={classes.facts}>
          {facts.map((fact) => (
            <div key={fact.label} className={classes.fact}>
              <dt className={classes.eyebrow}>{fact.label}</dt>
              <dd className={classes.factValue}>{fact.value}</dd>
            </div>
          ))}
        </dl>
        {[
          { key: 'input', label: labels.input, text: span.input },
          { key: 'output', label: labels.output, text: span.output },
          { key: 'error', label: labels.error, text: span.error },
        ]
          .filter((part) => part.text)
          .map((part) => (
            <div
              key={part.key}
              className={classes.preview}
              data-error={part.key === 'error' || undefined}
            >
              <div className={classes.eyebrow}>{part.label}</div>
              <div className={classes.previewText} dir="auto">
                {part.text}
              </div>
            </div>
          ))}
      </Popover.Dropdown>
    );
  };

  const renderNumbers = (row: TraceLayoutRow) => {
    const values = {
      in: row.tokensIn > 0 ? formatTokens(row.tokensIn) : '–',
      out: row.tokensOut > 0 ? formatTokens(row.tokensOut) : '–',
      amount:
        measure === 'tokens'
          ? row.tokensIn + row.tokensOut > 0
            ? formatTokens(row.tokensIn + row.tokensOut)
            : '–'
          : row.cost > 0
            ? formatCost(row.cost)
            : '–',
      time: row.span.status === 'queued' ? '–' : formatDuration(row.duration),
    };
    return (
      <div className={classes.numbers} aria-hidden>
        {NUMBER_COLUMNS.map((column) => (
          <span
            key={column}
            className={classes.number}
            data-column={column}
            data-empty={values[column] === '–' || undefined}
          >
            {values[column]}
          </span>
        ))}
      </div>
    );
  };

  const renderPlanTrack = (row: TraceLayoutRow, planRow: TracePlanRow) => {
    const { span } = row;
    return (
      <>
        <span
          className={classes.bar}
          data-kind={span.kind}
          data-status={span.status}
          data-expected={planRow.expected || undefined}
          style={{ '--s': planRow.offset, '--d': planRow.extent } as React.CSSProperties}
        >
          {planRow.extent > planRow.within && (
            <span
              className={classes.over}
              style={
                {
                  '--w': planRow.extent > 0 ? planRow.within / planRow.extent : 0,
                } as React.CSSProperties
              }
            />
          )}
        </span>
        {planRow.plannedExtent > 0 && (
          <span
            className={classes.ghost}
            style={
              {
                '--s': planRow.plannedOffset,
                '--d': planRow.plannedExtent,
              } as React.CSSProperties
            }
          />
        )}
      </>
    );
  };

  const renderRow = (row: TraceLayoutRow) => {
    const { span } = row;
    const index = visible.indexOf(row);
    const hasChildren = row.descendants > 0;
    const isFolded = hasChildren && folded.has(span.id);
    const isOpen = openId === span.id;
    const isSlowest = view === 'trace' && measure === 'time' && layout.slowestId === span.id;
    const isTop = priciest?.span.id === span.id;
    const planRow = plan?.rows[span.id];
    const queued = span.status === 'queued';
    const tagStart = planRow
      ? Math.min(planRow.offset, planRow.plannedExtent > 0 ? planRow.plannedOffset : Infinity)
      : row.offset;
    const tagEnd = planRow
      ? Math.max(planRow.offset + planRow.extent, planRow.plannedOffset + planRow.plannedExtent)
      : row.offset + row.extent;
    const { side, slowSide } = placeTag(
      trackWidth,
      layout.range,
      tagStart,
      tagEnd - tagStart,
      labelWidths[span.id],
      isSlowest ? slowWidth + SLOW_GAP : 0
    );
    const slowTag = isSlowest && (
      <Badge
        ref={(node: HTMLDivElement | null) => {
          slowRef.current = node;
        }}
        size="xs"
        color="var(--ae-warning)"
        className={classes.slow}
      >
        {labels.slowest}
      </Badge>
    );
    const tagStyle = {
      '--s': tagStart,
      '--e': tagEnd,
    } as React.CSSProperties;
    const amountValue = measure === 'tokens' ? row.tokensIn + row.tokensOut : row.cost;
    const amount =
      view === 'cost' && amountValue <= 0
        ? ''
        : measure === 'tokens'
          ? formatTokens(amountValue)
          : formatCost(amountValue);
    const valueText = planRow
      ? [queued ? formatDuration(planRow.plannedExtent) : formatDuration(row.duration), '']
      : measure === 'cost' || measure === 'tokens'
        ? [amount, row.duration > 0 ? formatDuration(row.duration) : '']
        : [formatDuration(row.duration), row.cost > 0 ? formatCost(row.cost) : ''];
    const [mainValue, sideValue] = valueText;
    const delta = planRow?.delta;
    const deltaText =
      delta !== undefined && Math.abs(delta) >= 1000 ? signed(delta, formatDuration) : '';
    const deltaBadge = deltaText && (
      <Badge
        key={deltaText.charAt(0)}
        size="xs"
        color={(delta as number) > 0 ? 'var(--ae-warning)' : 'var(--ae-success)'}
        className={classes.delta}
        data-tone={(delta as number) > 0 ? 'late' : 'early'}
      >
        {deltaText}
      </Badge>
    );
    const planWords = planRow
      ? queued
        ? [
            planRow.plannedExtent > 0 ? labels.planned(formatDuration(planRow.plannedExtent)) : '',
            labels.expectedAt(formatDuration(planRow.offset)),
          ]
        : [
            mainValue,
            planRow.plannedExtent > 0 ? labels.planned(formatDuration(planRow.plannedExtent)) : '',
            deltaText
              ? (delta as number) > 0
                ? labels.late(formatDuration(Math.abs(delta as number)))
                : labels.early(formatDuration(Math.abs(delta as number)))
              : '',
          ]
      : null;
    const accessibleName = (
      planWords
        ? [span.title, statusLabel(span.status, labels), ...planWords]
        : view === 'cost'
          ? [
              span.title,
              kindLabel(span.kind, labels),
              statusLabel(span.status, labels),
              [mainValue, sideValue].filter(Boolean).join(' · '),
              row.tokensIn + row.tokensOut > 0
                ? labels.tokensSplit(formatTokens(row.tokensIn), formatTokens(row.tokensOut))
                : '',
              isTop ? labels.top : '',
            ]
          : [
              span.title,
              kindLabel(span.kind, labels),
              statusLabel(span.status, labels),
              [mainValue, sideValue].filter(Boolean).join(' · '),
              isSlowest ? labels.slowest : '',
            ]
    )
      .filter(Boolean)
      .join(', ');
    const treeProps =
      index === -1
        ? {
            role: 'treeitem' as const,
            tabIndex: -1 as const,
            'aria-level': row.level - levelShift,
          }
        : getTreeItemProps(treeRows, index, { current: focusIndex, selected: isOpen });
    const hiddenCalls = isFolded ? getHiddenCalls(layout.rows, layout.rows.indexOf(row)) : [];
    const detail = span.detail ?? span.model;
    const outShare =
      measure === 'tokens' && !hasChildren && row.tokensIn + row.tokensOut > 0
        ? row.tokensOut / (row.tokensIn + row.tokensOut)
        : 0;

    return (
      <div
        key={span.id}
        className={classes.rowFrame}
        data-hidden={row.hidden || undefined}
        inert={row.hidden || undefined}
        aria-hidden={row.hidden || undefined}
      >
        <div className={classes.rowClip}>
          <Popover
            opened={isOpen}
            onChange={(opened) => !opened && closeDetails()}
            onClose={closeDetails}
            position="bottom-end"
            offset={4}
            width={340}
            withRoles={false}
            trapFocus
            returnFocus
            closeOnEscape
          >
            <Popover.Target>
              <div
                {...treeProps}
                ref={(node) => {
                  if (node) {
                    rowRefs.current.set(span.id, node);
                  } else {
                    rowRefs.current.delete(span.id);
                  }
                }}
                className={classes.row}
                aria-label={accessibleName}
                aria-haspopup="dialog"
                aria-controls={isOpen ? `${baseId}-dialog-${span.id}` : undefined}
                data-id={span.id}
                data-kind={span.kind}
                data-status={span.status}
                data-open={isOpen || undefined}
                data-folded={isFolded || undefined}
                data-enter={
                  (initialIds.current !== null && !initialIds.current.has(span.id)) || undefined
                }
                style={{ '--trace-level': row.level - 1 - levelShift } as React.CSSProperties}
                onFocus={(event) => {
                  if (event.target === event.currentTarget) {
                    setFocusId(span.id);
                  }
                }}
                onClick={() => {
                  setFocusId(span.id);
                  toggleOpen(span.id);
                }}
              >
                <div className={classes.name}>
                  <span className={classes.guides} aria-hidden />
                  <span
                    className={classes.fold}
                    data-hidden={!hasChildren || undefined}
                    data-expanded={(hasChildren && !isFolded) || undefined}
                    aria-hidden
                    onClick={(event) => {
                      if (!hasChildren) {
                        return;
                      }
                      event.stopPropagation();
                      toggleFold(span.id);
                      focusRow(span.id);
                    }}
                  >
                    <IconChevronRight size={14} />
                  </span>
                  {planRow && span.status === 'completed' ? (
                    <IconCheck size={14} className={classes.stepDone} aria-hidden />
                  ) : planRow ? (
                    <StatusMark
                      size={14}
                      still
                      status={spanMark(span.status)}
                      className={classes.stepMark}
                    />
                  ) : (
                    renderTile(span)
                  )}
                  <span className={classes.label}>
                    <span className={classes.title} title={span.title} dir="auto">
                      {span.title}
                    </span>
                    {detail && !planRow && (
                      <span className={classes.detail} title={detail} dir="auto">
                        {detail}
                      </span>
                    )}
                  </span>
                  {isTop && (
                    <Badge size="xs" color="var(--ae-warning)" className={classes.top} aria-hidden>
                      {labels.top}
                    </Badge>
                  )}
                  {isFolded && (
                    <Badge size="xs" className={classes.more} aria-hidden>
                      +{row.descendants}
                    </Badge>
                  )}
                  {!planRow &&
                    (span.status === 'running' ||
                      span.status === 'failed' ||
                      span.status === 'cancelled' ||
                      span.status === 'queued') && (
                      <StatusMark
                        size={12}
                        still
                        status={spanMark(span.status)}
                        className={classes.state}
                      />
                    )}
                  {isSlowest && <span className={classes.narrowSlow} aria-hidden />}
                  <span className={classes.narrowValue}>
                    {mainValue || '\u2013'}
                    {deltaBadge}
                  </span>
                </div>
                <div className={classes.track} aria-hidden>
                  {planMarks && (
                    <span className={classes.marks}>
                      {planMarks}
                      {live && (
                        <span
                          className={classes.now}
                          style={{ '--v': now } as React.CSSProperties}
                        />
                      )}
                    </span>
                  )}
                  {planRow ? (
                    renderPlanTrack(row, planRow)
                  ) : (
                    <span
                      className={classes.bar}
                      data-kind={span.kind}
                      data-status={span.status}
                      style={{ '--s': row.offset, '--d': row.extent } as React.CSSProperties}
                    >
                      {outShare > 0 && (
                        <span
                          className={classes.out}
                          style={{ '--w': outShare } as React.CSSProperties}
                        />
                      )}
                      {hiddenCalls.map((call) => (
                        <span
                          key={call.span.id}
                          className={classes.mark}
                          data-kind={call.span.kind}
                          data-status={call.span.status}
                          style={
                            {
                              '--ms': row.extent > 0 ? (call.offset - row.offset) / row.extent : 0,
                              '--md': row.extent > 0 ? call.extent / row.extent : 0,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </span>
                  )}
                  <span className={classes.tag} data-side={side} style={tagStyle}>
                    <span
                      ref={(node) => {
                        if (node) {
                          labelRefs.current.set(span.id, node);
                        } else {
                          labelRefs.current.delete(span.id);
                        }
                      }}
                      className={classes.tagText}
                      data-queued={(planRow && queued) || undefined}
                    >
                      {mainValue}
                      {sideValue && <span className={classes.tagSide}>{` · ${sideValue}`}</span>}
                      {deltaBadge}
                    </span>
                    {slowSide === 'with' && slowTag}
                  </span>
                  {slowSide !== 'with' && slowTag && (
                    <span className={classes.tag} data-side={slowSide} style={tagStyle}>
                      {slowTag}
                    </span>
                  )}
                </div>
                {view === 'cost' && renderNumbers(row)}
                {isFolded && <VisuallyHidden>{labels.hiddenSpans(row.descendants)}</VisuallyHidden>}
              </div>
            </Popover.Target>
            {isOpen && renderDetails(row)}
          </Popover>
        </div>
      </div>
    );
  };

  const rootRow = layout.rows[0];
  const stats: { key: string; label: string; value: React.ReactNode; sub?: string }[] =
    view === 'cost'
      ? [
          { key: 'cost', label: labels.totalCost, value: formatCost(layout.totals.cost) },
          {
            key: 'tokens',
            label: labels.totalTokens,
            value: formatTokens(layout.totals.tokens),
            sub:
              rootRow && layout.totals.tokens > 0
                ? labels.tokensSplit(
                    formatTokens(rootRow.tokensIn),
                    formatTokens(rootRow.tokensOut)
                  )
                : undefined,
          },
          {
            key: 'top',
            label: labels.mostExpensive,
            value: priciest ? (
              <UnstyledButton
                className={classes.topButton}
                onClick={() => revealStep(priciest.span.id)}
              >
                <span className={classes.topName} title={priciest.span.title} dir="auto">
                  {priciest.span.title}
                </span>
                <span className={classes.statSub}>{formatCost(priciest.cost)}</span>
              </UnstyledButton>
            ) : (
              '\u2013'
            ),
          },
        ]
      : [
          {
            key: 'duration',
            label: labels.duration,
            value: formatDuration(layout.totals.duration),
          },
          { key: 'cost', label: labels.cost, value: formatCost(layout.totals.cost) },
          { key: 'tokens', label: labels.tokens, value: formatTokens(layout.totals.tokens) },
          { key: 'llm', label: labels.llmCalls, value: String(layout.totals.llmCalls) },
          { key: 'tool', label: labels.toolCalls, value: String(layout.totals.toolCalls) },
          { key: 'errors', label: labels.errors, value: String(layout.totals.errors) },
        ];
  const planLate = !!plan && plan.gap > 0;
  const planTone = !plan || plan.gap === 0 ? 'on' : plan.gap > 0 ? 'late' : 'early';
  const plannedTime = budget?.duration ?? plan?.plannedFinish ?? 0;
  const verdict = plan
    ? plan.gap === 0
      ? labels.onPlan
      : planLate
        ? labels.behind(formatDuration(plan.gap))
        : labels.ahead(formatDuration(-plan.gap))
    : '';
  const planChips = plan?.hasPlan
    ? [
        {
          key: 'plan',
          at: plan.plannedFinish,
          text: labels.planFinish(formatDuration(plan.plannedFinish)),
        },
        { key: 'eta', at: plan.eta, text: labels.eta(formatDuration(plan.eta)) },
      ].sort((a, b) => a.at - b.at || (a.key === 'plan' ? -1 : 1))
    : [];
  const chipPlace =
    planChips.length === 2 && chipLane.lane > 0
      ? placePlanChips(
          [
            (planChips[0].at / layout.range) * chipLane.lane,
            (planChips[1].at / layout.range) * chipLane.lane,
          ],
          chipLane.widths,
          chipLane.lane
        )
      : undefined;
  const planMarks = plan?.hasPlan ? (
    <>
      {planTone !== 'on' && (
        <span
          className={classes.gapBand}
          data-tone={planTone}
          style={
            {
              '--v': Math.min(plan.plannedFinish, plan.eta),
              '--w': Math.abs(plan.eta - plan.plannedFinish),
            } as React.CSSProperties
          }
        />
      )}
      <span
        className={classes.planLine}
        style={{ '--v': plan.plannedFinish } as React.CSSProperties}
      />
      <span
        className={classes.etaLine}
        data-tone={planTone}
        style={{ '--v': plan.eta } as React.CSSProperties}
      />
    </>
  ) : null;

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.skeletons} aria-label={labels.loading} aria-busy role="status">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div key={index} className={classes.skeletonRow}>
              <Skeleton className={classes.skeletonName} />
              <Skeleton
                className={classes.skeletonBar}
                style={{ '--skeleton-index': index } as React.CSSProperties}
              />
            </div>
          ))}
        </div>
      );
    }
    if (error) {
      return (
        <div className={classes.message}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (!root) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconChartBar />}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <>
        <div className={classes.body}>
          <div className={classes.axis} aria-hidden>
            <span className={cx(classes.eyebrow, classes.axisLabel)}>
              {view === 'trace' ? labels.span : labels.step}
            </span>
            <span ref={scaleRef} className={classes.scale}>
              {layout.ticks.map((tick) => (
                <span
                  key={`${measure}-${tick}`}
                  className={classes.tickLabel}
                  style={{ '--v': tick } as React.CSSProperties}
                >
                  {axisMeasure === 'cost'
                    ? formatCost(tick)
                    : axisMeasure === 'tokens'
                      ? formatTokens(tick)
                      : view === 'plan' && tick > 0
                        ? formatDuration(tick)
                        : formatDuration === formatTraceDuration
                          ? formatTraceTick(tick, layout.ticks[1] ?? layout.range)
                          : formatDuration(tick)}
                </span>
              ))}
            </span>
            {view === 'cost' && (
              <span className={classes.numbers}>
                {NUMBER_COLUMNS.map((column) => (
                  <span
                    key={column}
                    className={cx(classes.eyebrow, classes.number)}
                    data-column={column}
                  >
                    {
                      {
                        in: labels.columnIn,
                        out: labels.columnOut,
                        amount: measure === 'tokens' ? labels.tokens : labels.cost,
                        time: labels.columnTime,
                      }[column]
                    }
                  </span>
                ))}
              </span>
            )}
          </div>
          <Divider />
          <div className={classes.layer} aria-hidden>
            {layout.ticks.map((tick) => (
              <span
                key={`${measure}-${tick}`}
                className={classes.tick}
                style={{ '--v': tick } as React.CSSProperties}
              />
            ))}
            {planMarks && <span className={classes.marks}>{planMarks}</span>}
            {live && <span className={classes.now} style={{ '--v': now } as React.CSSProperties} />}
          </div>
          <div
            role="tree"
            aria-labelledby={titleId}
            className={classes.rows}
            data-flat={flat || undefined}
            onKeyDown={handleKeyDown}
          >
            {rows.map(renderRow)}
          </div>
        </div>
        {plan?.hasPlan && (
          <>
            <Divider />
            <div className={classes.foot}>
              <span className={classes.legend} aria-hidden>
                {[
                  { key: 'plan', text: labels.legendPlan },
                  { key: 'actual', text: labels.legendActual },
                  { key: 'over', text: labels.legendOver },
                ].map((item) => (
                  <span key={item.key} className={classes.legendItem}>
                    <span className={classes.swatch} data-key={item.key} />
                    {item.text}
                  </span>
                ))}
              </span>
              <span
                ref={finishRef}
                className={classes.finish}
                data-place={chipPlace ? 'placed' : chipPlace === null ? 'flow' : undefined}
              >
                {planChips.map((chip, index) => (
                  <span
                    key={chip.key}
                    className={classes.chipLane}
                    data-anchor={index === 0 ? 'end' : 'start'}
                    style={
                      {
                        '--v': chip.at,
                        '--chip-x': chipPlace ? `${chipPlace[index]}px` : undefined,
                      } as React.CSSProperties
                    }
                  >
                    <span className={classes.chipSpace} />
                    <Badge
                      ref={(node: HTMLDivElement | null) => {
                        chipRefs.current[index] = node;
                      }}
                      size="xs"
                      color={
                        chip.key === 'eta' && planTone !== 'on'
                          ? planTone === 'late'
                            ? 'var(--ae-warning)'
                            : 'var(--ae-success)'
                          : undefined
                      }
                      className={classes.chip}
                      data-tone={chip.key === 'eta' ? planTone : undefined}
                    >
                      {chip.text}
                    </Badge>
                  </span>
                ))}
              </span>
            </div>
          </>
        )}
      </>
    );
  };

  const task = root ? (root.input ?? root.title) : undefined;

  return (
    <Paper
      variant="card"
      component="section"
      radius="var(--ae-trace-waterfall-radius, var(--ae-tool-radius))"
      className={cx(classes.root, className)}
      style={{ '--trace-range': layout.range, ...style } as React.CSSProperties}
      aria-labelledby={titleId}
      data-measure={axisMeasure}
      data-view={view === 'trace' ? undefined : view}
      data-live={live || undefined}
    >
      <div className={classes.header}>
        {React.createElement(view === 'plan' ? IconTimeline : IconChartBar, {
          size: 16,
          className: classes.headerMark,
          'aria-hidden': true,
        })}
        <span id={titleId} className={classes.heading}>
          {title ??
            (view === 'cost'
              ? labels.costTitle
              : view === 'plan'
                ? labels.planTitle
                : labels.title)}
        </span>
        {task && (
          <span className={classes.task} title={task} dir="auto">
            {task}
          </span>
        )}
        <span className={classes.headerEnd}>
          {plan && !loading && !error && root && (
            <dl className={classes.planStats}>
              <div className={classes.planStat}>
                <dt>{labels.time}</dt>
                <dd>
                  <span
                    className={classes.planValue}
                    data-over={(plannedTime > 0 && now > plannedTime) || undefined}
                  >
                    {formatDuration(now)}
                  </span>
                  {plannedTime > 0 && ` / ${formatDuration(plannedTime)}`}
                </dd>
              </div>
              <div className={classes.planStat}>
                <dt>{labels.cost}</dt>
                <dd>
                  <span
                    className={classes.planValue}
                    data-over={
                      (budget?.cost !== undefined && layout.totals.cost > budget.cost) || undefined
                    }
                  >
                    {formatCost(layout.totals.cost)}
                  </span>
                  {budget?.cost !== undefined && ` / ${formatCost(budget.cost)}`}
                </dd>
              </div>
            </dl>
          )}
          {withMeasureSwitch && view !== 'plan' && switchMeasures.length > 1 && (
            <SegmentedControl
              size="xs"
              aria-label={labels.measure}
              value={measure}
              onChange={(value) => setMeasure(value as TraceMeasure)}
              data={switchMeasures.map((value) => ({
                value,
                label:
                  value === 'cost'
                    ? labels.measureCost
                    : value === 'tokens'
                      ? labels.measureTokens
                      : labels.measureTime,
              }))}
            />
          )}
          <span role="status" aria-live="polite" className={classes.run}>
            {plan && runStatus !== 'failed' && !loading && !error && root && plan.hasPlan && (
              <Badge
                size="sm"
                className={classes.verdict}
                data-tone={planTone}
                color={
                  planTone === 'late'
                    ? 'var(--ae-warning)'
                    : planTone === 'early'
                      ? 'var(--ae-success)'
                      : undefined
                }
              >
                {verdict}
              </Badge>
            )}
            {runStatus &&
              !loading &&
              !error &&
              (!plan || runStatus === 'failed' || !plan.hasPlan) && (
                <StatusBadge
                  size="xs"
                  status={RUN_STATUS[runStatus]}
                  label={runLabel}
                  withIcon={runStatus === 'live'}
                />
              )}
          </span>
        </span>
      </div>
      <Divider />
      {!error && (loading || root) && view !== 'plan' && (
        <>
          <dl className={classes.stats} aria-busy={loading || undefined}>
            {stats.map((stat, index) => (
              <div key={stat.key} className={classes.stat}>
                {index > 0 && (
                  <Divider orientation="vertical" className={classes.statRule} aria-hidden />
                )}
                <dt className={classes.eyebrow}>{stat.label}</dt>
                <dd
                  className={classes.statValue}
                  data-alert={(stat.key === 'errors' && layout.totals.errors > 0) || undefined}
                >
                  {loading ? <Skeleton className={classes.skeletonValue} /> : stat.value}
                  {!loading && stat.sub && <span className={classes.statSub}>{stat.sub}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <Divider />
        </>
      )}
      {renderBody()}
    </Paper>
  );
});
