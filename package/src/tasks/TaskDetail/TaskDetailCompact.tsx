import React, { useId } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Collapse,
  Group,
  Progress,
  Stack,
  Text,
  VisuallyHidden,
} from '@mantine/core';
import { IconArrowUpRight, IconChevronDown } from '@tabler/icons-react';
import { TextShimmer } from '../../TextShimmer/TextShimmer';
import { TaskElapsed, TaskKindIcon } from '../TaskMeta';
import { getProgressPercent, getTaskStatusLabel } from '../task-utils';
import type { BackgroundTask, BackgroundTaskLabels } from '../types';
import {
  formatStepDuration,
  getFinishedSteps,
  getStepDurationMs,
  getStepPosition,
  getStepSegments,
  type TaskDetailLabels,
} from './task-detail-steps';
import classes from './TaskDetail.module.css';

export interface TaskDetailCompactProps {
  task: BackgroundTask;
  titleId: string;
  kindTile: React.ReactNode;
  subtitle: React.ReactNode;
  meta?: React.ReactNode;
  statusBadge: React.ReactNode;
  activity?: string;
  activityChanged: boolean;
  expanded: boolean;
  onToggle: () => void;
  getStepIcon?: (step: BackgroundTask) => React.ReactNode;
  maxSteps: number;
  errors: React.ReactNode;
  actions: React.ReactNode;
  onOpenLog?: (task: BackgroundTask) => void;
  labels: BackgroundTaskLabels & TaskDetailLabels;
}

function StepIcon({
  step,
  getStepIcon,
}: {
  step: BackgroundTask;
  getStepIcon?: (step: BackgroundTask) => React.ReactNode;
}) {
  const custom = getStepIcon?.(step);
  return (
    <span className={classes.stepIcon} aria-hidden>
      {custom === undefined ? <TaskKindIcon kind={step.kind} size="xs" /> : custom}
    </span>
  );
}

export function TaskDetailCompact({
  task,
  titleId,
  kindTile,
  subtitle,
  meta,
  statusBadge,
  activity,
  activityChanged,
  expanded,
  onToggle,
  getStepIcon,
  maxSteps,
  errors,
  actions,
  onOpenLog,
  labels,
}: TaskDetailCompactProps) {
  const bodyId = useId();
  const steps = task.children ?? [];
  const runningStep = steps.find((step) => step.status === 'running');
  const running = task.status === 'running';
  const current = activity ?? (running ? runningStep?.title : undefined);
  const timed = running && runningStep ? runningStep : task;
  const segments = getStepSegments(steps);
  const finished = getFinishedSteps(steps, maxSteps);
  const position = getStepPosition(steps);
  const footer = actions || steps.length > 0 || onOpenLog;

  return (
    <>
      <Group gap="sm" wrap="nowrap" className={classes.compactHeader}>
        {kindTile}
        <Stack gap={0} flex={1} miw={0}>
          <Text
            component="h3"
            id={titleId}
            fw={500}
            size="sm"
            truncate="end"
            className={classes.title}
            title={task.title}
          >
            {task.title}
          </Text>
          <Box className={classes.subtitle}>{subtitle}</Box>
        </Stack>
        {meta !== undefined && (
          <Text span size="xs" className={classes.meta}>
            {meta}
          </Text>
        )}
        <span className={classes.compactStatus}>{statusBadge}</span>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="sm"
          className={classes.toggle}
          aria-label={expanded ? labels.collapse : labels.expand}
          aria-expanded={expanded}
          aria-controls={bodyId}
          data-expanded={expanded || undefined}
          onClick={onToggle}
        >
          <IconChevronDown aria-hidden />
        </ActionIcon>
      </Group>
      <Collapse expanded={expanded} id={bodyId}>
        <Stack className={classes.compactBody}>
          {current !== undefined && (
            <div className={classes.compactActivity}>
              {running && runningStep && <StepIcon step={runningStep} getStepIcon={getStepIcon} />}
              <Text
                key={current}
                size="xs"
                className={classes.compactActivityText}
                data-swap={activityChanged || undefined}
                title={current}
              >
                {running ? <TextShimmer>{current}</TextShimmer> : current}
              </Text>
              {timed.startedAt !== undefined && (
                <Text span size="xs" className={classes.compactActivityTime}>
                  <TaskElapsed task={timed} />
                </Text>
              )}
            </div>
          )}
          {segments.length > 0 ? (
            <Progress.Root className={classes.segments} aria-hidden>
              {segments.map((segment) => (
                <Progress.Section
                  key={segment.id}
                  value={segment.percent}
                  withAria={false}
                  className={classes.segment}
                  data-status={segment.status}
                />
              ))}
            </Progress.Root>
          ) : (
            task.progress && (
              <Progress
                size="sm"
                value={getProgressPercent(task.progress)}
                color={task.status === 'failed' ? 'red' : undefined}
                classNames={{ section: classes.progressSection }}
                aria-label={task.progress.label ?? task.title}
              />
            )
          )}
          {finished.length > 0 && (
            <Stack component="ul" gap={0} className={classes.steps}>
              {finished.map((step) => {
                const duration = getStepDurationMs(step);
                return (
                  <li key={step.id} className={classes.step} data-status={step.status}>
                    <StepIcon step={step} getStepIcon={getStepIcon} />
                    <Text span size="xs" className={classes.stepTitle} title={step.title}>
                      {step.title}
                    </Text>
                    {step.status !== 'completed' && (
                      <VisuallyHidden>{getTaskStatusLabel(step.status, labels)}</VisuallyHidden>
                    )}
                    {duration !== undefined && (
                      <Text span size="xs" className={classes.stepTime}>
                        {formatStepDuration(duration)}
                      </Text>
                    )}
                  </li>
                );
              })}
            </Stack>
          )}
          {errors}
          {footer && (
            <Group gap="xs" wrap="nowrap" className={classes.compactFooter}>
              {actions}
              <Group gap="xs" wrap="nowrap" ml="auto" className={classes.footerEnd}>
                {steps.length > 0 && (
                  <Text
                    span
                    size="xs"
                    className={classes.position}
                    aria-label={labels.stepPositionName(position, steps.length)}
                    role="img"
                  >
                    {labels.stepPosition(position, steps.length)}
                  </Text>
                )}
                {onOpenLog && (
                  <Button
                    size="xs"
                    variant="subtle"
                    color="gray"
                    className={classes.logButton}
                    rightSection={<IconArrowUpRight size={12} aria-hidden />}
                    onClick={() => onOpenLog(task)}
                  >
                    {labels.openLog}
                  </Button>
                )}
              </Group>
            </Group>
          )}
        </Stack>
      </Collapse>
    </>
  );
}
