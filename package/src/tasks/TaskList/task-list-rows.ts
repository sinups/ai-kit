import { getProgressPercent } from '../task-utils';
import type { BackgroundTask, BackgroundTaskProgress } from '../types';

export interface TaskListLabels {
  /** Chip of a row in `attentionIds` in the `rows` layout, `Needs you` by default */
  needsYou: string;
  /** Button of that row that calls `onSelect`, `Open` by default */
  openTask: string;
}

export const DEFAULT_TASK_LIST_LABELS: TaskListLabels = {
  needsYou: 'Needs you',
  openTask: 'Open',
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

export function formatTaskFraction(
  progress: BackgroundTaskProgress | undefined
): string | undefined {
  if (!progress || progress.max === undefined || progress.max <= 0) {
    return undefined;
  }
  if (!Number.isInteger(progress.value) || !Number.isInteger(progress.max)) {
    return undefined;
  }
  return `${Math.min(Math.max(0, progress.value), progress.max)}/${progress.max}`;
}
