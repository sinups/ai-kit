import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, Group, Progress, Stack, Tabs, Text, Textarea } from '@mantine/core';
import { IconAlertCircle, IconPlayerStop, IconRefresh, IconSend } from '@tabler/icons-react';
import { usePendingActions } from '../../hooks/use-pending-actions';
import { ShellOutput, type ShellOutputLabels } from '../../tools/ShellOutput';
import { StatusBadge } from '../../primitives/StatusBadge/StatusBadge';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../../utils/cx';
import { formatTokens } from '../../utils/format-tokens';
import { AgentMessage } from '../AgentMessage/AgentMessage';
import { AgentTree } from '../AgentTree/AgentTree';
import { TaskElapsed, TaskKindIcon } from '../TaskMeta';
import {
  canRetryTask,
  canStopTask,
  DEFAULT_BACKGROUND_TASK_LABELS,
  getOpenBlockers,
  getProgressPercent,
  getTaskKindLabel,
  getTaskStatusLabel,
  getTaskUiStatus,
} from '../task-utils';
import type { BackgroundTask, BackgroundTaskLabels } from '../types';
import classes from './TaskDetail.module.css';

export type TaskDetailTab = 'output' | 'subtasks' | 'messages';

export interface TaskDetailProps {
  /** Task to show */
  task: BackgroundTask;
  /** Stops the task, the button is shown for queued and running tasks when set */
  onStop?: (task: BackgroundTask) => void | Promise<void>;
  /** Retries the task, the button is shown for failed and cancelled tasks when set */
  onRetryTask?: (task: BackgroundTask) => void | Promise<void>;
  /** Called when a subtask is chosen in the Subtasks tab */
  onSelectSubtask?: (task: BackgroundTask) => void;
  /** Tab opened first and again when another task is shown, `output` by default */
  defaultTab?: TaskDetailTab;
  /** Open tab, makes the tabs controlled; a tab without content falls back to `output` */
  tab?: TaskDetailTab;
  /** Called when a tab is chosen */
  onTabChange?: (tab: TaskDetailTab) => void;
  /** Maximum height of the expanded output log, `320` by default */
  outputHeight?: number | string;
  /** Output lines shown from the end before "Show all", `20` by default */
  outputLines?: number;
  /** Every task of the tree, used to name the tasks in `blockedBy` */
  allTasks?: BackgroundTask[];
  /** Sends an instruction to a running agent task, renders the instruction field when set */
  onSteer?: (taskId: string, text: string) => void | Promise<void>;
  /** Overrides of the default English labels */
  labels?: Partial<BackgroundTaskLabels>;
  /** Labels of the output log that take a number: `moreLines`, `showAll`, `exitCode`, `timeout`, and `showLess`; the rest come from `labels` */
  outputLabels?: Partial<ShellOutputLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Background task header with stats and actions, error, output log and subtask tree */
export const TaskDetail = memo(function TaskDetail({
  task,
  onStop,
  onRetryTask,
  onSelectSubtask,
  defaultTab = 'output',
  tab: tabProp,
  onTabChange,
  outputHeight = 320,
  outputLines = 20,
  onSteer,
  allTasks,
  labels: labelsProp,
  outputLabels,
  className,
  style,
}: TaskDetailProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_BACKGROUND_TASK_LABELS, ...labelsProp }),
    [labelsProp]
  );
  const actions = usePendingActions();
  const subtasks = task.children ?? [];
  const messages = task.messages ?? [];
  const blockers = task.status === 'queued' ? getOpenBlockers(task, allTasks ?? []) : [];
  const [innerTab, setInnerTab] = useState<TaskDetailTab>(defaultTab);
  const [instruction, setInstruction] = useState('');
  const [shownId, setShownId] = useState(task.id);
  if (shownId !== task.id) {
    setShownId(task.id);
    setInnerTab(defaultTab);
    setInstruction('');
  }
  const tab = tabProp ?? innerTab;
  const canSteer = Boolean(onSteer) && task.kind === 'agent' && task.status === 'running';
  const stopKey = `stop:${task.id}`;
  const retryKey = `retry:${task.id}`;
  const steerKey = `steer:${task.id}`;
  const showStop = Boolean(onStop) && canStopTask(task);
  const showRetry = Boolean(onRetryTask) && canRetryTask(task);
  const stopPending = actions.isPending(stopKey);
  const retryPending = actions.isPending(retryKey);
  const statusLabel = getTaskStatusLabel(task.status, labels);
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const actionFocusRef = useRef(false);
  const shownStatusRef = useRef({ id: task.id, status: task.status });
  const [announcement, setAnnouncement] = useState('');

  const activity =
    task.status === 'running' && task.lastActivity
      ? task.lastActivity
      : blockers.length > 0
        ? `${labels.blockedBy} ${blockers.join(', ')}`
        : undefined;
  const activityTime = activity !== undefined && task.startedAt !== undefined;
  const actionKind = showStop ? 'stop' : showRetry ? 'retry' : undefined;
  const [swap, setSwap] = useState({
    id: task.id,
    activity,
    actionKind,
    activityChanged: false,
    actionChanged: false,
  });
  if (swap.id !== task.id) {
    setSwap({ id: task.id, activity, actionKind, activityChanged: false, actionChanged: false });
  } else if (swap.activity !== activity || swap.actionKind !== actionKind) {
    setSwap({
      id: task.id,
      activity,
      actionKind,
      activityChanged: swap.activityChanged || swap.activity !== activity,
      actionChanged: swap.actionChanged || swap.actionKind !== actionKind,
    });
  }

  const changeTab = (value: string | null) => {
    if (value !== 'output' && value !== 'subtasks' && value !== 'messages') {
      return;
    }
    if (tabProp === undefined) {
      setInnerTab(value);
    }
    onTabChange?.(value);
  };

  const sendInstruction = () => {
    const text = instruction.trim();
    if (!onSteer || !text || actions.isPending(steerKey)) {
      return;
    }
    void actions.run(steerKey, async () => {
      await onSteer(task.id, text);
      setInstruction('');
    });
  };

  useEffect(() => {
    actions.clearError();
  }, [task.id, actions.clearError]);

  useEffect(() => {
    const shown = shownStatusRef.current;
    shownStatusRef.current = { id: task.id, status: task.status };
    if (shown.id !== task.id) {
      setAnnouncement('');
    } else if (shown.status !== task.status) {
      setAnnouncement(`${task.title}: ${statusLabel}`);
    }
  }, [task.id, task.status, task.title, statusLabel]);

  useEffect(() => {
    const root = rootRef.current;
    if (!actionFocusRef.current || !root) {
      return;
    }
    const active = root.ownerDocument.activeElement;
    const lost =
      !active ||
      active === root.ownerDocument.body ||
      active === root ||
      (active instanceof HTMLButtonElement &&
        active.disabled &&
        Boolean(actionsRef.current?.contains(active)));
    if (!lost) {
      return;
    }
    const next = actionsRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)');
    (next ?? root).focus();
  }, [showStop, showRetry, stopPending, retryPending]);

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (next && next !== rootRef.current && !actionsRef.current?.contains(next)) {
      actionFocusRef.current = false;
    }
  };

  const activeTab =
    (tab === 'subtasks' && subtasks.length === 0) || (tab === 'messages' && messages.length === 0)
      ? 'output'
      : tab;

  return (
    <Stack
      ref={rootRef}
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cx(classes.root, className)}
      style={style}
      data-status={task.status}
      data-activity-time={activityTime || undefined}
      onBlurCapture={handleBlur}
    >
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      <Stack key={task.id} className={classes.summary}>
        <Group gap="sm" wrap="nowrap" align="flex-start" className={classes.header}>
          <span className={classes.kind}>
            <TaskKindIcon kind={task.kind} size="lg" />
          </span>
          <Stack gap={4} flex={1} miw={0}>
            <Group gap="xs" wrap="wrap">
              <Text component="h3" id={titleId} fw={500} size="sm" className={classes.title}>
                {task.title}
              </Text>
              <StatusBadge status={getTaskUiStatus(task.status)} label={statusLabel} />
            </Group>
            <div className={classes.stats}>
              <Group gap={0} wrap="wrap" className={classes.statList}>
                <Text size="xs" c="dimmed" className={classes.stat}>
                  {getTaskKindLabel(task.kind, labels)}
                </Text>
                {task.startedAt !== undefined && (
                  <Text size="xs" c="dimmed" className={cx(classes.stat, classes.statTime)}>
                    <TaskElapsed task={task} />
                  </Text>
                )}
                {task.tokens !== undefined && (
                  <Text size="xs" c="dimmed" className={classes.stat}>
                    {formatTokens(task.tokens)} {labels.tokens}
                  </Text>
                )}
                {task.toolUses !== undefined && (
                  <Text size="xs" c="dimmed" className={classes.stat}>
                    {task.toolUses} {labels.toolUses}
                  </Text>
                )}
              </Group>
            </div>
          </Stack>
          {(showStop || showRetry) && (
            <Group
              ref={actionsRef}
              gap="xs"
              wrap="nowrap"
              className={classes.actions}
              onFocusCapture={() => {
                actionFocusRef.current = true;
              }}
            >
              {showStop && onStop && (
                <Button
                  key="stop"
                  size="xs"
                  variant="subtle"
                  color="red"
                  className={cx(classes.action, classes.stop)}
                  data-swap={swap.actionChanged || undefined}
                  leftSection={<IconPlayerStop size={14} />}
                  loading={stopPending}
                  onClick={() => actions.run(stopKey, () => onStop(task))}
                >
                  {labels.stop}
                </Button>
              )}
              {showRetry && onRetryTask && (
                <Button
                  key="retry"
                  size="xs"
                  variant="subtle"
                  color="gray"
                  className={classes.action}
                  data-swap={swap.actionChanged || undefined}
                  leftSection={<IconRefresh size={14} />}
                  loading={retryPending}
                  onClick={() => actions.run(retryKey, () => onRetryTask(task))}
                >
                  {labels.retry}
                </Button>
              )}
            </Group>
          )}
        </Group>
        {task.description && (
          <Text size="sm" c="dimmed">
            {task.description}
          </Text>
        )}
        {task.progress && (
          <Stack gap={4} className={classes.progress}>
            {task.progress.label && (
              <Text size="xs" c="dimmed">
                {task.progress.label}
              </Text>
            )}
            <Progress
              size="sm"
              value={getProgressPercent(task.progress)}
              color={task.status === 'failed' ? 'red' : undefined}
              classNames={{ section: classes.progressSection }}
              aria-label={task.title}
            />
          </Stack>
        )}
        {activity !== undefined && (
          <div className={classes.activity}>
            <Text
              key={activity}
              size="xs"
              className={classes.activityText}
              data-swap={swap.activityChanged || undefined}
              title={activity}
            >
              {activity}
            </Text>
            {activityTime && (
              <Text span size="xs" className={classes.activityTime}>
                <TaskElapsed task={task} />
              </Text>
            )}
          </div>
        )}
      </Stack>

      {canSteer && (
        <Group gap="xs" wrap="nowrap" align="flex-end">
          <Textarea
            flex={1}
            miw={0}
            size="xs"
            classNames={{ input: classes.steerInput }}
            autosize
            minRows={1}
            maxRows={4}
            value={instruction}
            placeholder={labels.steerPlaceholder}
            aria-label={labels.steerPlaceholder}
            disabled={actions.isPending(steerKey)}
            onChange={(event) => setInstruction(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                sendInstruction();
              }
            }}
          />
          <Button
            size="md"
            variant="light"
            leftSection={<IconSend size={14} />}
            loading={actions.isPending(steerKey)}
            disabled={!instruction.trim()}
            onClick={sendInstruction}
          >
            {labels.steerSend}
          </Button>
        </Group>
      )}

      {task.error && (
        <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
          {task.error}
        </Alert>
      )}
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

      <Tabs
        value={activeTab}
        onChange={changeTab}
        keepMounted={false}
        classNames={{
          list: classes.tabList,
          tab: classes.tab,
          tabSection: classes.tabSection,
          tabLabel: classes.tabLabel,
        }}
      >
        <Tabs.List>
          <Tabs.Tab value="output">{labels.output}</Tabs.Tab>
          {subtasks.length > 0 && (
            <Tabs.Tab
              value="subtasks"
              rightSection={
                <Badge size="xs" variant="light" color="gray" circle={subtasks.length < 10}>
                  {subtasks.length}
                </Badge>
              }
            >
              {labels.subtasks}
            </Tabs.Tab>
          )}
          {messages.length > 0 && (
            <Tabs.Tab
              value="messages"
              rightSection={
                <Badge size="xs" variant="light" color="gray" circle={messages.length < 10}>
                  {messages.length}
                </Badge>
              }
            >
              {labels.messages}
            </Tabs.Tab>
          )}
        </Tabs.List>
        <Tabs.Panel value="output" pt="sm">
          <ShellOutput
            output={task.output ?? ''}
            live={task.status === 'running'}
            exitCode={task.exitCode}
            maxLines={outputLines}
            maxHeight={outputHeight}
            withLiveIndicator={false}
            labels={{
              ...outputLabels,
              noOutput: labels.noOutput,
              copy: labels.copy,
              copied: labels.copied,
              scrollToLatest: labels.scrollToLatest,
              running: labels.statusRunning,
            }}
          />
        </Tabs.Panel>
        {subtasks.length > 0 && (
          <Tabs.Panel value="subtasks" pt="sm">
            <AgentTree tasks={subtasks} onSelect={onSelectSubtask} labels={labelsProp} />
          </Tabs.Panel>
        )}
        {messages.length > 0 && (
          <Tabs.Panel value="messages" pt="sm">
            <Stack gap="lg">
              {messages.map((message) => (
                <AgentMessage key={message.id} message={message} labels={labelsProp} />
              ))}
            </Stack>
          </Tabs.Panel>
        )}
      </Tabs>
    </Stack>
  );
});

TaskDetail.displayName = 'TaskDetail';
