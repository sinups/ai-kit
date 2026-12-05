import React, { Fragment, memo, useCallback, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  EmptyState,
  Paper,
  RingProgress,
  Skeleton,
  Text,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import { IconRobot, IconSparkles } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import {
  AgentTree,
  DEFAULT_AGENT_TREE_LABELS,
  type AgentTreeLabels,
} from '../tasks/AgentTree/AgentTree';
import { TaskElapsed } from '../tasks/TaskMeta';
import { TaskStatusPill, type TaskStatusPillLabels } from '../tasks/TaskStatusPill/TaskStatusPill';
import {
  DEFAULT_BACKGROUND_TASK_LABELS,
  getTaskStatusLabel,
  getTaskUiStatus,
  toTimestamp,
} from '../tasks/task-utils';
import type { BackgroundTask, BackgroundTaskLabels } from '../tasks/types';
import { cx } from '../utils/cx';
import {
  DEFAULT_AGENT_FLEET_LABELS,
  defaultFormatFleetCost,
  getBranchPhrase,
  getBranchShift,
  getSettledShare,
  layoutFleetLinks,
  resolveOpenId,
  summarizeBranch,
  summarizeFleet,
  toTreeTasks,
  type AgentFleetAgent,
  type AgentFleetLabels,
  type FleetLinkLayout,
  type FleetRect,
  type NeedsAttention,
} from './agent-fleet';
import classes from './AgentFleet.module.css';

export type AgentFleetTreeLabels = Partial<
  BackgroundTaskLabels & AgentTreeLabels & TaskStatusPillLabels
>;

export interface AgentFleetProps {
  /** Lead agents in the order of the column, each with its sub-agents in `children`; pass the whole fleet again whenever something changes */
  agents: AgentFleetAgent[];
  /** Controlled id of the lead agent whose tree is open; `null` folds them all */
  openId?: string | null;
  /** Id of the lead agent open at first in uncontrolled mode; the first agent by default, `null` for none */
  defaultOpenId?: string | null;
  /** Called with the id of the agent that was opened, or `null` when the open one was folded with a second click */
  onOpenChange?: (openId: string | null) => void;
  /** Returns `true` for an agent that waits for a person; it reads `Needs you`, leads the phrase on its lead card and is counted in the header */
  needsAttention?: NeedsAttention;
  /** Id of the selected sub-agent in the open tree */
  selectedId?: string | null;
  /** Called when a sub-agent of the open tree is clicked or chosen with Enter, with the lead agent it belongs to */
  onSelect?: (agent: AgentFleetAgent, lead: AgentFleetAgent) => void;
  /** Heading of the fleet, `labels.title` (`Fleet`) by default */
  title?: React.ReactNode;
  /** Formats every cost, US dollars by default */
  formatCost?: (amount: number) => string;
  /** Shows placeholder cards while the fleet loads */
  loading?: boolean;
  /** Message shown instead of the cards when the fleet could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels of the fleet */
  labels?: Partial<AgentFleetLabels>;
  /** Overrides of the labels of the open `AgentTree` and the header `TaskStatusPill`: status words, `expand`, `collapse`, `tokens`, `pillRunning` */
  treeLabels?: AgentFleetTreeLabels;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

interface FleetLayout {
  shift: number;
  links: FleetLinkLayout | null;
}

const SKELETON_CARDS = 3;
const EMPTY_LAYOUT: FleetLayout = { shift: 0, links: null };

function indexBranches(agents: readonly AgentFleetAgent[]) {
  const index = new Map<string, { agent: AgentFleetAgent; lead: AgentFleetAgent }>();
  const visit = (agent: AgentFleetAgent, lead: AgentFleetAgent) => {
    index.set(agent.id, { agent, lead });
    agent.children?.forEach((child) => visit(child, lead));
  };
  agents.forEach((lead) => lead.children?.forEach((child) => visit(child, lead)));
  return index;
}

function offsetRect(element: HTMLElement): FleetRect {
  return {
    left: element.offsetLeft,
    top: element.offsetTop,
    width: element.offsetWidth,
    height: element.offsetHeight,
  };
}

function sameLayout(a: FleetLayout, b: FleetLayout) {
  return (
    Math.abs(a.shift - b.shift) < 0.5 &&
    a.links?.path === b.links?.path &&
    a.links?.start.x === b.links?.start.x &&
    a.links?.start.y === b.links?.start.y
  );
}

function measureFleet(body: HTMLElement, card: HTMLElement, branch: HTMLElement): FleetLayout {
  const cardBox = offsetRect(card);
  const branchBox = offsetRect(branch);
  const side =
    branchBox.left >= cardBox.left + cardBox.width - 1
      ? 'end'
      : branchBox.left + branchBox.width <= cardBox.left + 1
        ? 'start'
        : 'below';
  let columnBottom = 0;
  body.querySelectorAll<HTMLElement>('[data-agent-fleet-card]').forEach((element) => {
    columnBottom = Math.max(columnBottom, element.offsetTop + element.offsetHeight);
  });
  const shift =
    side === 'below'
      ? 0
      : getBranchShift(
          cardBox.top + cardBox.height / 2,
          branchBox.top,
          branchBox.height,
          columnBottom
        );
  const frame = branch.getBoundingClientRect();
  const nodes: FleetRect[] = [];
  branch.querySelectorAll<HTMLElement>('[role="tree"] > [role="treeitem"]').forEach((item) => {
    const node = item.firstElementChild;
    if (!(node instanceof HTMLElement)) {
      return;
    }
    const box = node.getBoundingClientRect();
    nodes.push({
      left: branchBox.left + box.left - frame.left,
      top: branchBox.top + shift + box.top - frame.top,
      width: box.width,
      height: box.height,
    });
  });
  return { shift, links: layoutFleetLinks(cardBox, nodes, side) };
}

/** Several lead agents side by side as cards with model, status, task, cost and time; a click opens that agent's sub-agent tree beside the column */
export const AgentFleet = memo(function AgentFleet({
  agents,
  openId: openIdProp,
  defaultOpenId,
  onOpenChange,
  needsAttention,
  selectedId,
  onSelect,
  title,
  formatCost = defaultFormatFleetCost,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  treeLabels,
  className,
  style,
}: AgentFleetProps) {
  const labels = { ...DEFAULT_AGENT_FLEET_LABELS, ...labelsProp };
  const taskLabels = {
    ...DEFAULT_BACKGROUND_TASK_LABELS,
    ...DEFAULT_AGENT_TREE_LABELS,
    ...treeLabels,
  };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const [rawOpenId, setOpenId] = useUncontrolled<string | null | undefined>({
    value: openIdProp,
    defaultValue: defaultOpenId,
    finalValue: undefined,
    onChange: (value) => onOpenChange?.(value ?? null),
  });
  const openId = resolveOpenId(agents, rawOpenId);
  const openAgent = agents.find((agent) => agent.id === openId);
  const branchId = `${baseId}-tree`;
  const bodyRef = useRef<HTMLDivElement>(null);
  const branchRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const [layout, setLayout] = useState<FleetLayout>(EMPTY_LAYOUT);
  const fleet = useMemo(() => summarizeFleet(agents, needsAttention), [agents, needsAttention]);
  const branches = useMemo(() => indexBranches(agents), [agents]);
  const treeTasks = useMemo(() => toTreeTasks(openAgent?.children), [openAgent]);
  const ready = !loading && !error && agents.length > 0;

  const measure = useCallback(() => {
    const body = bodyRef.current;
    const branch = branchRef.current;
    const card = openId ? cardRefs.current.get(openId) : undefined;
    const next = body && branch && card ? measureFleet(body, card, branch) : EMPTY_LAYOUT;
    setLayout((current) => (sameLayout(current, next) ? current : next));
  }, [openId]);

  useIsomorphicEffect(() => {
    measure();
    const body = bodyRef.current;
    const branch = branchRef.current;
    if (!body || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(() => measure());
    observer.observe(body);
    if (branch) {
      observer.observe(branch);
    }
    return () => observer.disconnect();
  }, [measure, agents, treeTasks, ready]);

  const toggle = (agent: AgentFleetAgent) => {
    setOpenId(agent.id === openId ? null : agent.id);
  };

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    agent: AgentFleetAgent
  ) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle(agent);
      return;
    }
    const cards = Array.from(
      bodyRef.current?.querySelectorAll<HTMLElement>('[data-agent-fleet-card]') ?? []
    );
    const index = cards.indexOf(event.currentTarget);
    const target =
      event.key === 'ArrowDown'
        ? cards[Math.min(cards.length - 1, index + 1)]
        : event.key === 'ArrowUp'
          ? cards[Math.max(0, index - 1)]
          : event.key === 'Home'
            ? cards[0]
            : event.key === 'End'
              ? cards[cards.length - 1]
              : undefined;
    if (target) {
      event.preventDefault();
      target.focus();
    }
  };

  const renderCard = (agent: AgentFleetAgent) => {
    const branch = summarizeBranch(agent, needsAttention);
    const attention = needsAttention?.(agent) ?? false;
    const statusLabel = attention
      ? taskLabels.statusNeedsAttention
      : getTaskStatusLabel(agent.status, taskLabels);
    const isOpen = agent.id === openId;
    const timed = toTimestamp(agent.startedAt) !== undefined;
    const cost = branch.cost === undefined ? undefined : formatCost(branch.cost);
    const phrase = getBranchPhrase(branch, labels);
    const share = getSettledShare(branch);

    return (
      <Paper
        variant="card"
        role="button"
        tabIndex={0}
        ref={(element: HTMLDivElement | null) => {
          if (element) {
            cardRefs.current.set(agent.id, element);
          } else {
            cardRefs.current.delete(agent.id);
          }
        }}
        className={classes.card}
        aria-expanded={isOpen}
        aria-controls={isOpen ? branchId : undefined}
        data-agent-fleet-card
        data-status={attention ? 'attention' : agent.status}
        data-open={isOpen || undefined}
        data-dimmed={(openId !== null && !isOpen) || undefined}
        data-inactive={agent.status === 'queued' || agent.status === 'cancelled' || undefined}
        onClick={() => toggle(agent)}
        onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => handleCardKeyDown(event, agent)}
      >
        <span className={classes.top}>
          <ThemeIcon variant="tile" className={classes.avatar} aria-hidden>
            {agent.icon ?? <IconRobot />}
          </ThemeIcon>
          <span className={classes.who}>
            <span className={classes.name} title={agent.title} dir="auto">
              {agent.title}
            </span>
            {agent.model && (
              <span className={classes.model} title={agent.model} dir="auto">
                {agent.model}
              </span>
            )}
          </span>
          <StatusBadge
            size="xs"
            status={attention ? 'warning' : getTaskUiStatus(agent.status)}
            label={statusLabel}
            className={classes.status}
          />
        </span>
        <span className={classes.task} title={agent.description} dir="auto">
          {agent.description}
        </span>
        <span className={classes.foot}>
          <span className={classes.say} data-kind={branch.phrase}>
            {branch.total > 0 && (
              <RingProgress
                size={12}
                thickness={2}
                sections={[{ value: share * 100, color: 'var(--agent-fleet-ring-color)' }]}
                rootColor="var(--agent-fleet-ring-track)"
                className={classes.ring}
                aria-hidden
              />
            )}
            <span className={classes.phrase}>{phrase}</span>
          </span>
          {(cost || timed) && (
            <span className={classes.meta}>
              {cost && (
                <span className={classes.cost} title={labels.branchCost}>
                  {cost}
                </span>
              )}
              {cost && timed && (
                <span className={classes.separator} aria-hidden>
                  {' · '}
                </span>
              )}
              {timed && (
                <span className={classes.time}>
                  <TaskElapsed task={agent} />
                </span>
              )}
            </span>
          )}
        </span>
      </Paper>
    );
  };

  const renderBranch = (agent: AgentFleetAgent) => (
    <div
      key={`branch-${agent.id}`}
      id={branchId}
      ref={branchRef}
      className={classes.branch}
      role="region"
      aria-label={labels.subAgentsOf(agent.title)}
      style={{ '--agent-fleet-shift': `${layout.shift}px` } as React.CSSProperties}
    >
      {treeTasks.length > 0 ? (
        <AgentTree
          tasks={treeTasks}
          selectedId={selectedId}
          needsAttention={needsAttention}
          onSelect={(task: BackgroundTask) => {
            const entry = branches.get(task.id);
            if (entry) {
              onSelect?.(entry.agent, entry.lead);
            }
          }}
          renderMeta={(task: BackgroundTask) => {
            const cost = branches.get(task.id)?.agent.cost;
            return cost === undefined ? undefined : formatCost(cost);
          }}
          labels={{ ...treeLabels, subtasks: labels.subAgentsOf(agent.title) }}
          className={classes.tree}
        />
      ) : (
        <Text size="xs" className={classes.noTree}>
          {labels.noSubAgents}
        </Text>
      )}
    </div>
  );

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.body} aria-label={labels.loading} aria-busy role="group">
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <Paper variant="card" key={index} className={classes.card} data-skeleton>
              <span className={classes.top}>
                <Skeleton className={classes.skeletonTile} />
                <span className={classes.who}>
                  <Skeleton className={classes.skeletonLine} />
                  <Skeleton className={classes.skeletonLine} data-short />
                </span>
              </span>
              <Skeleton className={classes.skeletonLine} data-wide />
              <span className={classes.skeletonFoot}>
                <Skeleton className={classes.skeletonLine} />
                <Skeleton className={classes.skeletonLine} />
              </span>
            </Paper>
          ))}
        </div>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (agents.length === 0) {
      return (
        <Paper variant="card" className={classes.notice}>
          <EmptyState
            className={classes.empty}
            icon={<IconSparkles />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </Paper>
      );
    }
    return (
      <div
        ref={bodyRef}
        className={classes.body}
        data-open={openId !== null || undefined}
        style={{ '--agent-fleet-count': agents.length } as React.CSSProperties}
      >
        {agents.map((agent) => (
          <Fragment key={agent.id}>
            {renderCard(agent)}
            {agent.id === openId && renderBranch(agent)}
          </Fragment>
        ))}
        {layout.links && (
          <svg className={classes.links} aria-hidden focusable="false">
            <path
              key={`${openId}-path`}
              className={classes.link}
              d={layout.links.path}
              pathLength={1}
            />
            <circle
              key={`${openId}-dot`}
              className={classes.dot}
              cx={layout.links.start.x}
              cy={layout.links.start.y}
              r={3.25}
            />
          </svg>
        )}
      </div>
    );
  };

  return (
    <Box
      component="section"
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
            <span className={classes.counts} aria-live="polite">
              <span>{labels.fleetCount(fleet.agents, fleet.subAgents)}</span>
              {fleet.running > 0 && (
                <span className={classes.running}>{labels.runningCount(fleet.running)}</span>
              )}
              {fleet.attention > 0 && (
                <span className={classes.attention}>{labels.needsYou(fleet.attention)}</span>
              )}
            </span>
            <TaskStatusPill
              tasks={agents}
              labels={{ pillName: labels.title, ...treeLabels }}
              className={classes.pill}
            />
            {fleet.cost !== undefined && (
              <span className={classes.total}>
                <VisuallyHidden component="span">{`${labels.totalCost} `}</VisuallyHidden>
                {formatCost(fleet.cost)}
              </span>
            )}
          </span>
        )}
      </div>
      {renderBody()}
    </Box>
  );
});

AgentFleet.displayName = 'AgentFleet';
