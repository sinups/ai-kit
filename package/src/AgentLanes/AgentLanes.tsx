import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Divider,
  EmptyState,
  Paper,
  Popover,
  Skeleton,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconAlertTriangleFilled, IconArrowRight, IconSparkles } from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { useAnimationTime } from '../hooks/use-animation-clock';
import { cx } from '../utils/cx';
import { formatDuration as formatKitDuration } from '../utils/format-elapsed';
import {
  getLaneTicks,
  handoffPath,
  layoutLanes,
  mergeAgentLanesLabels,
  normalizeRange,
  toEpoch,
  type AgentLane,
  type AgentLaneBlock,
  type AgentLaneDecision,
  type AgentLaneRow,
  type AgentLanesLabelOverrides,
  type AgentLaneTask,
} from './agent-lanes';
import classes from './AgentLanes.module.css';

export interface AgentLanesProps {
  /** One lane per agent, top to bottom */
  agents: AgentLane[];
  /** Blocks of work; a task without `end` that runs or waits grows into now */
  tasks: AgentLaneTask[];
  /** How much time the lanes show, in ms; `1800000` (30 minutes) by default */
  range?: number;
  /** Clock of the lanes, epoch ms or a `Date`, for a replay or a demo; without it the lanes follow real time every second */
  now?: number | Date;
  /** Called when a person approves a `waiting` task; the block turns `running` at once, then follows `tasks` */
  onApprove?: (task: AgentLaneTask) => void;
  /** Called when a person rejects a `waiting` task; the block turns `cancelled` at once, then follows `tasks` */
  onReject?: (task: AgentLaneTask) => void;
  /** Adds Open to the details of a block that does not wait, for example to show the run of the task */
  onOpenTask?: (task: AgentLaneTask) => void;
  /** Id of the task whose details or decision are open, when controlled */
  openTaskId?: string | null;
  /** Id of the task whose details or decision are open, when uncontrolled */
  defaultOpenTaskId?: string | null;
  /** Called when the details or the decision of a task open, with the task, or close */
  onOpenTaskChange?: (id: string | null, task?: AgentLaneTask) => void;
  /** Heading, `labels.title` by default */
  title?: React.ReactNode;
  /** Shows placeholder lanes while the agents load */
  loading?: boolean;
  /** Message shown instead of the lanes when they could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Formats every duration, `11m`, `1h 5m`, `45s` by default */
  formatDuration?: (ms: number) => string;
  /** Overrides of the default English labels; `status` merges word by word */
  labels?: AgentLanesLabelOverrides;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_LANES = 3;
const MAX_TOOLS = 3;
const REOPEN_GUARD_MS = 400;

const AVATAR_SIZE = 'var(--ae-agent-lanes-avatar-size, 1.5rem)';

const TILE_VARS = () => ({
  root: {
    '--ti-size': AVATAR_SIZE,
  },
});

const AVATAR_STYLE = { '--avatar-size': AVATAR_SIZE } as React.CSSProperties;

function useLanesTime(nowProp: number | Date | undefined): number {
  const controlled = toEpoch(nowProp);
  const wall = useAnimationTime({
    intervalMs: 1000,
    active: controlled === undefined,
    respectReducedMotion: false,
  });
  return controlled ?? wall;
}

/** Live timeline of a team of agents: one lane per agent with its state and model, tasks as blocks that grow into now, hand-offs as curves and approvals on the block */
export const AgentLanes = memo(function AgentLanes({
  agents,
  tasks,
  range: rangeProp,
  now: nowProp,
  onApprove,
  onReject,
  onOpenTask,
  openTaskId,
  defaultOpenTaskId,
  onOpenTaskChange,
  title,
  loading = false,
  error,
  onRetry,
  formatDuration = formatKitDuration,
  labels: labelsProp,
  className,
  style,
}: AgentLanesProps) {
  const labels = mergeAgentLanesLabels(labelsProp);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const range = normalizeRange(rangeProp);
  const now = useLanesTime(nowProp);
  const [decisions, setDecisions] = useState<Record<string, AgentLaneDecision>>({});
  const [decidedAt, setDecidedAt] = useState<Record<string, number>>({});
  const [openId, setOpenIdState] = useUncontrolled<string | null>({
    value: openTaskId,
    defaultValue: defaultOpenTaskId,
    finalValue: null,
  });
  const blockRefs = useRef(new Map<string, HTMLButtonElement>());
  const closedAt = useRef<{ id: string; at: number } | null>(null);
  const initialIds = useRef<Set<string> | null>(null);

  const layout = useMemo(
    () => layoutLanes(agents, tasks, { now, range, decisions, decidedAt }),
    [agents, tasks, now, range, decisions, decidedAt]
  );
  const ticks = useMemo(() => getLaneTicks(range), [range]);

  useEffect(() => {
    const prune = <T,>(current: Record<string, T>) => {
      const settled = Object.keys(current).filter(
        (id) => !tasks.some((task) => task.id === id && task.status === 'waiting')
      );
      if (settled.length === 0) {
        return current;
      }
      const next = { ...current };
      settled.forEach((id) => delete next[id]);
      return next;
    };
    setDecisions(prune);
    setDecidedAt(prune);
  }, [tasks]);
  const ready = !loading && !error && agents.length > 0;

  if (initialIds.current === null && ready) {
    initialIds.current = new Set(tasks.map((task) => task.id));
  }

  const findTask = (id: string | null) => (id ? tasks.find((task) => task.id === id) : undefined);

  const setOpenId = (id: string | null) => {
    setOpenIdState(id);
    onOpenTaskChange?.(id, findTask(id));
  };

  const close = (id: string, refocus: boolean) => {
    closedAt.current = { id, at: Date.now() };
    setOpenId(null);
    if (refocus) {
      blockRefs.current.get(id)?.focus();
    }
  };

  const toggle = (id: string) => {
    const recent = closedAt.current;
    if (recent && recent.id === id && Date.now() - recent.at < REOPEN_GUARD_MS) {
      closedAt.current = null;
      return;
    }
    setOpenId(openId === id ? null : id);
  };

  const decide = (task: AgentLaneTask, decision: AgentLaneDecision) => {
    setDecisions((current) => ({ ...current, [task.id]: decision }));
    setDecidedAt((current) => ({ ...current, [task.id]: now }));
    close(task.id, true);
    if (decision === 'approved') {
      onApprove?.(task);
    } else {
      onReject?.(task);
    }
  };

  const agentName = (id: string) => agents.find((agent) => agent.id === id)?.name ?? id;

  const renderTile = (agent: AgentLane) =>
    agent.icon ? (
      <ThemeIcon variant="tile" vars={TILE_VARS} className={classes.tile} aria-hidden>
        {agent.icon}
      </ThemeIcon>
    ) : (
      <AgentAvatar
        agent={{ name: agent.name, color: agent.color }}
        size={24}
        className={classes.avatar}
        style={AVATAR_STYLE}
      />
    );

  const renderDetails = (row: AgentLaneRow, block: AgentLaneBlock) => {
    const { task, status } = block;
    const nameId = `${baseId}-tip-${task.id}`;
    const target = task.handoffTo ? tasks.find((item) => item.id === task.handoffTo) : undefined;
    return (
      <Popover.Dropdown id={`${baseId}-pop-${task.id}`} role="dialog" aria-labelledby={nameId}>
        <div className={classes.tip}>
          <div id={nameId} className={classes.tipHead} tabIndex={-1} data-autofocus>
            <span className={classes.tipName} dir="auto">
              {row.agent.name}
            </span>
            <span className={classes.tipMeta}>
              {[labels.status[status], formatDuration(block.duration)].filter(Boolean).join(' · ')}
            </span>
          </div>
          <div className={classes.tipTitle} dir="auto">
            {task.title}
          </div>
          {task.summary && task.summary.length > 0 && (
            <ul className={classes.tipList}>
              {task.summary.map((point, index) => (
                <li key={index} dir="auto">
                  {point}
                </li>
              ))}
            </ul>
          )}
          {target && (
            <div className={classes.tipHandoff}>
              <IconArrowRight size={12} aria-hidden />
              <span dir="auto">{labels.handoff(agentName(target.agentId))}</span>
            </div>
          )}
          {onOpenTask && (
            <div className={classes.actions}>
              <Button
                size="xs"
                variant="default"
                onClick={() => {
                  close(task.id, false);
                  onOpenTask(task);
                }}
              >
                {labels.open}
              </Button>
            </div>
          )}
        </div>
      </Popover.Dropdown>
    );
  };

  const renderDecision = (block: AgentLaneBlock) => {
    const { task } = block;
    const textId = `${baseId}-ask-${task.id}`;
    return (
      <Popover.Dropdown
        id={`${baseId}-pop-${task.id}`}
        role="dialog"
        aria-label={labels.decide(task.title)}
        aria-describedby={task.ask ? textId : undefined}
      >
        <div className={classes.ask}>
          <div className={classes.askTitle} dir="auto">
            {task.title}
          </div>
          {task.ask && (
            <div id={textId} className={classes.askText} dir="auto">
              {task.ask}
            </div>
          )}
          <div className={classes.actions}>
            <Button size="sm" variant="default" onClick={() => decide(task, 'rejected')}>
              {labels.reject}
            </Button>
            <Button size="sm" data-autofocus onClick={() => decide(task, 'approved')}>
              {labels.approve}
            </Button>
          </div>
        </div>
      </Popover.Dropdown>
    );
  };

  const renderTask = (row: AgentLaneRow, block: AgentLaneBlock) => {
    const { task, status } = block;
    const isOpen = openId === task.id;
    const waiting = status === 'waiting';
    const hasActions = waiting || !!onOpenTask;
    const tools = (task.tools ?? []).slice(0, MAX_TOOLS);
    const duration = formatDuration(block.duration);
    return (
      <li
        key={task.id}
        className={classes.slot}
        style={
          {
            '--lane-s': block.offset,
            '--lane-w': block.extent,
          } as React.CSSProperties
        }
      >
        <Popover
          opened={isOpen}
          onChange={(opened) => {
            if (!opened && isOpen) {
              close(task.id, false);
            }
          }}
          position={waiting ? 'bottom-end' : 'bottom-start'}
          offset={6}
          width={waiting ? 296 : 248}
          withRoles={false}
          trapFocus={hasActions}
          returnFocus={hasActions}
          closeOnEscape
        >
          <Popover.Target>
            <button
              type="button"
              ref={(node) => {
                if (node) {
                  blockRefs.current.set(task.id, node);
                } else {
                  blockRefs.current.delete(task.id);
                }
              }}
              className={classes.block}
              data-status={status}
              data-open={isOpen || undefined}
              data-clipped={block.clipped || undefined}
              data-enter={
                (initialIds.current !== null && !initialIds.current.has(task.id)) || undefined
              }
              title={task.title}
              aria-label={labels.taskName(
                row.agent.name,
                task.title,
                labels.status[status],
                duration
              )}
              aria-haspopup="dialog"
              aria-expanded={isOpen}
              aria-controls={isOpen ? `${baseId}-pop-${task.id}` : undefined}
              onClick={() => toggle(task.id)}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && isOpen) {
                  event.preventDefault();
                  close(task.id, true);
                }
              }}
            >
              {tools.length > 0 && (
                <span className={classes.tools} aria-hidden>
                  {tools.map((tool, index) => (
                    <span key={index} className={classes.tool}>
                      {tool}
                    </span>
                  ))}
                </span>
              )}
              <span className={classes.label} dir="auto">
                {task.title}
              </span>
              {waiting && (
                <span className={classes.flag} aria-hidden>
                  <IconAlertTriangleFilled size={12} className={classes.flagIcon} />
                  <span className={classes.flagText}>{labels.waiting}</span>
                </span>
              )}
            </button>
          </Popover.Target>
          {isOpen && (waiting ? renderDecision(block) : renderDetails(row, block))}
        </Popover>
      </li>
    );
  };

  const renderAgent = (row: AgentLaneRow) => {
    const stateWord =
      row.state === 'waiting' ? labels.waiting : row.state === 'idle' ? labels.idle : undefined;
    return (
      <div key={row.agent.id} className={classes.agent} data-state={row.state}>
        {renderTile(row.agent)}
        <span className={classes.who}>
          <span className={classes.nameLine}>
            <span className={classes.name} title={row.agent.name} dir="auto">
              {row.agent.name}
            </span>
            <span className={classes.state} data-show={stateWord ? true : undefined}>
              <span className={classes.stateInner}>
                <StatusBadge
                  size="xs"
                  status={row.state === 'waiting' ? 'warning' : 'idle'}
                  label={stateWord ?? labels.idle}
                  withIcon={false}
                />
              </span>
            </span>
          </span>
          {row.agent.model && (
            <span className={classes.model} title={row.agent.model} dir="auto">
              {row.agent.model}
            </span>
          )}
        </span>
      </div>
    );
  };

  const renderLanes = () => {
    const count = layout.rows.length;
    return (
      <div className={classes.body} style={{ '--lanes-count': count } as React.CSSProperties}>
        <div className={classes.agents} aria-hidden>
          {layout.rows.map(renderAgent)}
        </div>
        <div className={classes.track}>
          <div className={classes.grid} aria-hidden>
            {ticks.map((ago, index) => (
              <span
                key={ago}
                className={classes.tick}
                data-odd={(ticks.length - 1 - index) % 2 === 0 || undefined}
                style={{ '--lane-x': 1 - ago / range } as React.CSSProperties}
              >
                <span className={classes.tickLabel}>{labels.tick(formatDuration(ago))}</span>
              </span>
            ))}
            <span className={classes.now}>{labels.now}</span>
          </div>
          <div className={classes.clip}>
            {layout.handoffs.length > 0 && (
              <svg
                className={classes.curves}
                viewBox={`0 0 1000 ${count * 100}`}
                preserveAspectRatio="none"
                aria-hidden
              >
                {layout.handoffs.map((handoff) => (
                  <path
                    key={handoff.id}
                    d={handoffPath(handoff, 100)}
                    data-live={handoff.live || undefined}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
            )}
            {layout.rows.map((row) => (
              <ul
                key={row.agent.id}
                className={classes.lane}
                aria-label={labels.lane(
                  row.agent.name,
                  row.agent.model,
                  row.state === 'waiting'
                    ? labels.waiting
                    : row.state === 'idle'
                      ? labels.idle
                      : undefined
                )}
              >
                {row.blocks.map((block) => renderTask(row, block))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.skeletons} role="status" aria-busy aria-label={labels.loading}>
          {Array.from({ length: SKELETON_LANES }, (_, index) => (
            <div key={index} className={classes.skeletonLane}>
              <Skeleton className={classes.skeletonName} />
              <Skeleton
                className={classes.skeletonBlock}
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
    if (agents.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconSparkles />}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      );
    }
    return renderLanes();
  };

  return (
    <Paper
      variant="card"
      component="section"
      radius="var(--ae-agent-lanes-radius, var(--ae-tool-radius))"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <div className={classes.header}>
        <IconSparkles size={16} className={classes.mark} aria-hidden />
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {ready && (
          <span className={classes.summary}>
            {layout.running > 0 && (
              <span className={classes.count} data-kind="running">
                {labels.running(layout.running)}
              </span>
            )}
            {layout.waiting > 0 && (
              <span className={classes.count} data-kind="waiting">
                {labels.needsYou(layout.waiting)}
              </span>
            )}
          </span>
        )}
        <Badge size="sm" variant="light" color="gray" className={classes.window}>
          {labels.window(formatDuration(range))}
        </Badge>
      </div>
      <Divider />
      {renderBody()}
      {ready && (
        <VisuallyHidden role="status" aria-live="polite">
          {labels.announce(layout.waiting)}
        </VisuallyHidden>
      )}
    </Paper>
  );
});

AgentLanes.displayName = 'AgentLanes';
