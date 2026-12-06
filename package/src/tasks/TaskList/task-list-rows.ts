import { getProgressPercent } from '../task-utils';
import type { BackgroundTask, BackgroundTaskProgress } from '../types';

export interface TaskListLabels {
  /** Chip of a row in `attentionIds` in the `rows` layout, `Needs you` by default */
  needsYou: string;
  /** Button of that row that calls `onSelect`, `Open` by default */
  openTask: string;
  /** Name read for the `2/4` fraction of a row when `progress.label` is not set, `2 of 4 done` by default */
  fractionName: (value: number, max: number) => string;
}

export const DEFAULT_TASK_LIST_LABELS: TaskListLabels = {
  needsYou: 'Needs you',
  openTask: 'Open',
  fractionName: (value, max) => `${value} of ${max} done`,
};

export type TaskRowTone = 'running' | 'attention' | 'success' | 'danger' | 'idle';

export interface TaskRowRing {
  /** Filled share of the ring, 0–100 */
  value: number;
  tone: TaskRowTone;
}

export function getTaskRowRing(task: BackgroundTask, attention = false): TaskRowRing {
  const tone: TaskRowTone = attention
    ? 'attention'
    : task.status === 'running'
      ? 'running'
      : task.status === 'completed'
        ? 'success'
        : task.status === 'failed'
          ? 'danger'
          : 'idle';
  if (task.status === 'completed' || task.status === 'failed') {
    return { value: 100, tone };
  }
  return { value: task.progress ? getProgressPercent(task.progress) : 0, tone };
}

export interface TaskFraction {
  value: number;
  max: number;
}

export function getTaskFraction(
  progress: BackgroundTaskProgress | undefined
): TaskFraction | undefined {
  if (!progress || progress.max === undefined || progress.max <= 0) {
    return undefined;
  }
  if (!Number.isInteger(progress.value) || !Number.isInteger(progress.max)) {
    return undefined;
  }
  return { value: Math.min(Math.max(0, progress.value), progress.max), max: progress.max };
}

export function formatTaskFraction(
  progress: BackgroundTaskProgress | undefined
): string | undefined {
  const fraction = getTaskFraction(progress);
  return fraction && `${fraction.value}/${fraction.max}`;
}
