import type { ReactNode } from 'react';
import type { MantineColor } from '@mantine/core';

export type AgentLaneTaskStatus = 'running' | 'waiting' | 'done' | 'failed' | 'cancelled';

export type AgentLaneState = 'running' | 'waiting' | 'idle';

export type AgentLaneDecision = 'approved' | 'rejected';

export interface AgentLane {
  /** Stable id; tasks point at it with `agentId` */
  id: string;
  /** Name of the agent, shown next to its tile */
  name: string;
  /** Model that runs the agent, the muted line under the name, for example `Opus 5.5` */
  model?: string;
  /** Mantine color of the `AgentAvatar` with initials, used when there is no `icon` */
  color?: MantineColor;
  /** Logo or mark of the agent on a tile, a 14–16px icon; initials of `name` without it */
  icon?: ReactNode;
}

export interface AgentLaneTask {
  /** Stable id; keeps the block in place and is the target of `handoffTo` */
  id: string;
  /** Id of the agent whose lane holds the block */
  agentId: string;
  /** What the agent works on, a few words */
  title: string;
  /** `running` and `waiting` grow into now; `waiting` needs a person to approve or reject */
  status: AgentLaneTaskStatus;
  /** When the task started, epoch ms or a `Date` */
  start: number | Date;
  /** When the task ended; leave it out while it runs or waits */
  end?: number | Date;
  /** Two or three short points on what got done, shown when the block is opened */
  summary?: string[];
  /** Up to three small logos (React nodes) of the apps the task works with, shown before the title */
  tools?: ReactNode[];
  /** Id of the task of the next agent this one hands over to; a dashed curve joins the two blocks */
  handoffTo?: string;
  /** One sentence on what needs deciding, shown above Approve and Reject of a `waiting` task */
  ask?: string;
}

export interface AgentLanesLabels {
  /** Heading of the lanes, `Agents` by default */
  title: string;
  /** Running tasks in the header, `2 running` */
  running: (count: number) => string;
  /** Tasks that wait for a person in the header, `1 needs you` */
  needsYou: (count: number) => string;
  /** Chip with the time the lanes show, `Last 30m` */
  window: (range: string) => string;
  /** Mark at the right edge of the lanes */
  now: string;
  /** Label of a grid line, `−25m` */
  tick: (ago: string) => string;
  /** State of an agent with no running or waiting task */
  idle: string;
  /** State of an agent with a task that waits for a person */
  waiting: string;
  /** Status words of a task */
  status: Record<AgentLaneTaskStatus, string>;
  /** Accessible name of the lane of one agent, `Tasks of Ops, Gemini 3.8 Flash, needs you` */
  lane: (name: string, model: string | undefined, state: string | undefined) => string;
  /** Accessible name of a block, `Ops: Sync CRM – Failed, 7m` */
  taskName: (agent: string, title: string, status: string, duration: string) => string;
  /** Line in the details of a block that hands over, `Hands over to Writer` */
  handoff: (agent: string) => string;
  /** Accessible name of the decision of a waiting task, `Decide: Rotate API keys` */
  decide: (title: string) => string;
  /** Button that approves a waiting task */
  approve: string;
  /** Button that rejects a waiting task */
  reject: string;
  /** Button in the details that calls `onOpenTask` */
  open: string;
  /** Read politely when the number of waiting tasks changes, `1 task needs you` */
  announce: (count: number) => string;
  /** Title of the lanes without agents */
  emptyTitle: string;
  /** Text under the title of the lanes without agents */
  emptyDescription: string;
  /** Accessible name of the lanes while they load */
  loading: string;
}

export type AgentLanesLabelOverrides = Partial<Omit<AgentLanesLabels, 'status'>> & {
  status?: Partial<AgentLanesLabels['status']>;
};

export const DEFAULT_AGENT_LANES_LABELS: AgentLanesLabels = {
  title: 'Agents',
  running: (count) => `${count} running`,
  needsYou: (count) => `${count} needs you`,
  window: (range) => `Last ${range}`,
  now: 'now',
  tick: (ago) => `−${ago}`,
  idle: 'Idle',
  waiting: 'Needs you',
  status: {
    running: 'Running',
    waiting: 'Needs you',
    done: 'Done',
    failed: 'Failed',
    cancelled: 'Cancelled',
  },
  lane: (name, model, state) => [`Tasks of ${name}`, model, state].filter(Boolean).join(', '),
  taskName: (agent, title, status, duration) =>
    `${agent}: ${title} – ${status}${duration ? `, ${duration}` : ''}`,
  handoff: (agent) => `Hands over to ${agent}`,
  decide: (title) => `Decide: ${title}`,
  approve: 'Approve',
  reject: 'Reject',
  open: 'Open',
  announce: (count) =>
    count === 0 ? 'No task needs you' : `${count} ${count === 1 ? 'task needs' : 'tasks need'} you`,
  emptyTitle: 'No agents yet',
  emptyDescription: 'Each agent gets a lane here as soon as it starts its first task.',
  loading: 'Loading agents',
};

export function mergeAgentLanesLabels(overrides?: AgentLanesLabelOverrides): AgentLanesLabels {
  return {
    ...DEFAULT_AGENT_LANES_LABELS,
    ...overrides,
    status: { ...DEFAULT_AGENT_LANES_LABELS.status, ...overrides?.status },
  };
}

export const DEFAULT_AGENT_LANES_RANGE = 30 * 60_000;

const MIN_RANGE = 10_000;
const MAX_TICKS = 6;
const TIME_STEPS = [
  1_000,
  2_000,
  5_000,
  10_000,
  15_000,
  30_000,
  60_000,
  2 * 60_000,
  5 * 60_000,
  10 * 60_000,
  15 * 60_000,
  30 * 60_000,
  60 * 60_000,
  2 * 3_600_000,
  3 * 3_600_000,
  6 * 3_600_000,
  12 * 3_600_000,
  24 * 3_600_000,
];

export function toEpoch(value: number | Date | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  const time = value instanceof Date ? value.getTime() : value;
  return Number.isFinite(time) ? time : undefined;
}

export function normalizeRange(range: number | undefined): number {
  return typeof range === 'number' && Number.isFinite(range) && range > 0
    ? Math.max(MIN_RANGE, range)
    : DEFAULT_AGENT_LANES_RANGE;
}

export function getTickStep(range: number): number {
  return TIME_STEPS.find((step) => range / step <= MAX_TICKS) ?? TIME_STEPS[TIME_STEPS.length - 1];
}

/** Grid lines as time before now, from the oldest to the newest; now itself and the left edge have none */
export function getLaneTicks(range: number): number[] {
  const step = getTickStep(range);
  const ticks: number[] = [];
  for (let ago = step; ago < range - step / 4; ago += step) {
    ticks.unshift(ago);
  }
  return ticks;
}

export function getTaskStatus(
  task: AgentLaneTask,
  decisions: Readonly<Record<string, AgentLaneDecision>> = {}
): AgentLaneTaskStatus {
  if (task.status !== 'waiting') {
    return task.status;
  }
  const decision = decisions[task.id];
  if (decision === 'approved') {
    return 'running';
  }
  return decision === 'rejected' ? 'cancelled' : 'waiting';
}

function isOpenEnded(status: AgentLaneTaskStatus) {
  return status === 'running' || status === 'waiting';
}

export function getTaskSpan(
  task: AgentLaneTask,
  status: AgentLaneTaskStatus,
  now: number,
  decidedAt?: number
): { start: number; end: number } | null {
  const start = toEpoch(task.start);
  if (start === undefined) {
    return null;
  }
  const end = isOpenEnded(status) ? now : (toEpoch(task.end) ?? decidedAt ?? start);
  return { start, end: Math.min(now, Math.max(start, end)) };
}

export function getAgentState(statuses: readonly AgentLaneTaskStatus[]): AgentLaneState {
  if (statuses.includes('waiting')) {
    return 'waiting';
  }
  return statuses.includes('running') ? 'running' : 'idle';
}

export interface AgentLaneBlock {
  task: AgentLaneTask;
  status: AgentLaneTaskStatus;
  /** Start of the block as a share of the window, 0 at its left edge */
  offset: number;
  /** Length of the block as a share of the window */
  extent: number;
  /** Time the task took or has been going, in ms */
  duration: number;
  /** The task started before the window */
  clipped: boolean;
}

export interface AgentLaneRow {
  agent: AgentLane;
  state: AgentLaneState;
  blocks: AgentLaneBlock[];
}

export interface AgentLaneHandoff {
  id: string;
  from: { lane: number; x: number };
  to: { lane: number; x: number };
  /** The task that takes over is running or waiting */
  live: boolean;
}

export interface AgentLanesLayout {
  rows: AgentLaneRow[];
  handoffs: AgentLaneHandoff[];
  running: number;
  waiting: number;
}

export function layoutLanes(
  agents: readonly AgentLane[],
  tasks: readonly AgentLaneTask[],
  {
    now,
    range,
    decisions = {},
    decidedAt = {},
  }: {
    now: number;
    range: number;
    decisions?: Readonly<Record<string, AgentLaneDecision>>;
    decidedAt?: Readonly<Record<string, number>>;
  }
): AgentLanesLayout {
  const from = now - range;
  const laneOf = new Map<string, number>();
  const rows: AgentLaneRow[] = [];
  agents.forEach((agent) => {
    if (laneOf.has(agent.id)) {
      return;
    }
    laneOf.set(agent.id, rows.length);
    rows.push({ agent, state: 'idle', blocks: [] });
  });

  const statuses = new Map<number, AgentLaneTaskStatus[]>();
  const placed = new Map<string, { lane: number; block: AgentLaneBlock }>();
  const seen = new Set<string>();
  let running = 0;
  let waiting = 0;

  for (const task of tasks) {
    const lane = laneOf.get(task.agentId);
    if (lane === undefined || seen.has(task.id)) {
      continue;
    }
    seen.add(task.id);
    const status = getTaskStatus(task, decisions);
    statuses.set(lane, [...(statuses.get(lane) ?? []), status]);
    if (status === 'running') {
      running += 1;
    }
    if (status === 'waiting') {
      waiting += 1;
    }
    const span = getTaskSpan(
      task,
      status,
      now,
      decisions[task.id] && task.status === 'waiting' ? (decidedAt[task.id] ?? now) : undefined
    );
    if (!span || span.end < from || span.start > now) {
      continue;
    }
    const left = Math.max(span.start, from);
    const block: AgentLaneBlock = {
      task,
      status,
      offset: (left - from) / range,
      extent: (span.end - left) / range,
      duration: span.end - span.start,
      clipped: span.start < from,
    };
    rows[lane].blocks.push(block);
    placed.set(task.id, { lane, block });
  }

  rows.forEach((row, lane) => {
    row.blocks.sort((a, b) => a.offset - b.offset);
    row.state = getAgentState(statuses.get(lane) ?? []);
  });

  const handoffs: AgentLaneHandoff[] = [];
  placed.forEach(({ lane, block }) => {
    const targetId = block.task.handoffTo;
    const target = targetId ? placed.get(targetId) : undefined;
    if (!target || target.lane === lane) {
      return;
    }
    handoffs.push({
      id: `${block.task.id}>${target.block.task.id}`,
      from: { lane, x: block.offset + block.extent },
      to: { lane: target.lane, x: target.block.offset },
      live: isOpenEnded(target.block.status),
    });
  });

  return { rows, handoffs, running, waiting };
}

/** Path of a hand-off curve in a box 1000 wide with lanes `laneHeight` tall */
export function handoffPath(handoff: AgentLaneHandoff, laneHeight: number): string {
  const x1 = handoff.from.x * 1000;
  const x2 = handoff.to.x * 1000;
  const y1 = (handoff.from.lane + 0.5) * laneHeight;
  const y2 = (handoff.to.lane + 0.5) * laneHeight;
  const bend = Math.max(12, Math.min(48, Math.abs(x2 - x1) / 2));
  return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
}
