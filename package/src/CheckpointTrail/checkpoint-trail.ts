import type React from 'react';
import { formatCost } from '../model-settings/usage';
import type { RewindPoint } from '../message-actions/types';

export type CheckpointStatus = 'running' | 'done' | 'failed' | 'stopped';

export interface Checkpoint {
  /** Stable id; with checkpoints built from rewind points it is the id of the user message */
  id: string;
  /** What the agent had done when it saved the checkpoint */
  title: string;
  /** Checkpoint this one follows; by default the one before it in the list, `null` starts a new root. A checkpoint whose parent already has a later one opens a new attempt */
  parentId?: string | null;
  /** `running` while the agent works toward it, `failed` when the step broke, `stopped` when a rewind interrupted it; `done` by default */
  status?: CheckpointStatus;
  /** Small mark before the title, usually the logo of the tool or app the step worked with */
  icon?: React.ReactNode;
  /** Time since the start of the run, in milliseconds */
  at?: number;
  /** Number of files the step changed */
  files?: number;
  /** Money spent on the step; the header shows the total */
  cost?: number;
}

export interface CheckpointTrailRow {
  checkpoint: Checkpoint;
  index: number;
  status: CheckpointStatus;
  lane: number;
  parentIndex: number;
  parentLane: number;
  attempt: number;
  opensAttempt: boolean;
  live: boolean;
  head: boolean;
}

export interface CheckpointTrailLayout {
  rows: CheckpointTrailRow[];
  lanes: number;
  attempts: number;
  headId: string | undefined;
}

export interface CheckpointTrailLabels {
  /** Heading of the trail */
  title: string;
  /** Number of checkpoints in the header, `4 checkpoints` */
  checkpoints: (count: number) => string;
  /** Number of attempts in the header, shown from two on, `2 attempts` */
  attempts: (count: number) => string;
  /** Chip on the first checkpoint of a new attempt, `Attempt 2` */
  attempt: (index: number) => string;
  /** Files a step changed, `4 files` */
  files: (count: number) => string;
  /** Button that rewinds to a checkpoint */
  rewind: string;
  /** Read after the title of a checkpoint that can be rewound to */
  rewindHint: string;
  /** Read after the title of the checkpoint the agent stands on */
  current: string;
  /** Read after the title of a checkpoint of an attempt that was left */
  leftBehind: string;
  /** Read after the title of the checkpoint the agent works toward */
  running: string;
  /** Badge of a failed checkpoint */
  failed: string;
  /** Word of a checkpoint a rewind interrupted */
  stopped: string;
  /** Read before the total cost in the header */
  totalCost: string;
  /** Title of the empty trail */
  empty: string;
  /** Text under the title of the empty trail */
  emptyDescription: string;
  /** Accessible name of the trail while it loads */
  loading: string;
  /** Title of a checkpoint built from a user message without text, see `checkpointsFromRewindPoints` */
  untitled: string;
}

export const DEFAULT_CHECKPOINT_TRAIL_LABELS: CheckpointTrailLabels = {
  title: 'Checkpoints',
  checkpoints: (count) => `${count} ${count === 1 ? 'checkpoint' : 'checkpoints'}`,
  attempts: (count) => `${count} attempts`,
  attempt: (index) => `Attempt ${index}`,
  files: (count) => `${count} ${count === 1 ? 'file' : 'files'}`,
  rewind: 'Rewind',
  rewindHint: 'press Enter to rewind here',
  current: 'current',
  leftBehind: 'left behind',
  running: 'in progress',
  failed: 'Failed',
  stopped: 'Stopped',
  totalCost: 'total cost',
  empty: 'No checkpoints yet',
  emptyDescription: 'The agent saves one after each step it can come back to.',
  loading: 'Loading checkpoints',
  untitled: 'Message without text',
};

export function defaultFormatCheckpointTime(ms: number): string {
  const whole = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const seconds = String(whole % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

export function defaultFormatCheckpointCost(amount: number): string {
  return formatCost(amount);
}

type Run = { start: number; end: number; lane: number };

function resolveParent(checkpoint: Checkpoint, index: number, byId: Map<string, number>): number {
  if (checkpoint.parentId === null) {
    return -1;
  }
  if (checkpoint.parentId === undefined) {
    return index - 1;
  }
  const parent = byId.get(checkpoint.parentId);
  return parent !== undefined && parent < index ? parent : index - 1;
}

/** Lanes, attempts and the way to the head of a trail; the first child keeps its parent's lane, every later child opens a new attempt on the first lane free over its rows */
export function layoutCheckpointTrail(
  checkpoints: Checkpoint[],
  head?: string
): CheckpointTrailLayout {
  const byId = new Map<string, number>();
  checkpoints.forEach((checkpoint, index) => {
    if (!byId.has(checkpoint.id)) {
      byId.set(checkpoint.id, index);
    }
  });

  const parents = checkpoints.map((checkpoint, index) => resolveParent(checkpoint, index, byId));
  const hasChild = new Set<number>();
  const runOf: number[] = [];
  const runs: Run[] = [];
  const opens: boolean[] = [];

  parents.forEach((parent, index) => {
    if (parent >= 0 && !hasChild.has(parent)) {
      hasChild.add(parent);
      const run = runOf[parent];
      runOf[index] = run;
      runs[run].end = index;
      opens[index] = false;
      return;
    }
    if (parent >= 0) {
      hasChild.add(parent);
    }
    runOf[index] = runs.length;
    runs.push({ start: parent >= 0 ? parent : index, end: index, lane: 0 });
    opens[index] = runs.length > 1;
  });

  runs.forEach((run, runIndex) => {
    let lane = 0;
    while (
      runs
        .slice(0, runIndex)
        .some((other) => other.lane === lane && other.start <= run.end && run.start <= other.end)
    ) {
      lane += 1;
    }
    run.lane = lane;
  });

  const lastId = checkpoints[checkpoints.length - 1]?.id;
  const headIndex = head !== undefined && byId.has(head) ? byId.get(head)! : byId.get(lastId ?? '');
  const onPath = new Set<number>();
  for (let index = headIndex ?? -1; index >= 0; index = parents[index]) {
    onPath.add(index);
  }

  const rows = checkpoints.map((checkpoint, index): CheckpointTrailRow => {
    const status = checkpoint.status ?? 'done';
    const parent = parents[index];
    const live = onPath.has(index) || (status === 'running' && parent >= 0 && parent === headIndex);
    return {
      checkpoint,
      index,
      status,
      lane: runs[runOf[index]].lane,
      parentIndex: parent,
      parentLane: parent >= 0 ? runs[runOf[parent]].lane : runs[runOf[index]].lane,
      attempt: runOf[index] + 1,
      opensAttempt: opens[index],
      live,
      head: index === headIndex,
    };
  });

  return {
    rows,
    lanes: runs.reduce((max, run) => Math.max(max, run.lane + 1), checkpoints.length ? 1 : 0),
    attempts: runs.length,
    headId: headIndex === undefined ? undefined : checkpoints[headIndex].id,
  };
}

export function getTotalCheckpointCost(checkpoints: Checkpoint[]): number | undefined {
  let total: number | undefined;
  for (const checkpoint of checkpoints) {
    if (typeof checkpoint.cost === 'number' && Number.isFinite(checkpoint.cost)) {
      total = (total ?? 0) + checkpoint.cost;
    }
  }
  return total === undefined ? undefined : Math.round(total * 100) / 100;
}

/** Whether Rewind is offered by default: any checkpoint but the head and one the agent still works toward */
export function canRewindByDefault(row: CheckpointTrailRow): boolean {
  return !row.head && row.status !== 'running';
}

/** Checkpoints of a conversation from `buildRewindPoints`: oldest first, one per user message, timed from the first one */
export function checkpointsFromRewindPoints(
  points: RewindPoint[],
  untitled: string = DEFAULT_CHECKPOINT_TRAIL_LABELS.untitled
): Checkpoint[] {
  const ordered = [...points].sort((a, b) => a.index - b.index);
  const start = ordered.find((point) => point.createdAt)?.createdAt?.getTime();
  return ordered.map((point) => ({
    id: point.messageId,
    title: point.preview || untitled,
    at: start !== undefined && point.createdAt ? point.createdAt.getTime() - start : undefined,
  }));
}
