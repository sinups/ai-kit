import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  CloseButton,
  Divider,
  EmptyState,
  ScrollArea,
  SegmentedControl,
  Skeleton,
  TextInput,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import {
  IconArrowsExchange,
  IconChevronDown,
  IconChevronUp,
  IconCircleX,
  IconClock,
  IconDatabase,
  IconListSearch,
  IconSearch,
} from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { cx } from '../utils/cx';
import type { SyntaxHighlighter } from '../utils/highlighter';
import {
  callDuration,
  callEnd,
  callTokens,
  countByFilter,
  DEFAULT_TOOL_CALL_LOG_LABELS,
  DEFAULT_TOOL_CALL_LOG_SORT,
  formatCallTime,
  formatSize,
  formatTick,
  formatTokenTotal,
  getTicks,
  latestKnownTime,
  matchesFilter,
  matchesQuery,
  packLanes,
  retryCount,
  runSpan,
  sortCalls,
  type ToolCallLogAgent,
  type ToolCallLogCall,
  type ToolCallLogFilter,
  type ToolCallLogLabels,
  type ToolCallLogSort,
  type ToolCallLogSortColumn,
  type ToolCallLogTab,
} from './tool-call-log';
import { CallIcon, ToolCallLogDetail } from './ToolCallLogDetail';
import classes from './ToolCallLog.module.css';

export interface ToolCallLogProps {
  /** Every LLM and tool call of the run, in any order */
  calls: ToolCallLogCall[];
  /** Names and colours of the agents that `agentId` points to */
  agents?: ToolCallLogAgent[];
  /** Controlled chip filter */
  filter?: ToolCallLogFilter;
  /** Chip filter in uncontrolled mode, `all` by default */
  defaultFilter?: ToolCallLogFilter;
  /** Called when a chip is picked */
  onFilterChange?: (filter: ToolCallLogFilter) => void;
  /** Controlled text of the search field; it matches the name, the detail, the agent and the code */
  query?: string;
  /** Text of the search field in uncontrolled mode */
  defaultQuery?: string;
  /** Called when the search text changes */
  onQueryChange?: (query: string) => void;
  /** Controlled sort */
  sort?: ToolCallLogSort;
  /** Sort in uncontrolled mode, by start (the Waterfall column) ascending by default */
  defaultSort?: ToolCallLogSort;
  /** Called when a column head is pressed */
  onSortChange?: (sort: ToolCallLogSort) => void;
  /** Controlled id of the call whose details are open, `null` for none */
  openId?: string | null;
  /** Id of the open call in uncontrolled mode */
  defaultOpenId?: string | null;
  /** Called with the id of the opened call and the call, or `null` when the details close */
  onOpenChange?: (id: string | null, call?: ToolCallLogCall) => void;
  /** Clock of the run in ms from its start; running calls end here */
  now?: number;
  /** Epoch of the run start; without `now` the component keeps its own clock while calls run */
  startedAt?: number | Date;
  /** Whether the run still goes, which shows Live in the footer; true while a call is queued or running by default */
  live?: boolean;
  /** Rows shown before the list scrolls, `12` by default; the height stays fixed */
  rows?: number;
  /** Names the list for screen readers, `labels.title` by default */
  title?: string;
  /** Shows placeholder rows while the calls load */
  loading?: boolean;
  /** Message shown instead of the rows when the calls could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Highlighter for the request and response bodies */
  highlighter?: SyntaxHighlighter;
  /** Overrides of the default English labels */
  labels?: Partial<ToolCallLogLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const DEFAULT_ROWS = 12;
const SKELETON_ROWS = 6;
const OVERVIEW_LANES = 6;
const FRESH_MS = 600;
const TICK_MS = 1000;

const COLUMNS: { key: ToolCallLogSortColumn; label: keyof ToolCallLogLabels; numeric?: boolean }[] =
  [
    { key: 'name', label: 'name' },
    { key: 'agent', label: 'agent' },
    { key: 'size', label: 'size', numeric: true },
    { key: 'time', label: 'time', numeric: true },
    { key: 'start', label: 'waterfall' },
  ];

function toEpoch(value: number | Date) {
  return value instanceof Date ? value.getTime() : value;
}

function percent(value: number, span: number) {
  return `${Math.min(100, Math.max(0, (value / span) * 100))}%`;
}

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-tool-call-log-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-tool-call-log-icon-radius, var(--ae-tile-radius))',
  },
});

/** Every LLM and tool call of an agent run as rows, like the Network tab of DevTools, with each call's request, response, timing and retries */
export const ToolCallLog = memo(function ToolCallLog({
  calls,
  agents = [],
  filter: filterProp,
  defaultFilter,
  onFilterChange,
  query: queryProp,
  defaultQuery,
  onQueryChange,
  sort: sortProp,
  defaultSort,
  onSortChange,
  openId: openIdProp,
  defaultOpenId,
  onOpenChange,
  now: nowProp,
  startedAt,
  live: liveProp,
  rows = DEFAULT_ROWS,
  title,
  loading = false,
  error,
  onRetry,
  highlighter,
  labels: labelsProp,
  className,
  style,
}: ToolCallLogProps) {
  const labels = { ...DEFAULT_TOOL_CALL_LOG_LABELS, ...labelsProp };
  const listName = title ?? labels.title;
  const gridId = useId();
  const [filter, setFilter] = useUncontrolled<ToolCallLogFilter>({
    value: filterProp,
    defaultValue: defaultFilter,
    finalValue: 'all',
    onChange: onFilterChange,
  });
  const [query, setQuery] = useUncontrolled<string>({
    value: queryProp,
    defaultValue: defaultQuery,
    finalValue: '',
    onChange: onQueryChange,
  });
  const [sort, setSort] = useUncontrolled<ToolCallLogSort>({
    value: sortProp,
    defaultValue: defaultSort,
    finalValue: DEFAULT_TOOL_CALL_LOG_SORT,
    onChange: onSortChange,
  });
  const [openId, setOpenIdState] = useUncontrolled<string | null>({
    value: openIdProp,
    defaultValue: defaultOpenId,
    finalValue: null,
  });
  const [tab, setTab] = useState<ToolCallLogTab>('request');
  const [focusId, setFocusId] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const seenRef = useRef<Set<string> | null>(null);

  const active = calls.some((call) => call.status === 'running' || call.status === 'queued');
  const ticking = nowProp === undefined && startedAt !== undefined && active;
  const [wallTime, setWallTime] = useState(() => Date.now());
  useEffect(() => {
    if (!ticking) {
      return undefined;
    }
    setWallTime(Date.now());
    const timer = window.setInterval(() => setWallTime(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [ticking]);
  const runNow =
    nowProp ??
    (startedAt !== undefined && active
      ? Math.max(0, wallTime - toEpoch(startedAt))
      : latestKnownTime(calls));
  const live = liveProp ?? active;

  const agentById = useMemo(() => new Map(agents.map((agent) => [agent.id, agent])), [agents]);
  const agentName = (call: ToolCallLogCall) => {
    const agent = call.agentId ? agentById.get(call.agentId) : undefined;
    return agent ? (agent.displayName ?? agent.name) : '';
  };

  const counts = useMemo(() => countByFilter(calls), [calls]);
  const visible = sortCalls(
    calls.filter(
      (call) => matchesFilter(call, filter) && matchesQuery(call, query, agentName(call))
    ),
    sort,
    runNow,
    agentName
  );
  const span = runSpan(calls, runNow);
  const ticks = getTicks(span);
  const lanes = packLanes(calls, runNow, span, OVERVIEW_LANES);
  const openCall = openId ? calls.find((call) => call.id === openId) : undefined;
  const open = !!openCall;
  const tabbableId =
    focusId && visible.some((call) => call.id === focusId)
      ? focusId
      : open && visible.some((call) => call.id === openId)
        ? openId
        : (visible[0]?.id ?? null);

  const seen = seenRef.current;
  const freshTimers = useRef(new Set<number>());
  useEffect(() => {
    const ids = calls.map((call) => call.id);
    if (!seenRef.current) {
      seenRef.current = new Set(ids);
      return;
    }
    const known = seenRef.current;
    const added = ids.filter((id) => !known.has(id));
    if (added.length === 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      freshTimers.current.delete(timer);
      added.forEach((id) => known.add(id));
    }, FRESH_MS);
    freshTimers.current.add(timer);
  }, [calls]);
  useEffect(() => {
    const timers = freshTimers.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const shownTokens = visible.reduce(
    (sum, call) => sum + (call.kind === 'llm' ? callTokens(call) : 0),
    0
  );
  const shownFailed = visible.filter((call) => call.status === 'error').length;
  const showsLlm = visible.some((call) => call.kind === 'llm');

  const setOpen = (id: string | null) => {
    setOpenIdState(id);
    onOpenChange?.(id, id ? calls.find((call) => call.id === id) : undefined);
  };

  const focusRow = (id: string | undefined) => {
    if (!id) {
      return;
    }
    setFocusId(id);
    rowRefs.current.get(id)?.focus();
  };

  const closeDetails = () => {
    const id = openId;
    setOpen(null);
    if (id) {
      window.requestAnimationFrame(() => rowRefs.current.get(id)?.focus());
    }
  };

  const toggleSort = (column: ToolCallLogSortColumn) => {
    setSort(
      sort.column === column
        ? { column, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
        : {
            column,
            direction:
              column === 'start' || column === 'name' || column === 'agent' ? 'asc' : 'desc',
          }
    );
  };

  const handleRowsKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = visible.findIndex((call) => call.id === tabbableId);
    if (index === -1) {
      return;
    }
    const page = Math.max(1, rows - 1);
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowDown':
        next = Math.min(visible.length - 1, index + 1);
        break;
      case 'ArrowUp':
        next = Math.max(0, index - 1);
        break;
      case 'PageDown':
        next = Math.min(visible.length - 1, index + page);
        break;
      case 'PageUp':
        next = Math.max(0, index - page);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = visible.length - 1;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        setOpen(visible[index].id);
        return;
      case 'Escape':
        if (open) {
          event.preventDefault();
          closeDetails();
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    const target = visible[next];
    focusRow(target.id);
    if (open) {
      setOpen(target.id);
    }
  };

  const handleDetailKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault();
      closeDetails();
    }
  };

  const filterLabel = (key: ToolCallLogFilter, text: string) => (
    <span className={classes.filter}>
      {text}
      {!loading && <span className={classes.filterCount}>{counts[key]}</span>}
    </span>
  );

  const showRows = !loading && !error && visible.length > 0;

  let body: React.ReactNode;
  if (loading) {
    body = (
      <div className={classes.state} aria-busy="true">
        <VisuallyHidden>{labels.loading}</VisuallyHidden>
        {Array.from({ length: Math.min(rows, SKELETON_ROWS) }, (_, index) => (
          <div key={index} className={classes.skeletonRow} aria-hidden>
            <Skeleton className={classes.skeletonDot} circle />
            <Skeleton className={classes.skeletonName} data-short={index % 2 === 1 || undefined} />
            <Skeleton className={classes.skeletonBar} />
          </div>
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className={classes.state}>
        <ErrorMessage message={error} onRetry={onRetry} layout="row" fullWidth />
      </div>
    );
  } else if (calls.length === 0) {
    body = (
      <EmptyState
        className={classes.empty}
        icon={<IconListSearch />}
        title={labels.empty}
        description={labels.emptyDescription}
      />
    );
  } else if (visible.length === 0) {
    body = (
      <EmptyState className={classes.empty} title={labels.noMatch}>
        <EmptyState.Actions>
          <Button
            variant="default"
            size="xs"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
          >
            {labels.clearFilters}
          </Button>
        </EmptyState.Actions>
      </EmptyState>
    );
  }

  return (
    <Box
      className={cx(classes.root, className)}
      style={{ '--tool-call-log-rows': rows, ...style } as React.CSSProperties}
      data-open={open || undefined}
      data-live={live || undefined}
    >
      <div className={classes.toolbar}>
        <SegmentedControl
          size="xs"
          variant="tray"
          className={classes.filters}
          classNames={{ control: classes.filterControl, label: classes.filterLabel }}
          aria-label={labels.filters}
          value={filter}
          onChange={(value) => setFilter(value as ToolCallLogFilter)}
          disabled={loading}
          data={[
            { value: 'all', label: filterLabel('all', labels.all) },
            { value: 'llm', label: filterLabel('llm', labels.llm) },
            { value: 'tool', label: filterLabel('tool', labels.tools) },
            { value: 'error', label: filterLabel('error', labels.errors) },
            { value: 'retry', label: filterLabel('retry', labels.retries) },
          ]}
        />
        <TextInput
          size="xs"
          variant="well"
          className={classes.search}
          aria-label={labels.search}
          placeholder={labels.search}
          value={query}
          disabled={loading}
          onChange={(event) => setQuery(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              setQuery('');
            }
          }}
          leftSection={<IconSearch size={14} className={classes.searchIcon} />}
          rightSection={
            query ? (
              <CloseButton
                size="xs"
                aria-label={labels.clearSearch}
                onClick={() => setQuery('')}
                className={classes.clear}
              />
            ) : null
          }
        />
      </div>

      <div className={classes.overview} aria-hidden>
        <div className={classes.strip}>
          {ticks.map((at) => (
            <span
              key={at}
              className={classes.tick}
              style={
                {
                  insetInlineStart: percent(at, span),
                  '--_tick-room': Math.max(0, 1 - at / span),
                } as React.CSSProperties
              }
            >
              <span className={classes.tickLabel}>
                <span>{formatTick(at, labels.units)}</span>
              </span>
            </span>
          ))}
          {calls.map((call) => (
            <span
              key={call.id}
              className={classes.line}
              data-kind={call.kind}
              data-status={call.status}
              style={
                {
                  insetInlineStart: percent(call.start, span),
                  width: percent(callEnd(call, runNow) - call.start, span),
                  '--tool-call-log-lane': lanes.get(call.id) ?? 0,
                } as React.CSSProperties
              }
            />
          ))}
          {live && (
            <span className={classes.now} style={{ insetInlineStart: percent(runNow, span) }} />
          )}
        </div>
      </div>

      <Divider className={classes.rule} />

      <div className={classes.main}>
        <div
          className={classes.table}
          role="grid"
          id={gridId}
          aria-label={listName}
          aria-rowcount={visible.length + 1}
          aria-busy={loading || undefined}
        >
          <div role="rowgroup" className={classes.head}>
            <div role="row" className={classes.headRow} aria-rowindex={1}>
              {COLUMNS.map((column) => {
                const activeSort = sort.column === column.key;
                const text = labels[column.label] as string;
                return (
                  <div
                    key={column.key}
                    role="columnheader"
                    className={classes.th}
                    data-column={column.key}
                    data-numeric={column.numeric || undefined}
                    aria-sort={
                      activeSort ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
                    }
                  >
                    <UnstyledButton
                      className={classes.sort}
                      data-active={activeSort || undefined}
                      onClick={() => toggleSort(column.key)}
                      title={labels.sortBy(text)}
                      disabled={loading}
                    >
                      {text}
                      {activeSort &&
                        (sort.direction === 'asc' ? (
                          <IconChevronUp size={12} className={classes.sortIcon} aria-hidden />
                        ) : (
                          <IconChevronDown size={12} className={classes.sortIcon} aria-hidden />
                        ))}
                    </UnstyledButton>
                  </div>
                );
              })}
            </div>
          </div>
          <Divider className={classes.rule} aria-hidden />
          <ScrollArea className={classes.scroll} type="auto" scrollbarSize={6}>
            {showRows ? (
              <div role="rowgroup" className={classes.rows} onKeyDown={handleRowsKeyDown}>
                {visible.map((call, index) => {
                  const name = agentName(call);
                  const agent = call.agentId ? agentById.get(call.agentId) : undefined;
                  const duration = callDuration(call, runNow);
                  const size = formatSize(call, labels.tokensUnit);
                  const retries = retryCount(call);
                  const end = callEnd(call, runNow);
                  const queued = Math.min(call.phases?.queued ?? 0, duration);
                  const waiting =
                    call.kind === 'llm'
                      ? Math.min(call.phases?.waiting ?? 0, Math.max(0, duration - queued))
                      : 0;
                  const statusWord = {
                    queued: labels.queued,
                    running: labels.running,
                    success: labels.success,
                    error: labels.error,
                  }[call.status];
                  const rowLabel = [
                    [call.name, call.detail].filter(Boolean).join(' '),
                    name
                      ? labels.by(call.kind === 'llm' ? labels.llmCall : labels.toolCall, name)
                      : call.kind === 'llm'
                        ? labels.llmCall
                        : labels.toolCall,
                    [statusWord, call.code].filter((part) => part !== undefined).join(' '),
                    retries > 0 ? labels.retriedTimes(retries) : undefined,
                    formatCallTime(duration, labels.units),
                  ]
                    .filter(Boolean)
                    .join(', ');
                  const fresh = seen !== null && !seen.has(call.id);
                  return (
                    <div
                      key={call.id}
                      ref={(node) => {
                        if (node) {
                          rowRefs.current.set(call.id, node);
                        } else {
                          rowRefs.current.delete(call.id);
                        }
                      }}
                      role="row"
                      aria-rowindex={index + 2}
                      aria-selected={call.id === openId}
                      aria-label={rowLabel}
                      tabIndex={call.id === tabbableId ? 0 : -1}
                      className={classes.row}
                      data-kind={call.kind}
                      data-status={call.status}
                      data-open={call.id === openId || undefined}
                      data-fresh={fresh || undefined}
                      onClick={() => {
                        setFocusId(call.id);
                        setOpen(call.id);
                      }}
                      onFocus={() => setFocusId(call.id)}
                    >
                      <div role="gridcell" className={cx(classes.cell, classes.nameCell)}>
                        <span
                          className={classes.dot}
                          aria-hidden
                          data-retried={retries > 0 || undefined}
                        />
                        <ThemeIcon
                          variant="tile"
                          vars={TILE_VARS}
                          className={classes.icon}
                          aria-hidden
                        >
                          <CallIcon call={call} size={14} />
                        </ThemeIcon>
                        <span
                          className={classes.label}
                          title={[call.name, call.detail].filter(Boolean).join(' ')}
                        >
                          <span className={classes.title}>{call.name}</span>
                          {call.detail && <span className={classes.detailText}>{call.detail}</span>}
                        </span>
                        {call.status === 'error' && call.code !== undefined && (
                          <StatusBadge
                            status="error"
                            label={String(call.code)}
                            size="xs"
                            withIcon={false}
                            className={classes.badge}
                            aria-hidden
                          />
                        )}
                        {retries > 0 && (
                          <StatusBadge
                            status="warning"
                            label={`×${retries + 1}`}
                            size="xs"
                            withIcon={false}
                            className={classes.badge}
                            aria-hidden
                          />
                        )}
                      </div>
                      <div role="gridcell" className={cx(classes.cell, classes.agentCell)}>
                        {agent && (
                          <>
                            <AgentAvatar agent={agent} size={16} className={classes.avatar} />
                            <span className={classes.agentName}>{name}</span>
                          </>
                        )}
                      </div>
                      <div
                        role="gridcell"
                        className={cx(classes.cell, classes.num, classes.sizeCell)}
                      >
                        {size ? (
                          <>
                            {size.amount}
                            <span className={classes.unit}>{size.unit}</span>
                          </>
                        ) : (
                          <span className={classes.none}>–</span>
                        )}
                      </div>
                      <div
                        role="gridcell"
                        className={cx(classes.cell, classes.num, classes.timeCell)}
                      >
                        {call.status === 'queued' ? (
                          <span className={classes.none}>–</span>
                        ) : (
                          formatCallTime(duration, labels.units)
                        )}
                      </div>
                      <div role="gridcell" className={cx(classes.cell, classes.track)} aria-hidden>
                        {call.retries?.map((attempt, attemptIndex) => (
                          <span
                            key={`${attempt.start}-${attemptIndex}`}
                            className={classes.attemptBar}
                            style={{
                              insetInlineStart: percent(attempt.start, span),
                              width: percent(attempt.duration, span),
                            }}
                          />
                        ))}
                        <span
                          className={classes.bar}
                          style={{
                            insetInlineStart: percent(call.start, span),
                            width: percent(end - call.start, span),
                          }}
                        >
                          {queued > 0 && (
                            <span
                              className={classes.barQueued}
                              style={{ width: percent(queued, Math.max(duration, 1)) }}
                            />
                          )}
                          {waiting > 0 && (
                            <span
                              className={classes.barWaiting}
                              style={{ width: percent(waiting, Math.max(duration, 1)) }}
                            />
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              body
            )}
          </ScrollArea>
        </div>
        {openCall && (
          <div className={classes.detailPane} onKeyDown={handleDetailKeyDown}>
            <Divider orientation="vertical" className={classes.paneRule} />
            <ToolCallLogDetail
              key={openCall.id}
              call={openCall}
              agentName={agentName(openCall) || undefined}
              now={runNow}
              tab={tab}
              onTabChange={setTab}
              onClose={closeDetails}
              labels={labels}
              highlighter={highlighter}
            />
          </div>
        )}
      </div>

      <Divider className={classes.rule} />

      <div className={classes.foot}>
        <VisuallyHidden role="status">
          {loading || error
            ? ''
            : `${labels.calls(visible.length, calls.length)}, ${labels.failed(shownFailed)}`}
        </VisuallyHidden>
        <p className={classes.summary} hidden={loading || !!error}>
          <span className={classes.stat}>
            <IconArrowsExchange size={14} className={classes.statIcon} aria-hidden />
            <span>{labels.calls(visible.length, calls.length)}</span>
          </span>
          <span className={classes.stat} data-failed={shownFailed > 0 || undefined}>
            <IconCircleX size={14} className={classes.statIcon} aria-hidden />
            <span>{labels.failed(shownFailed)}</span>
          </span>
          {showsLlm && (
            <span className={classes.stat} data-stat="tokens">
              <IconDatabase size={14} className={classes.statIcon} aria-hidden />
              <span>{labels.tokens(formatTokenTotal(shownTokens))}</span>
            </span>
          )}
          <span className={classes.stat}>
            <IconClock size={14} className={classes.statIcon} aria-hidden />
            <VisuallyHidden>{labels.duration}</VisuallyHidden>
            <span>{formatCallTime(calls.length === 0 ? 0 : span, labels.units)}</span>
          </span>
        </p>
        {live && (
          <StatusBadge
            status="running"
            label={labels.live}
            size="xs"
            className={classes.liveBadge}
          />
        )}
      </div>
    </Box>
  );
});

ToolCallLog.displayName = 'ToolCallLog';
