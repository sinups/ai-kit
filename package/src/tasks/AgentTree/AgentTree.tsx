import React, { memo, useCallback, useId, useMemo, useState } from 'react';
import {
  ActionIcon,
  Box,
  Progress,
  Text,
  Tree,
  useTree,
  VisuallyHidden,
  type MantineColor,
  type RenderTreeNodePayload,
  type TreeNodeData,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconChevronRight } from '@tabler/icons-react';
import { StatusBadge } from '../../primitives/StatusBadge/StatusBadge';
import { StatusMark, type StatusMarkStatus } from '../../primitives/StatusMark/StatusMark';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../../utils/cx';
import { formatTokens } from '../../utils/format-tokens';
import { TaskElapsed, TaskKindIcon } from '../TaskMeta';
import {
  DEFAULT_BACKGROUND_TASK_LABELS,
  getTaskStatusLabel,
  getTaskUiStatus,
  toTimestamp,
} from '../task-utils';
import type { BackgroundTask, BackgroundTaskLabels, BackgroundTaskStatus } from '../types';
import classes from './AgentTree.module.css';

type TreeExpandedState = Record<string, boolean>;

const LEVEL_OFFSET =
  'calc(max(var(--ae-agent-tree-indent-min, var(--ae-agent-tree-indent, var(--mantine-spacing-md))), min(var(--ae-agent-tree-indent, var(--mantine-spacing-md)), (100cqw - var(--ae-agent-tree-node-width, 0px)) / var(--agent-tree-depth, 1))))';

export interface AgentTreeLabels {
  /** Status of a task that waits for a person, `Needs you` by default */
  statusNeedsAttention: string;
  /** Noun after the total in the summary, `tasks` by default */
  summaryTotal: string;
  /** Words after the number of tasks that wait for a person in the summary, `need you` by default */
  summaryNeedsAttention: string;
}

export const DEFAULT_AGENT_TREE_LABELS: AgentTreeLabels = {
  statusNeedsAttention: 'Needs you',
  summaryTotal: 'tasks',
  summaryNeedsAttention: 'need you',
};

export interface AgentTreeProps {
  /** Root tasks with nested `children` */
  tasks: BackgroundTask[];
  /** Id of the selected task */
  selectedId?: string | null;
  /** Called when a node is clicked or chosen with Enter */
  onSelect?: (task: BackgroundTask) => void;
  /** Ids of collapsed nodes when uncontrolled, every node is expanded by default */
  defaultCollapsedIds?: string[];
  /** Ids of collapsed nodes when controlled; pair it with `onCollapsedChange` */
  collapsedIds?: string[];
  /** Called with the ids of collapsed nodes when a node is expanded or collapsed */
  onCollapsedChange?: (collapsedIds: string[]) => void;
  /** Returns `true` for a task that waits for a person; it is shown as `labels.statusNeedsAttention` and counted in the summary */
  needsAttention?: (task: BackgroundTask) => boolean;
  /** Heading above the tree; with it the totals by status are shown next to it */
  title?: React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<BackgroundTaskLabels & AgentTreeLabels>;
  /** Extra text next to the time and counts of a node, for example its cost; `metaPosition` puts it before or after them */
  renderMeta?: (task: BackgroundTask) => React.ReactNode;
  /** Where the text of `renderMeta` stands: `end` after the time and counts (default), `start` before the time, as in `$0.15 · 25s` */
  metaPosition?: 'start' | 'end';
  /** Small icons in front of the last activity of a node, for example the logos of the apps or sources the agent works with; return `null` for none */
  renderActivityIcons?: (task: BackgroundTask) => React.ReactNode;
  /** Icon of a node instead of the icon of its kind, for example the logo of its model; return `undefined` to keep the kind icon */
  renderIcon?: (task: BackgroundTask) => React.ReactNode;
  /** Extra text at the end of the summary next to `title`, for example the total cost */
  summaryMeta?: React.ReactNode;
  /** Token limit of a node, for example the size of the context window of its model; a node with `tokens` then shows a meter `44k / 200k` instead of the token count, filled in `owner.color`, or the `owner.color` of the nearest ancestor that has one (for every descendant, commands included), or the accent. A number applies to every node, a function returns the limit of one node or `undefined` for none */
  tokenLimit?: number | ((task: BackgroundTask) => number | undefined);
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

interface TreeEntry {
  task: BackgroundTask;
  parentId: string | undefined;
  index: number;
  descendants: number;
  failedBelow: boolean;
  level: number;
  meterColor: MantineColor | undefined;
}

type NodeStatus = BackgroundTaskStatus | 'attention';

const MARK_STATUS: Record<NodeStatus, StatusMarkStatus> = {
  queued: 'queued',
  running: 'running',
  completed: 'success',
  failed: 'error',
  cancelled: 'cancelled',
  attention: 'waiting',
};

function isShown(node: React.ReactNode): boolean {
  if (Array.isArray(node)) {
    return node.some(isShown);
  }
  return node !== undefined && node !== null && node !== false && node !== '';
}

function toTreeData(tasks: BackgroundTask[]): TreeNodeData[] {
  return tasks.map((task) => ({
    value: task.id,
    label: task.title,
    children: task.children?.length ? toTreeData(task.children) : undefined,
  }));
}

function indexTree(tasks: BackgroundTask[]): Map<string, TreeEntry> {
  const entries = new Map<string, TreeEntry>();
  const visit = (
    task: BackgroundTask,
    parentId: string | undefined,
    level: number,
    parentColor: MantineColor | undefined
  ): TreeEntry => {
    const entry: TreeEntry = {
      task,
      parentId,
      index: entries.size,
      descendants: 0,
      failedBelow: false,
      level,
      meterColor: task.owner?.color ?? parentColor,
    };
    entries.set(task.id, entry);
    for (const child of task.children ?? []) {
      const nested = visit(child, task.id, level + 1, entry.meterColor);
      entry.descendants += nested.descendants + 1;
      entry.failedBelow ||= nested.failedBelow || child.status === 'failed';
    }
    return entry;
  };
  tasks.forEach((task) => visit(task, undefined, 1, undefined));
  return entries;
}

interface TokenMeter {
  used: number;
  limit: number;
  percent: number;
  full: boolean;
}

function getTokenMeter(
  tokens: number | undefined,
  limit: number | undefined
): TokenMeter | undefined {
  if (
    tokens === undefined ||
    limit === undefined ||
    !Number.isFinite(tokens) ||
    !Number.isFinite(limit) ||
    limit <= 0
  ) {
    return undefined;
  }
  const used = Math.max(0, tokens);
  return { used, limit, percent: Math.min(100, (used / limit) * 100), full: used >= limit };
}

function isIdleTask(task: BackgroundTask): boolean {
  return (
    task.status === 'queued' &&
    ((task.tokens ?? 0) > 0 ||
      (task.toolUses ?? 0) > 0 ||
      toTimestamp(task.startedAt) !== undefined)
  );
}

function syncTreeItem(
  label: HTMLElement | null,
  expanded: boolean | undefined,
  level: number,
  nameId: string,
  detailsId: string
) {
  const item = label?.parentElement;
  if (!item) {
    return;
  }
  if (expanded === undefined) {
    item.removeAttribute('aria-expanded');
  } else {
    item.setAttribute('aria-expanded', String(expanded));
  }
  item.setAttribute('aria-level', String(level));
  item.setAttribute('aria-labelledby', nameId);
  item.setAttribute('aria-describedby', detailsId);
}

function focusTreeItem(item: Element | undefined) {
  if (item instanceof HTMLElement) {
    item.setAttribute('data-focus-ring', 'true');
    item.focus();
  }
}

/** Tree of an agent and its subagents with status, last activity and live elapsed time */
export const AgentTree = memo(function AgentTree({
  tasks,
  selectedId,
  onSelect,
  defaultCollapsedIds,
  collapsedIds,
  onCollapsedChange,
  needsAttention,
  title,
  labels: labelsProp,
  renderMeta,
  metaPosition = 'end',
  renderActivityIcons,
  renderIcon,
  summaryMeta,
  tokenLimit,
  className,
  style,
}: AgentTreeProps) {
  const labels = { ...DEFAULT_BACKGROUND_TASK_LABELS, ...DEFAULT_AGENT_TREE_LABELS, ...labelsProp };
  const baseId = useId();
  const data = useMemo(() => toTreeData(tasks), [tasks]);
  const entries = useMemo(() => indexTree(tasks), [tasks]);
  const [collapsed, setCollapsed] = useUncontrolled<string[]>({
    value: collapsedIds,
    defaultValue: defaultCollapsedIds,
    finalValue: [],
    onChange: onCollapsedChange,
  });
  const [openedId, setOpenedId] = useState<string | null>(null);

  const expandedState = useMemo<TreeExpandedState>(() => {
    const hidden = new Set(collapsed);
    const state: TreeExpandedState = {};
    for (const id of entries.keys()) {
      state[id] = !hidden.has(id);
    }
    return state;
  }, [entries, collapsed]);

  const depth = useMemo(() => {
    let deepest = 1;
    for (const entry of entries.values()) {
      deepest = Math.max(deepest, entry.level);
    }
    return Math.max(1, deepest - 1);
  }, [entries]);

  const selectedState = useMemo(() => (selectedId ? [selectedId] : []), [selectedId]);

  const handleExpandedChange = useCallback(
    (state: TreeExpandedState) => {
      const opened = Object.keys(state).find((id) => state[id] && collapsed.includes(id));
      setOpenedId(opened ?? null);
      setCollapsed([
        ...collapsed.filter((id) => !(id in state)),
        ...Object.keys(state).filter((id) => !state[id]),
      ]);
    },
    [collapsed, setCollapsed]
  );

  const tree = useTree({
    expandedState,
    onExpandedStateChange: handleExpandedChange,
    selectedState,
  });

  const statusOf = (task: BackgroundTask): NodeStatus =>
    needsAttention?.(task) ? 'attention' : task.status;

  const summary = useMemo(() => {
    const counts = { total: 0, running: 0, attention: 0, failed: 0 };
    for (const { task } of entries.values()) {
      counts.total += 1;
      if (needsAttention?.(task)) {
        counts.attention += 1;
      } else if (task.status === 'running') {
        counts.running += 1;
      } else if (task.status === 'failed') {
        counts.failed += 1;
      }
    }
    return counts;
  }, [entries, needsAttention]);

  const summaryParts = [
    { kind: 'running', count: summary.running, label: labels.pillRunning },
    { kind: 'attention', count: summary.attention, label: labels.summaryNeedsAttention },
    { kind: 'failed', count: summary.failed, label: labels.pillFailed },
  ].filter((part) => part.count > 0);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const target = event.target as HTMLElement;
    if (target.getAttribute('role') !== 'treeitem') {
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const task = entries.get(target.dataset.value ?? '')?.task;
      if (task) {
        onSelect?.(task);
      }
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const items = event.currentTarget.querySelectorAll('[role=treeitem]');
      focusTreeItem(items[event.key === 'Home' ? 0 : items.length - 1]);
    }
  };

  const renderNode = ({
    node,
    expanded,
    hasChildren,
    selected,
    elementProps,
  }: RenderTreeNodePayload) => {
    const entry = entries.get(node.value);
    if (!entry) {
      return null;
    }
    const { task } = entry;
    const status = statusOf(task);
    const statusLabel =
      status === 'attention'
        ? labels.statusNeedsAttention
        : getTaskStatusLabel(task.status, labels);
    const nameId = `${baseId}-name-${entry.index}`;
    const detailsId = `${baseId}-details-${entry.index}`;
    const started = toTimestamp(task.startedAt) !== undefined;
    const meter = getTokenMeter(
      task.tokens,
      typeof tokenLimit === 'function' ? tokenLimit(task) : tokenLimit
    );
    const meterId = `${baseId}-meter-${entry.index}`;
    const counts = [
      task.tokens !== undefined && !meter ? `${formatTokens(task.tokens)} ${labels.tokens}` : '',
      task.toolUses !== undefined ? `${task.toolUses} ${labels.toolUses}` : '',
    ].filter(Boolean);
    const meta = renderMeta?.(task);
    const hasMeta = isShown(meta);
    const metaFirst = hasMeta && metaPosition === 'start';
    const metaLast = hasMeta && !metaFirst;
    const activityIcons = task.lastActivity ? renderActivityIcons?.(task) : undefined;
    const error = task.status === 'failed' ? task.error : undefined;
    const errorId = `${baseId}-error-${entry.index}`;

    return (
      <Box
        {...elementProps}
        ref={(label: HTMLDivElement | null) =>
          syncTreeItem(
            label,
            hasChildren ? expanded : undefined,
            entry.level,
            nameId,
            [detailsId, meter && meterId, error && errorId].filter(Boolean).join(' ')
          )
        }
        className={cx(elementProps.className, classes.node)}
        data-selected={selected || undefined}
        data-status={status}
        data-inactive={
          (status === 'queued' && !isIdleTask(task)) || status === 'cancelled' || undefined
        }
        data-open={(hasChildren && expanded) || undefined}
        data-enter={(entry.parentId !== undefined && entry.parentId === openedId) || undefined}
        onClick={(event: React.MouseEvent) => {
          elementProps.onClick(event);
          onSelect?.(task);
        }}
      >
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          tabIndex={-1}
          aria-label={hasChildren ? (expanded ? labels.collapse : labels.expand) : undefined}
          aria-expanded={hasChildren ? expanded : undefined}
          aria-hidden={!hasChildren || undefined}
          className={classes.fold}
          classNames={{ icon: classes.foldInner }}
          data-hidden={!hasChildren || undefined}
          data-expanded={expanded || undefined}
          data-alert={(!expanded && entry.failedBelow) || undefined}
          onClick={(event: React.MouseEvent) => {
            event.stopPropagation();
            tree.toggleExpanded(node.value);
            const item = event.currentTarget.closest('[role="treeitem"]');
            if (item instanceof HTMLElement) {
              item.focus();
            }
          }}
        >
          {hasChildren && (
            <span className={classes.count}>
              {expanded ? task.children?.length : `+${entry.descendants}`}
            </span>
          )}
          <IconChevronRight size={14} />
        </ActionIcon>
        <Box component="span" className={classes.icon}>
          {renderIcon?.(task) ?? <TaskKindIcon kind={task.kind} size="sm" />}
        </Box>
        <Text
          id={nameId}
          size="sm"
          fw={500}
          truncate="end"
          title={task.title}
          className={classes.name}
          data-solo={!task.owner?.name || undefined}
        >
          {task.title}
        </Text>
        {task.owner?.name && (
          <Text component="span" truncate="end" className={classes.owner}>
            {task.owner.name}
          </Text>
        )}
        {(started || counts.length > 0 || hasMeta) && (
          <Box component="span" className={classes.time} data-meta-first={metaFirst || undefined}>
            {metaFirst && <span className={classes.metaLead}>{meta}</span>}
            {started && (
              <span className={classes.elapsed} data-after={metaFirst || undefined}>
                <TaskElapsed task={task} />
              </span>
            )}
            {(counts.length > 0 || metaLast) && (
              <span className={classes.counts} data-after={started || metaFirst || undefined}>
                {counts.map((count) => (
                  <span key={count} className={classes.countItem}>
                    {count}
                  </span>
                ))}
                {metaLast && <span className={classes.countItem}>{meta}</span>}
              </span>
            )}
          </Box>
        )}
        <Box id={detailsId} className={classes.line}>
          <StatusBadge
            variant="dot"
            size="xs"
            status={status === 'attention' ? 'warning' : getTaskUiStatus(task.status)}
            label={statusLabel}
            className={classes.dot}
          />
          <StatusMark
            size={12}
            status={MARK_STATUS[status]}
            label={statusLabel}
            className={classes.pill}
          />
          {task.lastActivity && (
            <Text size="xs" c="dimmed" className={classes.task}>
              {isShown(activityIcons) && (
                <span className={classes.activityIcons}>{activityIcons}</span>
              )}
              {task.lastActivity}
            </Text>
          )}
        </Box>
        {meter && (
          <Box id={meterId} className={classes.meter} data-full={meter.full || undefined}>
            <Progress
              value={meter.percent}
              color={entry.meterColor ?? 'var(--ae-agent-tree-meter-color, var(--ae-accent))'}
              aria-hidden
              className={classes.meterBar}
              classNames={{ section: classes.meterFill }}
            />
            <span className={classes.meterText}>
              {formatTokens(meter.used)} / {formatTokens(meter.limit)}
              <VisuallyHidden> {labels.tokens}</VisuallyHidden>
            </span>
          </Box>
        )}
        {error && (
          <Text id={errorId} size="xs" className={classes.error}>
            {error}
          </Text>
        )}
      </Box>
    );
  };

  const summaryText = summaryParts.map((part) => `${part.count} ${part.label}`).join(', ');

  return (
    <Box
      className={cx(classes.root, className)}
      style={{ '--agent-tree-depth': depth, ...style } as React.CSSProperties}
    >
      {title !== undefined && title !== null && title !== false ? (
        <div className={classes.header}>
          <Text component="div" className={classes.title}>
            {title}
          </Text>
          <div className={classes.summary} role="status" aria-live="polite">
            <span>
              {summary.total} {labels.summaryTotal}
            </span>
            {summaryParts.map((part) => (
              <span key={part.kind} data-kind={part.kind}>
                {part.count} {part.label}
              </span>
            ))}
            {summaryMeta !== undefined && summaryMeta !== null && summaryMeta !== false && (
              <span data-kind="meta">{summaryMeta}</span>
            )}
          </div>
        </div>
      ) : (
        <VisuallyHiddenStatus>{summaryText}</VisuallyHiddenStatus>
      )}
      {tasks.length === 0 ? (
        <Text size="sm" c="dimmed" className={classes.empty}>
          {labels.emptyTitle}
        </Text>
      ) : (
        <Tree
          data={data}
          tree={tree}
          expandOnClick={false}
          levelOffset={LEVEL_OFFSET}
          renderNode={renderNode}
          onKeyDown={handleKeyDown}
          aria-label={labels.subtasks}
          classNames={{ root: classes.tree, node: classes.item, subtree: classes.subtree }}
        />
      )}
    </Box>
  );
});

AgentTree.displayName = 'AgentTree';
