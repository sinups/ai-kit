import React, { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  Divider,
  EmptyState,
  Paper,
  Pill,
  Progress,
  Skeleton,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useInterval, useUncontrolled } from '@mantine/hooks';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconInfoCircle,
  IconListSearch,
  IconSparkles,
} from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { toDate } from '../sessions/format-relative-time';
import type { SessionDate } from '../sessions/types';
import { cx } from '../utils/cx';
import {
  agentName,
  countBySeverity,
  DEFAULT_FINDINGS_FEED_LABELS,
  findingLocation,
  formatFindingAge,
  getAgentChecks,
  getAgentProgress,
  getAgentStatus,
  sortFindings,
  sumChecks,
  type Finding,
  type FindingSeverity,
  type FindingsAgent,
  type FindingsFeedLabels,
} from './findings-feed';
import classes from './FindingsFeed.module.css';

export interface FindingsFeedProps {
  /** One row each: who checks, what it is doing now and how many of its checks are done */
  agents: FindingsAgent[];
  /** What the agents found, in any order; the newest come first and new ids slide into the feed */
  findings: Finding[];
  /** Heading of the feed; `labels.title` by default */
  title?: React.ReactNode;
  /** Most findings the feed shows at once; it grows to that height as they come in, `4` by default */
  rows?: number;
  /** Controlled id of the agent whose findings are shown, `null` for all agents */
  filter?: string | null;
  /** Id of the agent whose findings are shown in uncontrolled mode */
  defaultFilter?: string | null;
  /** Called when an agent row is toggled, with its id or `null` */
  onFilterChange?: (agentId: string | null) => void;
  /** Makes every finding a button that calls this with the finding */
  onOpen?: (finding: Finding) => void;
  /** Reference time of the ages; the current time, refreshed every second, by default */
  now?: SessionDate;
  /** Formats the age of a finding instead of `now`, `45s`, `2m` */
  formatTime?: (at: Date, now: Date) => string;
  /** Shows placeholder rows while the agents load */
  loading?: boolean;
  /** Message shown instead of the agents and the feed when they could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<FindingsFeedLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 3;
const TICK = 1000;

const SEVERITY_ICON: Record<FindingSeverity, typeof IconAlertCircle> = {
  critical: IconAlertCircle,
  warning: IconAlertTriangle,
  note: IconInfoCircle,
};

const TOTAL_STATUS = { critical: 'error', warning: 'warning' } as const;

function isoDate(at: SessionDate): string | undefined {
  const date = toDate(at);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function useChangedSinceMount(value: unknown): boolean {
  const [initial] = useState(value);
  const [changed, setChanged] = useState(false);
  if (!changed && value !== initial) {
    setChanged(true);
  }
  return changed;
}

function Rolling({ value, className }: { value: React.ReactNode; className?: string }) {
  const changed = useChangedSinceMount(value);
  return (
    <span className={className}>
      <span key={String(value)} className={classes.roll} data-changed={changed || undefined}>
        {value}
      </span>
    </span>
  );
}

function SeverityMark({ severity }: { severity: FindingSeverity }) {
  const Icon = SEVERITY_ICON[severity] ?? IconInfoCircle;
  return <Icon className={classes.mark} data-severity={severity} aria-hidden />;
}

interface AgentRowProps {
  agent: FindingsAgent;
  counts: Record<FindingSeverity, number>;
  pressed: boolean;
  dimmed: boolean;
  labels: FindingsFeedLabels;
  onToggle: (id: string) => void;
  buttonRef: (node: HTMLButtonElement | null) => void;
}

const AgentRow = memo(function AgentRow({
  agent,
  counts,
  pressed,
  dimmed,
  labels,
  onToggle,
  buttonRef,
}: AgentRowProps) {
  const name = agentName(agent);
  const status = getAgentStatus(agent);
  const { done, total } = getAgentChecks(agent);
  const stepChanged = useChangedSinceMount(agent.step);

  return (
    <li className={classes.agentItem}>
      <UnstyledButton
        ref={buttonRef}
        className={classes.agent}
        data-status={status}
        data-dim={dimmed || undefined}
        aria-pressed={pressed}
        aria-label={labels.agentSummary({
          name,
          step: agent.step,
          status,
          statusLabel: labels.status[status],
          done,
          total,
          critical: counts.critical,
          warning: counts.warning,
        })}
        title={name}
        onClick={() => onToggle(agent.id)}
      >
        <AgentAvatar agent={agent} size={24} className={classes.avatar} />
        <span className={classes.who} aria-hidden>
          <span className={classes.name} dir="auto">
            {name}
          </span>
          {agent.step && (
            <span className={classes.stepLine}>
              <span
                key={agent.step}
                className={classes.step}
                data-changed={stepChanged || undefined}
                dir="auto"
                title={agent.step}
              >
                {agent.step}
              </span>
            </span>
          )}
        </span>
        <Progress
          value={getAgentProgress(agent)}
          className={classes.track}
          classNames={{ section: classes.fill }}
          aria-hidden
        />
        <span className={classes.count} aria-hidden>
          <Rolling value={done} />/{total}
        </span>
        <span className={classes.found} aria-hidden>
          {(['critical', 'warning'] as const).map((severity) => (
            <span
              key={severity}
              className={classes.foundItem}
              data-severity={severity}
              data-zero={counts[severity] === 0 || undefined}
            >
              <SeverityMark severity={severity} />
              <Rolling value={counts[severity]} className={classes.foundCount} />
            </span>
          ))}
        </span>
      </UnstyledButton>
    </li>
  );
});

/** Several agents checking one thing: a row per agent with its progress and a feed of what they find */
export const FindingsFeed = memo(function FindingsFeed({
  agents,
  findings,
  title,
  rows = 4,
  filter: filterProp,
  defaultFilter,
  onFilterChange,
  onOpen,
  now: nowProp,
  formatTime,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: FindingsFeedProps) {
  const labels = useMemo(() => ({ ...DEFAULT_FINDINGS_FEED_LABELS, ...labelsProp }), [labelsProp]);
  const titleId = useId();
  const feedTitleId = useId();
  const [filterValue, setFilter] = useUncontrolled<string | null>({
    value: filterProp,
    defaultValue: defaultFilter,
    finalValue: null,
    onChange: onFilterChange,
  });
  const [, setTick] = useState(0);
  const live = nowProp === undefined;
  const ticker = useInterval(() => setTick((value) => value + 1), TICK);
  const { start: startTicker, stop: stopTicker } = ticker;
  useEffect(() => {
    if (live) {
      startTicker();
    } else {
      stopTicker();
    }
    return stopTicker;
  }, [live, startTicker, stopTicker]);
  const initialIds = useRef<Set<string> | null>(null);
  const agentButtons = useRef(new Map<string, HTMLButtonElement>());
  const buttonRefs = useRef(new Map<string, (node: HTMLButtonElement | null) => void>());
  const countsCache = useRef(new Map<string, Record<FindingSeverity, number>>());

  if (initialIds.current === null && !loading) {
    initialIds.current = new Set(findings.map((finding) => finding.id));
  }

  const agentById = new Map(agents.map((agent) => [agent.id, agent]));
  const filterAgent = filterValue ? agentById.get(filterValue) : undefined;
  const filter = filterAgent ? filterAgent.id : null;
  const sorted = sortFindings(findings);
  const visible = filter ? sorted.filter((finding) => finding.agentId === filter) : sorted;
  const limit = Math.max(1, Math.floor(rows) || 1);
  const shown = visible.slice(0, limit + 1);
  const totals = countBySeverity(findings);
  const checks = sumChecks(agents);
  const nowDate = toDate(nowProp ?? new Date());
  const newest = sorted[0];
  const announced = newest && !initialIds.current?.has(newest.id) ? newest : undefined;

  const toggleLatest = useRef((_id: string) => {});
  toggleLatest.current = (id: string) => setFilter(filter === id ? null : id);
  const toggle = useCallback((id: string) => toggleLatest.current(id), []);

  const agentCounts = useMemo(() => {
    const next = new Map<string, Record<FindingSeverity, number>>();
    for (const agent of agents) {
      const counts = countBySeverity(findings, agent.id);
      const previous = countsCache.current.get(agent.id);
      const same =
        previous &&
        previous.critical === counts.critical &&
        previous.warning === counts.warning &&
        previous.note === counts.note;
      next.set(agent.id, same ? previous : counts);
    }
    countsCache.current = next;
    return next;
  }, [agents, findings]);

  const refFor = (id: string) => {
    let callback = buttonRefs.current.get(id);
    if (!callback) {
      callback = (node: HTMLButtonElement | null) => {
        if (node) {
          agentButtons.current.set(id, node);
        } else {
          agentButtons.current.delete(id);
        }
      };
      buttonRefs.current.set(id, callback);
    }
    return callback;
  };

  const clearFilter = () => {
    const id = filter;
    setFilter(null);
    if (id) {
      window.requestAnimationFrame(() => agentButtons.current.get(id)?.focus());
    }
  };

  const nameOf = (id: string) => {
    const agent = agentById.get(id);
    return agent ? agentName(agent) : id;
  };

  const ageOf = (at: SessionDate) => {
    const date = toDate(at);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return formatTime ? formatTime(date, nowDate) : formatFindingAge(at, nowDate, labels);
  };

  const renderFinding = (finding: Finding, index: number) => {
    const out = index >= limit;
    const location = findingLocation(finding);
    const who = nameOf(finding.agentId);
    const content = (
      <span className={classes.findingIn}>
        <SeverityMark severity={finding.severity} />
        <span className={classes.findingTitle} dir="auto" title={finding.title}>
          <VisuallyHidden component="span">
            {`${labels.severity[finding.severity] ?? finding.severity}: `}
          </VisuallyHidden>
          {finding.title}
        </span>
        <span className={classes.meta}>
          <span className={classes.metaAgent} dir="auto">
            {who}
          </span>
          {location && (
            <>
              <span className={classes.dot} aria-hidden>
                ·
              </span>
              <code className={classes.location} title={finding.path}>
                {location}
              </code>
            </>
          )}
        </span>
        <time className={classes.time} dateTime={isoDate(finding.at)}>
          {ageOf(finding.at)}
        </time>
      </span>
    );

    return (
      <li
        key={finding.id}
        className={classes.slot}
        data-severity={finding.severity}
        data-fresh={!initialIds.current?.has(finding.id) || undefined}
        data-out={out || undefined}
        aria-hidden={out || undefined}
        inert={out || undefined}
        style={{ '--findings-feed-index': index } as React.CSSProperties}
      >
        {onOpen ? (
          <UnstyledButton className={classes.finding} onClick={() => onOpen(finding)}>
            {content}
          </UnstyledButton>
        ) : (
          <div className={classes.finding}>{content}</div>
        )}
      </li>
    );
  };

  const renderAgents = () => (
    <ul className={classes.agents} aria-label={labels.agents}>
      {agents.map((agent) => (
        <AgentRow
          key={agent.id}
          agent={agent}
          counts={agentCounts.get(agent.id) ?? countBySeverity(findings, agent.id)}
          pressed={filter === agent.id}
          dimmed={filter !== null && filter !== agent.id}
          labels={labels}
          onToggle={toggle}
          buttonRef={refFor(agent.id)}
        />
      ))}
    </ul>
  );

  const renderFeed = () => (
    <>
      <Divider />
      <div className={classes.feedHead}>
        <span id={feedTitleId} className={classes.eyebrow}>
          {labels.latest}
        </span>
        {filterAgent && (
          <Pill
            size="sm"
            withRemoveButton
            onRemove={clearFilter}
            classNames={{ remove: classes.chipRemove }}
            removeButtonProps={{
              'aria-label': labels.clearFilter(agentName(filterAgent)),
              'aria-hidden': false,
              tabIndex: 0,
            }}
            className={classes.chip}
          >
            {agentName(filterAgent)}
          </Pill>
        )}
      </div>
      <div
        className={classes.feed}
        style={
          {
            '--findings-feed-shown': Math.max(1, Math.min(visible.length, limit)),
          } as React.CSSProperties
        }
      >
        {visible.length === 0 ? (
          <p className={classes.none}>
            {filterAgent ? labels.noFindingsFrom(agentName(filterAgent)) : labels.noFindings}
          </p>
        ) : (
          <ul className={classes.list} aria-labelledby={feedTitleId}>
            {shown.map(renderFinding)}
          </ul>
        )}
      </div>
      <VisuallyHidden component="span" aria-live="polite">
        {announced
          ? labels.newFinding(
              announced.title,
              labels.severity[announced.severity] ?? announced.severity,
              nameOf(announced.agentId)
            )
          : ''}
      </VisuallyHidden>
    </>
  );

  const renderBody = () => {
    if (loading) {
      return (
        <ul className={classes.agents} aria-label={labels.loading} aria-busy>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <li key={index} className={classes.agentItem}>
              <div className={classes.agent} data-skeleton>
                <Skeleton className={classes.skeletonAvatar} />
                <span className={classes.who}>
                  <Skeleton className={classes.skeletonLine} />
                  <Skeleton className={classes.skeletonLine} data-short />
                </span>
                <Skeleton className={classes.skeletonTrack} />
              </div>
            </li>
          ))}
        </ul>
      );
    }
    if (error) {
      return (
        <ErrorMessage
          layout="row"
          fullWidth
          message={error}
          onRetry={onRetry}
          className={classes.error}
        />
      );
    }
    if (agents.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconListSearch />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <>
        {renderAgents()}
        {renderFeed()}
      </>
    );
  };

  const withData = !loading && !error && agents.length > 0;

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <Paper variant="card" className={classes.card}>
        <div className={classes.header}>
          <IconSparkles size={16} className={classes.spark} aria-hidden />
          <span id={titleId} className={classes.title}>
            {title ?? labels.title}
          </span>
          {withData && (
            <span className={classes.checks}>{labels.checks(checks.done, checks.total)}</span>
          )}
          {withData && (
            <span className={classes.totals}>
              {(['critical', 'warning'] as const).map((severity) => (
                <StatusBadge
                  key={severity}
                  variant="dot"
                  size="xs"
                  status={totals[severity] > 0 ? TOTAL_STATUS[severity] : 'idle'}
                  label={labels.count(totals[severity], severity)}
                  data-severity={severity}
                  data-zero={totals[severity] === 0 || undefined}
                />
              ))}
            </span>
          )}
          {withData && (
            <span className={classes.totalsShort} aria-hidden>
              {(['critical', 'warning'] as const).map((severity) => (
                <StatusBadge
                  key={severity}
                  variant="dot"
                  size="xs"
                  status={totals[severity] > 0 ? TOTAL_STATUS[severity] : 'idle'}
                  label={String(totals[severity])}
                  data-severity={severity}
                  data-zero={totals[severity] === 0 || undefined}
                />
              ))}
            </span>
          )}
        </div>
        <Divider />
        <div className={classes.body}>{renderBody()}</div>
      </Paper>
    </Box>
  );
});

FindingsFeed.displayName = 'FindingsFeed';
