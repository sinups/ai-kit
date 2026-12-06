import React from 'react';
import { Code, VisuallyHidden } from '@mantine/core';
import { IconCheck, IconClock, IconMinus, IconX } from '@tabler/icons-react';
import { useAnimationTime } from '../hooks/use-animation-clock';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import {
  formatPlanRunTime,
  formatPlanStepTime,
  getPlanRun,
  getPlanRunElapsed,
  getPlanStepStatus,
  type PlanStep,
  type PlanStepStatus,
} from './plan-steps';
import classes from './PlanSteps.module.css';

export interface PlanStepsLabels {
  /** Eyebrow over the title in the step view, `Plan · 5 steps` by default */
  stepCount: (count: number) => string;
  /** Status of a step read after its title, `Pending` by default */
  stepPending: string;
  /** `In progress` by default */
  stepRunning: string;
  /** `Done` by default */
  stepDone: string;
  /** `Failed` by default */
  stepFailed: string;
  /** `Skipped` by default */
  stepSkipped: string;
  /** Read before the time of a finished step, `took` by default */
  took: string;
  /** Footer while a step runs, `Running · 2 of 5` by default */
  runRunning: (position: number, total: number) => string;
  /** Footer once every step is done, `Done in 14s` or `Done` by default */
  runDone: (time: string) => string;
  /** Footer after a step failed, `Failed · 3 of 5` by default */
  runFailed: (position: number, total: number) => string;
  /** Read before `plan.estimate` in the header, `Estimated time` by default */
  estimate: string;
}

export const DEFAULT_PLAN_STEPS_LABELS: PlanStepsLabels = {
  stepCount: (count) => `Plan · ${count} ${count === 1 ? 'step' : 'steps'}`,
  stepPending: 'Pending',
  stepRunning: 'In progress',
  stepDone: 'Done',
  stepFailed: 'Failed',
  stepSkipped: 'Skipped',
  took: 'took',
  runRunning: (position, total) => `Running · ${position} of ${total}`,
  runDone: (time) => (time ? `Done in ${time}` : 'Done'),
  runFailed: (position, total) => `Failed · ${position} of ${total}`,
  estimate: 'Estimated time',
};

export function PlanEstimate({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  return (
    <span className={cx(classes.estimate, className)}>
      <IconClock size={14} className={classes.estimateIcon} aria-hidden />
      <VisuallyHidden>{`${label}: `}</VisuallyHidden>
      {value}
    </span>
  );
}

const STATUS_LABEL: Record<PlanStepStatus, keyof PlanStepsLabels> = {
  pending: 'stepPending',
  running: 'stepRunning',
  done: 'stepDone',
  failed: 'stepFailed',
  skipped: 'stepSkipped',
};

function useTicking(active: boolean) {
  return useAnimationTime({ intervalMs: 100, active, respectReducedMotion: false });
}

function StepTime({ step, status }: { step: PlanStep; status: PlanStepStatus }) {
  const live =
    status === 'running' && step.durationMs === undefined && step.startedAt !== undefined;
  const now = useTicking(live);
  const ms = live ? Math.max(0, now - (step.startedAt ?? now)) : step.durationMs;
  if (ms === undefined || status === 'pending') {
    return null;
  }
  return (
    <span className={classes.time} data-live={live || undefined}>
      {formatPlanStepTime(ms)}
    </span>
  );
}

function Marker({ status, index }: { status: PlanStepStatus; index: number }) {
  return (
    <span className={classes.marker} data-status={status} aria-hidden>
      {status === 'running' && <Spinner size={14} className={classes.spinner} />}
      {status === 'done' && <IconCheck size={12} stroke={2.5} />}
      {status === 'failed' && <IconX size={12} stroke={2.5} />}
      {status === 'skipped' && <IconMinus size={12} stroke={2.5} />}
      {status === 'pending' && <span className={classes.number}>{index + 1}</span>}
    </span>
  );
}

export interface PlanStepListProps {
  steps: PlanStep[];
  labels: PlanStepsLabels;
  /** Accessible name of the list, usually the plan title */
  label: string;
  className?: string;
}

export function PlanStepList({ steps, labels, label, className }: PlanStepListProps) {
  return (
    <ol
      className={cx(classes.list, className)}
      aria-label={label}
      data-started={steps.some((step) => getPlanStepStatus(step) !== 'pending') || undefined}
    >
      {steps.map((step, index) => {
        const status = getPlanStepStatus(step);
        const statusLabel = labels[STATUS_LABEL[status]] as string;
        return (
          <li
            key={step.id}
            className={classes.step}
            data-status={status}
            style={{ '--plan-steps-i': index } as React.CSSProperties}
            aria-current={status === 'running' ? 'step' : undefined}
          >
            <Marker status={status} index={index} />
            <div className={classes.main}>
              <span className={classes.name} dir="auto">
                {step.title}
                <VisuallyHidden>{`, ${statusLabel}`}</VisuallyHidden>
              </span>
              {(step.detail || step.tool) && (
                <span className={classes.sub}>
                  {step.detail && (
                    <span className={classes.detail} dir="auto">
                      {step.detail}
                    </span>
                  )}
                  {step.tool && <Code className={classes.tool}>{step.tool}</Code>}
                </span>
              )}
            </div>
            {status !== 'running' && status !== 'pending' && step.durationMs !== undefined && (
              <VisuallyHidden>{labels.took}</VisuallyHidden>
            )}
            <StepTime step={step} status={status} />
            {index < steps.length - 1 && <span className={classes.rail} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

export interface PlanRunStatusProps {
  steps: PlanStep[];
  labels: PlanStepsLabels;
  className?: string;
}

export function PlanRunStatus({ steps, labels, className }: PlanRunStatusProps) {
  const run = getPlanRun(steps);
  const ticking = run.status === 'running' && run.runningSince !== undefined;
  const now = useAnimationTime({ intervalMs: 1000, active: ticking, respectReducedMotion: false });
  if (run.status === 'idle') {
    return null;
  }
  const elapsed = getPlanRunElapsed(run, steps, now);
  const time = elapsed === undefined ? '' : formatPlanRunTime(elapsed);
  const text =
    run.status === 'running'
      ? labels.runRunning(run.position, run.total)
      : run.status === 'failed'
        ? labels.runFailed(run.position, run.total)
        : labels.runDone(time);
  return (
    <div className={cx(classes.run, className)} data-status={run.status}>
      <span className={classes.runIcon} aria-hidden>
        {run.status === 'running' && <Spinner size={14} className={classes.spinner} />}
        {run.status === 'done' && <IconCheck size={14} />}
        {run.status === 'failed' && <IconX size={14} />}
      </span>
      <span className={classes.runText} role="status">
        {text}
      </span>
      {run.status !== 'done' && time && <span className={classes.runTime}>{time}</span>}
    </div>
  );
}
