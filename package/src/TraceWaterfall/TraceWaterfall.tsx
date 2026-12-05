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
  VisuallyHidden,
} from '@mantine/core';
import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import {
  IconChartBar,
  IconChevronRight,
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
  getHiddenCalls,
  getRunStatus,
  hasRunningSpan,
  latestEnd,
  layoutTrace,
  type TraceMeasure,
  type TraceRow as TraceLayoutRow,
  type TraceRunStatus,
  type TraceSpan,
  type TraceSpanKind,
  type TraceSpanStatus,
  type TraceWaterfallLabels,
} from './trace-waterfall';
import classes from './TraceWaterfall.module.css';

export interface TraceWaterfallProps {
  /** The whole run as a tree of spans; pass it again on every change, ids keep rows in place */
  root?: TraceSpan | null;
  /** Axis of the bars when controlled: `time` lays them out by start and end, `cost` steps them across to the total cost */
  measure?: TraceMeasure;
  /** Axis of the bars when uncontrolled, `time` by default */
  defaultMeasure?: TraceMeasure;
  /** Called when the axis is switched */
  onMeasureChange?: (measure: TraceMeasure) => void;
  /** Shows the Time / Cost switch in the header */
  withMeasureSwitch?: boolean;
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
const SKELETON_ROWS = 4;
const INSIDE_FROM = 0.74;
const TAG_PAD = 8;
const TAG_GAP = 4;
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

type TagSide = 'after' | 'inside' | 'before';

function placeTag(
  trackWidth: number,
  range: number,
  offset: number,
  extent: number,
  label: number | undefined,
  slow: number
): TagSide {
  const end = (offset + extent) / range;
  if (!trackWidth || label === undefined) {
    return end > INSIDE_FROM ? 'inside' : 'after';
  }
  const startPx = (trackWidth * offset) / range;
  const barPx = (trackWidth * extent) / range;
  const labelPx = label + TAG_PAD;
  if (startPx + barPx + TAG_GAP + labelPx + slow <= trackWidth) {
    return 'after';
  }
  if (labelPx + TAG_GAP <= barPx) {
    return 'inside';
  }
  return startPx >= labelPx + slow + TAG_GAP ? 'before' : 'after';
}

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

/** Waterfall of one agent run: every sub-agent, model call and tool call as a bar on a time or cost axis, with the totals of the run */
export const TraceWaterfall = memo(function TraceWaterfall({
  root,
  measure: measureProp,
  defaultMeasure,
  onMeasureChange,
  withMeasureSwitch = false,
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
    finalValue: 'time',
    onChange: onMeasureChange,
  });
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
  const now = useRunTime(root, nowProp, startedAt);

  const layout = useMemo(
    () => layoutTrace(root, { now, measure, collapsed, minRange, markSlowest }),
    [root, now, measure, collapsed, minRange, markSlowest]
  );

  if (initialIds.current === null && !loading && root) {
    initialIds.current = new Set(layout.rows.map((row) => row.span.id));
  }

  const visible = layout.rows.filter((row) => !row.hidden);
  const folded = new Set(collapsed);
  const treeRows: TreeRow[] = visible.map((row) => ({
    level: row.level,
    expanded: row.descendants > 0 ? !folded.has(row.span.id) : undefined,
  }));
  const focusIndex = Math.max(
    0,
    visible.findIndex((row) => row.span.id === focusId)
  );
  const live = measure === 'time' && hasRunningSpan(root);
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
    const facts = [
      { label: labels.duration, value: formatDuration(row.duration) },
      { label: labels.started, value: `+${formatDuration(span.start)}` },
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

  const renderRow = (row: TraceLayoutRow) => {
    const { span } = row;
    const index = visible.indexOf(row);
    const hasChildren = row.descendants > 0;
    const isFolded = hasChildren && folded.has(span.id);
    const isOpen = openId === span.id;
    const isSlowest = measure === 'time' && layout.slowestId === span.id;
    const side = placeTag(
      trackWidth,
      layout.range,
      row.offset,
      row.extent,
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
      '--s': row.offset,
      '--e': row.offset + row.extent,
    } as React.CSSProperties;
    const valueText =
      measure === 'cost'
        ? [formatCost(row.cost), row.duration > 0 ? formatDuration(row.duration) : '']
        : [formatDuration(row.duration), row.cost > 0 ? formatCost(row.cost) : ''];
    const [mainValue, sideValue] = valueText;
    const accessibleName = [
      span.title,
      kindLabel(span.kind, labels),
      statusLabel(span.status, labels),
      [mainValue, sideValue].filter(Boolean).join(' · '),
      isSlowest ? labels.slowest : '',
    ]
      .filter(Boolean)
      .join(', ');
    const treeProps =
      index === -1
        ? { role: 'treeitem' as const, tabIndex: -1 as const, 'aria-level': row.level }
        : getTreeItemProps(treeRows, index, { current: focusIndex, selected: isOpen });
    const hiddenCalls = isFolded ? getHiddenCalls(layout.rows, layout.rows.indexOf(row)) : [];
    const detail = span.detail ?? span.model;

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
            position="bottom-start"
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
                style={{ '--trace-level': row.level - 1 } as React.CSSProperties}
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
                  {renderTile(span)}
                  <span className={classes.label}>
                    <span className={classes.title} title={span.title} dir="auto">
                      {span.title}
                    </span>
                    {detail && (
                      <span className={classes.detail} title={detail} dir="auto">
                        {detail}
                      </span>
                    )}
                  </span>
                  {isFolded && (
                    <Badge size="xs" className={classes.more} aria-hidden>
                      +{row.descendants}
                    </Badge>
                  )}
                  {(span.status === 'running' ||
                    span.status === 'failed' ||
                    span.status === 'cancelled') && (
                    <StatusMark
                      size={12}
                      still
                      status={
                        span.status === 'running'
                          ? 'running'
                          : span.status === 'failed'
                            ? 'error'
                            : 'cancelled'
                      }
                      className={classes.state}
                    />
                  )}
                  {isSlowest && <span className={classes.narrowSlow} aria-hidden />}
                  <span className={classes.narrowValue}>{mainValue}</span>
                </div>
                <div className={classes.track} aria-hidden>
                  <span
                    className={classes.bar}
                    data-kind={span.kind}
                    data-status={span.status}
                    style={{ '--s': row.offset, '--d': row.extent } as React.CSSProperties}
                  >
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
                    >
                      {mainValue}
                      {sideValue && <span className={classes.tagSide}>{` · ${sideValue}`}</span>}
                    </span>
                    {side !== 'inside' && slowTag}
                  </span>
                  {side === 'inside' && slowTag && (
                    <span className={classes.tag} data-side="before" style={tagStyle}>
                      {slowTag}
                    </span>
                  )}
                </div>
                {isFolded && <VisuallyHidden>{labels.hiddenSpans(row.descendants)}</VisuallyHidden>}
              </div>
            </Popover.Target>
            {isOpen && renderDetails(row)}
          </Popover>
        </div>
      </div>
    );
  };

  const stats = [
    { key: 'duration', label: labels.duration, value: formatDuration(layout.totals.duration) },
    { key: 'cost', label: labels.cost, value: formatCost(layout.totals.cost) },
    { key: 'tokens', label: labels.tokens, value: formatTokens(layout.totals.tokens) },
    { key: 'llm', label: labels.llmCalls, value: String(layout.totals.llmCalls) },
    { key: 'tool', label: labels.toolCalls, value: String(layout.totals.toolCalls) },
    { key: 'errors', label: labels.errors, value: String(layout.totals.errors) },
  ];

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
      <div className={classes.body}>
        <div className={classes.axis} aria-hidden>
          <span className={cx(classes.eyebrow, classes.axisLabel)}>{labels.span}</span>
          <span ref={scaleRef} className={classes.scale}>
            {layout.ticks.map((tick) => (
              <span
                key={`${measure}-${tick}`}
                className={classes.tickLabel}
                style={{ '--v': tick } as React.CSSProperties}
              >
                {measure === 'cost'
                  ? formatCost(tick)
                  : formatDuration === formatTraceDuration
                    ? formatTraceTick(tick, layout.ticks[1] ?? layout.range)
                    : formatDuration(tick)}
              </span>
            ))}
          </span>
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
          {live && <span className={classes.now} style={{ '--v': now } as React.CSSProperties} />}
        </div>
        <div
          role="tree"
          aria-labelledby={titleId}
          className={classes.rows}
          onKeyDown={handleKeyDown}
        >
          {layout.rows.map(renderRow)}
        </div>
      </div>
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
      data-measure={measure}
      data-live={live || undefined}
    >
      <div className={classes.header}>
        <IconChartBar size={16} className={classes.headerMark} aria-hidden />
        <span id={titleId} className={classes.heading}>
          {title ?? labels.title}
        </span>
        {task && (
          <span className={classes.task} title={task} dir="auto">
            {task}
          </span>
        )}
        <span className={classes.headerEnd}>
          {withMeasureSwitch && (
            <SegmentedControl
              size="xs"
              aria-label={labels.measure}
              value={measure}
              onChange={(value) => setMeasure(value as TraceMeasure)}
              data={[
                { value: 'time', label: labels.measureTime },
                { value: 'cost', label: labels.measureCost },
              ]}
            />
          )}
          <span role="status" aria-live="polite" className={classes.run}>
            {runStatus && !loading && !error && (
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
      {!error && (loading || root) && (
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
