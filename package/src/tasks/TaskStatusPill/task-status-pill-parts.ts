import type { BackgroundTaskLabels, BackgroundTaskSummary } from '../types';

export type TaskStatusPillPartKind =
  | 'running'
  | 'needsYou'
  | 'queued'
  | 'failed'
  | 'completed'
  | 'cancelled';

export interface TaskStatusPillPart {
  /** Status group the part counts */
  kind: TaskStatusPillPartKind;
  /** Number of tasks in the group */
  count: number;
  /** Word after the number, from the labels */
  label: string;
}

export interface TaskStatusPillLabels {
  /** Name of the pill for screen readers, read before the counts, `Background tasks` by default */
  pillName: string;
  /** Word after the number of cancelled tasks, shown only when nothing else is left, `cancelled` by default */
  pillCancelled: string;
  /** Word after the number of tasks waiting for the person, `needs you` by default */
  pillNeedsYou: string;
}

export const DEFAULT_TASK_STATUS_PILL_LABELS: TaskStatusPillLabels = {
  pillName: 'Background tasks',
  pillCancelled: 'cancelled',
  pillNeedsYou: 'needs you',
};

export function getTaskStatusPillParts(
  summary: BackgroundTaskSummary,
  labels: BackgroundTaskLabels & TaskStatusPillLabels,
  needsYou = 0
): TaskStatusPillPart[] {
  const parts: TaskStatusPillPart[] = [];
  if (summary.running > 0) {
    parts.push({ kind: 'running', count: summary.running, label: labels.pillRunning });
  }
  if (needsYou > 0) {
    parts.push({ kind: 'needsYou', count: needsYou, label: labels.pillNeedsYou });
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
