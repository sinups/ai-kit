import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Group,
  Progress,
  Select,
  Stack,
  Text,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconCloud,
  IconPlayerStop,
  IconRefresh,
  IconRobot,
  IconSitemap,
  IconTerminal2,
  IconTool,
  IconTopologyStar3,
  IconTrash,
  type Icon,
} from '@tabler/icons-react';
import { CompactSearch } from '../../primitives/CompactSearch/CompactSearch';
import { EntityList, type EntityListFilterOption } from '../../primitives/EntityList/EntityList';
import {
  EntityListItem,
  type EntityListItemAction,
} from '../../primitives/EntityList/EntityListItem';
import { StatusBadge } from '../../primitives/StatusBadge/StatusBadge';
import { StatusMark, type StatusMarkStatus } from '../../primitives/StatusMark/StatusMark';
import { TaskElapsed, TaskKindIcon } from '../TaskMeta';
import {
  BACKGROUND_TASK_KINDS,
  canRetryTask,
  canStopTask,
  countTasksByKind,
  DEFAULT_BACKGROUND_TASK_LABELS,
  getProgressPercent,
  describeHiddenTasks,
  describeTaskSummary,
  getOpenBlockers,
  getTaskGroup,
  isRecentlyCompleted,
  limitTasks,
  RECENT_COMPLETION_MS,
  getTaskKindLabel,
  getTaskStatusLabel,
  getTaskUiStatus,
  matchesTaskQuery,
  summarizeTasks,
  toTimestamp,
} from '../task-utils';
import type {
  BackgroundTask,
  BackgroundTaskKind,
  BackgroundTaskLabels,
  BackgroundTaskStatus,
} from '../types';
import { useOverlayAutofocus } from '../../hooks/use-overlay-autofocus';
import { usePendingActions } from '../../hooks/use-pending-actions';
import { cx } from '../../utils/cx';
import { DEFAULT_TASK_LIST_LABELS, type TaskListLabels } from './task-list-rows';
import { TaskRows } from './TaskRows';
import classes from './TaskList.module.css';

export type { TaskListLabels } from './task-list-rows';
export { DEFAULT_TASK_LIST_LABELS } from './task-list-rows';

export type TaskAction = (task: BackgroundTask) => void | Promise<void>;

export interface TaskListProps {
  /** Top-level tasks, subtasks are counted on the row and shown in `TaskDetail` */
  tasks: BackgroundTask[];
  /** Id of the selected task */
  selectedId?: string | null;
  /** Called when a task is clicked or chosen with Enter */
  onSelect?: (task: BackgroundTask) => void;
  /** Stops a queued or running task, the action is shown only when set */
  onStop?: TaskAction;
  /** Retries a failed or cancelled task, the action is shown only when set */
  onRetryTask?: TaskAction;
  /** Removes a finished task from the list, the action is shown only when set */
  onRemove?: TaskAction;
  /** Shows skeleton rows */
  loading?: boolean;
  /** Error message shown instead of the list */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Shows the search input, `true` by default */
  withSearch?: boolean;
  /** Marks the search input with `data-autofocus` so an enclosing Drawer or Modal focuses it on open */
  searchAutofocus?: boolean;
  /** One ghost toolbar row: search behind an icon and the kind filter without a border */
  compact?: boolean;
  /** Shows the kind filter when tasks have more than one kind, `true` by default */
  withKindFilter?: boolean;
  /** `board` lays the Running, Queued and Finished groups side by side as lanes that wrap under each other when narrow; `rows` is one flat line per task in the given order (running, queued, finished with `maxVisible`), without groups, search or filter: a progress ring, the title and the current activity, the `progress` fraction such as `2/4` and a Stop or Retry icon, for the dropdown of `TaskStatusPill`; `list` by default */
  layout?: 'list' | 'board' | 'rows';
  /** `rows` only: ids of tasks that wait for the person; their row shows a `Needs you` chip and an Open button that calls `onSelect` in place of the fraction and the action */
  attentionIds?: string[];
  /** Shows at most this many tasks, running first, with a summary of the rest and a Show all button; ignored while searching */
  maxVisible?: number;
  /** Tasks completed within this many ms are highlighted, `30000` by default; `0` turns it off */
  recentWindowMs?: number;
  /** Tells screen readers how many tasks run, wait and failed whenever the counts change, `true` by default */
  announceChanges?: boolean;
  /** Icon of a task instead of the icon of its kind, for example a sparkle for every agent; it takes the status color in front of the title in the Modern look and sits on the gray tile in Default; return `undefined` to keep the kind icon */
  renderIcon?: (task: BackgroundTask) => React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<BackgroundTaskLabels & TaskListLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const ALL_KINDS = 'all';

const KIND_ICONS: Record<BackgroundTaskKind, Icon> = {
  shell: IconTerminal2,
  agent: IconRobot,
  remote: IconCloud,
  workflow: IconTopologyStar3,
};

const STATUS_MARKS: Record<BackgroundTaskStatus, StatusMarkStatus> = {
  queued: 'queued',
  running: 'running',
  completed: 'success',
  failed: 'error',
  cancelled: 'cancelled',
};

function useRecentNow(tasks: BackgroundTask[], windowMs: number): number {
  const [tick, setTick] = useState(0);
  const now = useMemo(() => Date.now(), [tasks, windowMs, tick]);

  useEffect(() => {
    if (windowMs <= 0) {
      return;
    }
    const current = Date.now();
    const expiries = tasks
      .filter((task) => isRecentlyCompleted(task, current, windowMs))
      .map((task) => (toTimestamp(task.endedAt) ?? current) + windowMs);
    if (expiries.length === 0) {
      return;
    }
    const id = window.setTimeout(
      () => setTick((value) => value + 1),
      Math.min(...expiries) - current + 1
    );
    return () => window.clearTimeout(id);
  }, [tasks, windowMs, tick]);

  return now;
}

/** Background tasks grouped into Running, Queued and Finished with live elapsed time and actions */
export const TaskList = memo(function TaskList({
  tasks,
  selectedId,
  onSelect,
  onStop,
  onRetryTask,
  onRemove,
  loading,
  error,
  onRetry,
  withSearch = true,
  searchAutofocus = false,
  withKindFilter = true,
  compact = false,
  layout = 'list',
  attentionIds,
  maxVisible,
  recentWindowMs = RECENT_COMPLETION_MS,
  announceChanges = true,
  renderIcon,
  labels: labelsProp,
  className,
  style,
}: TaskListProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_BACKGROUND_TASK_LABELS, ...DEFAULT_TASK_LIST_LABELS, ...labelsProp }),
    [labelsProp]
  );
  const rows = layout === 'rows';
  const [query, setQuery] = useState('');
  const [selectedKind, setKind] = useState(ALL_KINDS);
  const [showAll, setShowAll] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const actions = usePendingActions();
  const rootRef = useRef<HTMLDivElement>(null);

  useOverlayAutofocus(rootRef, searchAutofocus);

  const kindOptions = useMemo<EntityListFilterOption[]>(() => {
    const counts = countTasksByKind(tasks);
    const present = BACKGROUND_TASK_KINDS.filter((item) => counts[item] > 0);
    if (present.length < 2) {
      return [];
    }
    return [
      { value: ALL_KINDS, label: labels.kindAll, count: tasks.length },
      ...present.map((item) => ({
        value: item,
        label: getTaskKindLabel(item, labels),
        count: counts[item],
      })),
    ];
  }, [tasks, labels]);
  const kind =
    withKindFilter && !rows && kindOptions.some((option) => option.value === selectedKind)
      ? selectedKind
      : ALL_KINDS;

  const filtered = useMemo(
    () =>
      tasks.filter(
        (task) => (kind === ALL_KINDS || task.kind === kind) && matchesTaskQuery(task, query)
      ),
    [tasks, kind, query]
  );

  const limit = maxVisible && maxVisible > 0 && !query.trim() ? maxVisible : 0;
  const limited = useMemo(
    () => (limit && !showAll ? limitTasks(filtered, limit) : null),
    [filtered, limit, showAll]
  );
  const hiddenText = limited ? describeHiddenTasks(limited.hidden, labels) : '';

  const now = useRecentNow(tasks, recentWindowMs);
  const shown = limited ? limited.visible : filtered;
  const spinningId = shown.find((task) => task.status === 'running')?.id;
  const summary = useMemo(
    () => describeTaskSummary(summarizeTasks(tasks), labels).join(', '),
    [tasks, labels]
  );

  const groupLabel = useCallback(
    (task: BackgroundTask) => {
      const group = getTaskGroup(task.status);
      if (group === 'running') {
        return labels.groupRunning;
      }
      return group === 'queued' ? labels.groupQueued : labels.groupFinished;
    },
    [labels]
  );

  const groupOrder = useMemo(
    () => [labels.groupRunning, labels.groupQueued, labels.groupFinished],
    [labels]
  );

  const getActions = (task: BackgroundTask): EntityListItemAction[] => {
    const items: EntityListItemAction[] = [];
    if (onStop && canStopTask(task)) {
      items.push({
        label: labels.stop,
        icon: <IconPlayerStop size={14} />,
        color: 'red',
        disabled: actions.isPending(`stop:${task.id}`),
        onClick: () => actions.run(`stop:${task.id}`, () => onStop(task)),
      });
    }
    if (onRetryTask && canRetryTask(task)) {
      items.push({
        label: labels.retry,
        icon: <IconRefresh size={14} />,
        disabled: actions.isPending(`retry:${task.id}`),
        onClick: () => actions.run(`retry:${task.id}`, () => onRetryTask(task)),
      });
    }
    if (onRemove && !canStopTask(task)) {
      items.push({
        label: labels.remove,
        icon: <IconTrash size={14} />,
        color: 'red',
        disabled: actions.isPending(`remove:${task.id}`),
        onClick: () => actions.run(`remove:${task.id}`, () => onRemove(task)),
      });
    }
    return items;
  };

  return (
    <Stack
      ref={rootRef}
      gap="xs"
      tabIndex={compact && searchAutofocus ? -1 : undefined}
      data-autofocus={(compact && searchAutofocus) || undefined}
      className={cx(classes.root, classes.focusTarget, className)}
      style={style}
      data-layout={layout}
    >
      {actions.error && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={16} />}
          withCloseButton
          closeButtonLabel={labels.dismiss}
          onClose={() => actions.clearError()}
        >
          {actions.error}
        </Alert>
      )}
      {compact && !rows && (withSearch || (withKindFilter && kindOptions.length > 0)) && (
        <Group gap={4} wrap="nowrap" mih={30}>
          {withSearch && (
            <CompactSearch
              opened={searchOpen}
              onOpen={() => setSearchOpen(true)}
              onClose={() => {
                setQuery('');
                setSearchOpen(false);
              }}
              value={query}
              onChange={setQuery}
              labels={{ search: labels.search, close: labels.closeSearch }}
            />
          )}
          {!(withSearch && searchOpen) && <Group flex={1} />}
          {withKindFilter && kindOptions.length > 0 && (
            <Select
              size="xs"
              variant="unstyled"
              w={120}
              aria-label={labels.kindFilter}
              allowDeselect={false}
              value={kind}
              onChange={(value) => value && setKind(value)}
              data={kindOptions.map((option) => ({
                value: option.value,
                label: `${option.label} (${option.count})`,
              }))}
              classNames={{ input: classes.ghostSelect }}
            />
          )}
        </Group>
      )}
      {announceChanges && (
        <VisuallyHidden aria-live="polite" aria-atomic="true" data-part="summary">
          {summary}
        </VisuallyHidden>
      )}
      {rows ? (
        <TaskRows
          tasks={shown}
          allTasks={tasks}
          selectedId={selectedId}
          onSelect={onSelect}
          onStop={onStop}
          onRetryTask={onRetryTask}
          attentionIds={attentionIds}
          loading={loading}
          error={error}
          onRetry={onRetry}
          labels={labels}
        />
      ) : (
        <EntityList<BackgroundTask>
          className={classes.list}
          withGroupCount
          items={shown}
          getId={(task) => task.id}
          selectedId={selectedId}
          onSelect={onSelect}
          loading={loading}
          error={error}
          onRetry={onRetry}
          labels={{ retry: labels.loadRetry, noResults: labels.noResults }}
          ariaLabel={labels.title}
          empty={
            compact && query.trim()
              ? undefined
              : { title: labels.emptyTitle, description: labels.emptyDescription }
          }
          search={
            withSearch && !compact
              ? {
                  value: query,
                  onChange: setQuery,
                  placeholder: labels.search,
                  dataAutofocus: searchAutofocus && !compact,
                }
              : undefined
          }
          filters={
            withKindFilter && !compact && kindOptions.length > 0
              ? {
                  value: kind,
                  onChange: setKind,
                  options: kindOptions,
                  label: labels.kindFilter,
                }
              : undefined
          }
          groupBy={groupLabel}
          groupOrder={groupOrder}
          renderItem={(task, { selected }) => {
            const childCount = task.children?.length ?? 0;
            const finished = getTaskGroup(task.status) === 'finished';
            const blockers = finished ? [] : getOpenBlockers(task, tasks);
            const recent = recentWindowMs > 0 && isRecentlyCompleted(task, now, recentWindowMs);
            const statusLabel = getTaskStatusLabel(task.status, labels);
            const hasElapsed = toTimestamp(task.startedAt) !== undefined;
            const KindIcon = KIND_ICONS[task.kind] ?? IconTerminal2;
            const customIcon = renderIcon?.(task);
            const progress = task.progress && (
              <Progress
                w={56}
                size="xs"
                className={classes.progress}
                value={getProgressPercent(task.progress)}
                color={task.status === 'failed' ? 'red' : undefined}
                aria-label={task.progress.label ?? task.title}
              />
            );
            return (
              <EntityListItem
                selected={selected}
                className={cx(classes.task, recent && classes.recent)}
                rowProps={{ 'data-status': task.status }}
                icon={
                  customIcon === undefined ? (
                    <TaskKindIcon kind={task.kind} />
                  ) : (
                    <ThemeIcon variant="light" color="gray" aria-hidden>
                      {customIcon}
                    </ThemeIcon>
                  )
                }
                title={
                  <Box component="span" title={task.title}>
                    <Box component="span" className={classes.kind} data-part="kind" aria-hidden>
                      {customIcon === undefined ? <KindIcon /> : customIcon}
                    </Box>
                    {task.title}
                  </Box>
                }
                description={
                  <>
                    <Box component="span" className={classes.activity} data-part="activity">
                      {task.owner && (
                        <>
                          <Text
                            span
                            inherit
                            fw={500}
                            c={`var(--mantine-color-${task.owner.color ?? 'gray'}-text)`}
                            data-owner={task.owner.name}
                          >
                            {task.owner.name}
                          </Text>
                          {' · '}
                        </>
                      )}
                      {blockers.length > 0
                        ? `${labels.blockedBy} ${blockers.join(', ')}`
                        : (task.lastActivity ?? task.description)}
                    </Box>
                    <Box component="span" className={classes.statusRow} data-part="status-row">
                      <StatusMark
                        status={STATUS_MARKS[task.status]}
                        size={12}
                        still={task.id !== spinningId}
                        label={
                          <>
                            <span data-part="status-word">{statusLabel}</span>
                            {hasElapsed && (
                              <>
                                {' · '}
                                <TaskElapsed task={task} />
                              </>
                            )}
                          </>
                        }
                      />
                      {(progress || childCount > 0 || task.toolUses !== undefined) && (
                        <Box component="span" className={classes.counters}>
                          {progress}
                          {childCount > 0 && (
                            <Box component="span" className={classes.counter} data-part="subtasks">
                              <IconSitemap aria-hidden />
                              {childCount}
                              <VisuallyHidden>{labels.subtasks}</VisuallyHidden>
                            </Box>
                          )}
                          {task.toolUses !== undefined && (
                            <Box component="span" className={classes.counter} data-part="tool-uses">
                              <IconTool aria-hidden />
                              {task.toolUses}
                              <VisuallyHidden>{labels.toolUses}</VisuallyHidden>
                            </Box>
                          )}
                        </Box>
                      )}
                    </Box>
                  </>
                }
                descriptionLines={1}
                status={
                  finished ? (
                    <Box component="span" className={classes.badge}>
                      <StatusBadge
                        status={getTaskUiStatus(task.status)}
                        label={statusLabel}
                        size="xs"
                      />
                    </Box>
                  ) : undefined
                }
                meta={
                  <Stack gap={4} align="flex-end" className={classes.meta}>
                    <Group gap={6} wrap="nowrap">
                      {childCount > 0 && (
                        <Group
                          gap={2}
                          wrap="nowrap"
                          aria-label={`${childCount} ${labels.subtasks}`}
                        >
                          <IconSitemap size={12} aria-hidden />
                          {childCount}
                        </Group>
                      )}
                      <TaskElapsed task={task} />
                    </Group>
                    {progress}
                  </Stack>
                }
                actions={getActions(task)}
                labels={{ actions: labels.actions }}
              />
            );
          }}
        />
      )}
      {limit > 0 && !loading && !error && (hiddenText || (showAll && filtered.length > limit)) && (
        <Group gap="xs" justify="space-between" wrap="nowrap" px="sm">
          <Text size="xs" c="dimmed" truncate>
            {hiddenText}
          </Text>
          <Button
            variant="subtle"
            color="gray"
            size="compact-xs"
            onClick={() => setShowAll((value) => !value)}
          >
            {showAll ? labels.showFewerTasks : labels.showAllTasks}
          </Button>
        </Group>
      )}
    </Stack>
  );
});

TaskList.displayName = 'TaskList';
