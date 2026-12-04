import type { BackgroundTaskLabels, BackgroundTaskSummary } from '../types';

export type TaskStatusPillPartKind = 'running' | 'queued' | 'failed' | 'completed' | 'cancelled';

export interface TaskStatusPillPart {
  kind: TaskStatusPillPartKind;
  count: number;
  label: string;
}

export interface TaskStatusPillLabels {
  /** Name of the pill for screen readers, read before the counts */
  pillName: string;
  /** Word after the number of cancelled tasks, shown only when nothing else is left */
  pillCancelled: string;
}

export const DEFAULT_TASK_STATUS_PILL_LABELS: TaskStatusPillLabels = {
  pillName: 'Background tasks',
  pillCancelled: 'cancelled',
};

export function getTaskStatusPillParts(
  summary: BackgroundTaskSummary,
  labels: BackgroundTaskLabels & TaskStatusPillLabels
): TaskStatusPillPart[] {
  const parts: TaskStatusPillPart[] = [];
  if (summary.running > 0) {
    parts.push({ kind: 'running', count: summary.running, label: labels.pillRunning });
  }
  if (summary.queued > 0) {
    parts.push({ kind: 'queued', count: summary.queued, label: labels.pillQueued });
  }
  if (summary.failed > 0) {
    parts.push({ kind: 'failed', count: summary.failed, label: labels.pillFailed });
  }
  if (parts.length === 0 && summary.completed > 0) {
    parts.push({ kind: 'completed', count: summary.completed, label: labels.pillCompleted });
  }
  if (parts.length === 0 && summary.cancelled > 0) {
    parts.push({ kind: 'cancelled', count: summary.cancelled, label: labels.pillCancelled });
  }
  return parts;
}

export function describeTaskStatusPill(
  parts: TaskStatusPillPart[],
  labels: Pick<TaskStatusPillLabels, 'pillName'> & Pick<BackgroundTaskLabels, 'pillEmpty'>
): string {
  const counts =
    parts.length > 0
      ? parts.map((part) => `${part.count} ${part.label}`).join(', ')
      : labels.pillEmpty;
  return `${labels.pillName}: ${counts}`;
}
