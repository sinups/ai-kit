import { formatDuration } from '../../utils/format-elapsed';
import { getTaskElapsedMs, getTaskGroup } from '../task-utils';
import type { BackgroundTask, BackgroundTaskStatus } from '../types';

export interface TaskDetailLabels {
  /** Button of the compact card that opens the full log, `Log` by default */
  openLog: string;
  /** Visible step position of the compact card, `3/6` by default */
  stepPosition: (position: number, total: number) => string;
  /** Accessible name of the step position, `Step 3 of 6` by default */
  stepPositionName: (position: number, total: number) => string;
}

export const DEFAULT_TASK_DETAIL_LABELS: TaskDetailLabels = {
  openLog: 'Log',
  stepPosition: (position, total) => `${position}/${total}`,
  stepPositionName: (position, total) => `Step ${position} of ${total}`,
};

export interface TaskStepSegment {
  id: string;
  status: BackgroundTaskStatus;
  /** Share of the bar, 0–100; the segments of one bar add up to 100 */
  percent: number;
}

const MIN_SEGMENT_SHARE = 4;

export function getStepDurationMs(step: BackgroundTask): number | undefined {
  if (step.endedAt === undefined) {
    return undefined;
  }
  return getTaskElapsedMs(step, 0);
}

export function getStepPosition(steps: BackgroundTask[]): number {
  return steps.filter((step) => step.status !== 'queued').length;
}

export function getFinishedSteps(steps: BackgroundTask[], max: number): BackgroundTask[] {
  const finished = steps.filter((step) => getTaskGroup(step.status) === 'finished');
  return max > 0 ? finished.slice(-max) : [];
}

export function getStepSegments(steps: BackgroundTask[]): TaskStepSegment[] {
  if (steps.length === 0) {
    return [];
  }
  const known = steps
    .map(getStepDurationMs)
    .filter((value): value is number => value !== undefined && value > 0);
  const fallback =
    known.length > 0 ? known.reduce((sum, value) => sum + value, 0) / known.length : 1;
  const weights = steps.map((step) => {
    const duration = getStepDurationMs(step);
    return duration !== undefined && duration > 0 ? duration : fallback;
  });
  const total = weights.reduce((sum, value) => sum + value, 0);
  const shares = weights.map((weight) => Math.max(MIN_SEGMENT_SHARE, (weight / total) * 100));
  const scale = 100 / shares.reduce((sum, value) => sum + value, 0);
  return steps.map((step, index) => ({
    id: step.id,
    status: step.status,
    percent: shares[index] * scale,
  }));
}

export function formatStepDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) {
    return '';
  }
  if (ms >= 1000 && ms < 10_000) {
    return `${(Math.floor(ms / 100) / 10).toFixed(1)}s`;
  }
  return formatDuration(ms);
}
