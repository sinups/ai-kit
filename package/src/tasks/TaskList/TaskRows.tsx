import React from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  RingProgress,
  Skeleton,
  Text,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { IconAlertCircle, IconPlayerStopFilled, IconRefresh } from '@tabler/icons-react';
import { usePendingActions } from '../../hooks/use-pending-actions';
import { canRetryTask, canStopTask, getOpenBlockers, getTaskStatusLabel } from '../task-utils';
import type { BackgroundTask, BackgroundTaskLabels } from '../types';
import { getTaskFraction, getTaskRowRing, type TaskListLabels } from './task-list-rows';
import classes from './TaskList.module.css';

type TaskAction = (task: BackgroundTask) => void | Promise<void>;

export interface TaskRowsProps {
  tasks: BackgroundTask[];
  allTasks: BackgroundTask[];
  selectedId?: string | null;
  onSelect?: (task: BackgroundTask) => void;
  onStop?: TaskAction;
  onRetryTask?: TaskAction;
  attentionIds?: string[];
  loading?: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;
  labels: BackgroundTaskLabels & TaskListLabels;
}

const SKELETON_ROWS = 3;

export function TaskRows({
  tasks,
  allTasks,
  selectedId,
  onSelect,
  onStop,
  onRetryTask,
  attentionIds,
  loading,
  error,
  onRetry,
  labels,
}: TaskRowsProps) {
  const actions = usePendingActions();

  if (error) {
    return (
      <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />} role="alert">
        {error}
        {onRetry && (
          <Button size="compact-xs" variant="subtle" color="red" ml="xs" onClick={onRetry}>
            {labels.loadRetry}
          </Button>
        )}
      </Alert>
    );
  }

  if (loading) {
    return (
      <div className={classes.rows} aria-busy="true">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div key={index} className={classes.row}>
            <Skeleton circle height={18} />
            <div className={classes.rowText}>
              <Skeleton height={10} width="60%" />
              <Skeleton height={8} width="40%" mt={6} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <Text size="sm" c="dimmed" px="xs" py="sm">
        {labels.emptyTitle}
      </Text>
    );
  }

  return (
    <>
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
      <ul className={classes.rows} aria-label={labels.title}>
        {tasks.map((task) => {
          const attention = attentionIds?.includes(task.id) ?? false;
          const ring = getTaskRowRing(task, attention);
          const fraction = getTaskFraction(task.progress);
          const blockers = task.status === 'queued' ? getOpenBlockers(task, allTasks) : [];
          const detail =
            blockers.length > 0
              ? `${labels.blockedBy} ${blockers.join(', ')}`
              : (task.lastActivity ?? task.description);
          const selected = selectedId === task.id;
          const status = attention ? labels.needsYou : getTaskStatusLabel(task.status, labels);
          const stopKey = `stop:${task.id}`;
          const retryKey = `retry:${task.id}`;
          const content = (
            <>
              <RingProgress
                size={18}
                thickness={2}
                roundCaps
                rootColor="var(--task-row-track)"
                sections={[{ value: ring.value, color: 'var(--task-row-tone)' }]}
                className={classes.ring}
                aria-hidden
              />
              <span className={classes.rowText}>
                <Text span size="sm" className={classes.rowTitle} title={task.title}>
                  {task.title}
                </Text>
                {detail && (
                  <Text span size="xs" className={classes.rowDetail} title={detail}>
                    {detail}
                  </Text>
                )}
              </span>
              {!attention && <VisuallyHidden>{status}</VisuallyHidden>}
            </>
          );
          return (
            <li
              key={task.id}
              className={classes.row}
              data-status={task.status}
              data-tone={ring.tone}
              data-selected={selected || undefined}
            >
              {onSelect ? (
                <UnstyledButton
                  className={classes.rowMain}
                  aria-current={selected || undefined}
                  onClick={() => onSelect(task)}
                >
                  {content}
                </UnstyledButton>
              ) : (
                <div className={classes.rowMain}>{content}</div>
              )}
              <div className={classes.rowEnd}>
                {attention ? (
                  <>
                    <Badge
                      size="sm"
                      variant="light"
                      color="yellow"
                      tt="none"
                      className={classes.attention}
                    >
                      {labels.needsYou}
                    </Badge>
                    {onSelect && (
                      <Button
                        size="compact-sm"
                        variant="default"
                        className={classes.rowButton}
                        aria-label={`${labels.openTask} ${task.title}`}
                        onClick={() => onSelect(task)}
                      >
                        {labels.openTask}
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    {fraction && (
                      <Text
                        span
                        size="xs"
                        className={classes.fraction}
                        role="img"
                        aria-label={
                          task.progress?.label ?? labels.fractionName(fraction.value, fraction.max)
                        }
                      >
                        {`${fraction.value}/${fraction.max}`}
                      </Text>
                    )}
                    {onStop && canStopTask(task) && (
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="sm"
                        className={classes.rowAction}
                        aria-label={`${labels.stop} ${task.title}`}
                        loading={actions.isPending(stopKey)}
                        onClick={() => actions.run(stopKey, () => onStop(task))}
                      >
                        <IconPlayerStopFilled aria-hidden />
                      </ActionIcon>
                    )}
                    {onRetryTask && canRetryTask(task) && (
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="sm"
                        className={classes.rowAction}
                        aria-label={`${labels.retry} ${task.title}`}
                        loading={actions.isPending(retryKey)}
                        onClick={() => actions.run(retryKey, () => onRetryTask(task))}
                      >
                        <IconRefresh aria-hidden />
                      </ActionIcon>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
