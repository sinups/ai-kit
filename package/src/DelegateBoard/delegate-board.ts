import type React from 'react';
import type { ModelOption } from '../types';

export type DelegateMode = 'auto' | 'manual';

export interface DelegateTaskTool {
  /** Name of the tool or service the task touches, read in the tooltip: `GitHub` */
  name: string;
  /** Small mark of the tool, shown 12px in front of the estimate */
  icon?: React.ReactNode;
}

export interface DelegateTask {
  /** Stable id, unique in `tasks` */
  id: string;
  /** Short name of the work: `Fix flaky checkout test` */
  title: string;
  /** Expected work time in ms; adds to the Busy until time of the agent that takes it */
  estimate: number;
  /** Tools or services the task touches, shown as marks before the estimate */
  tools?: DelegateTaskTool[];
  /** Id of the agent whose queue holds the task; empty or unknown means Unassigned */
  agentId?: string | null;
}

export interface DelegateAgent {
  /** Stable id, unique in `agents`; tasks point at it with `agentId` */
  id: string;
  /** Name of the agent: `Researcher` */
  name: string;
  /** Model the agent runs; its name and version show under the agent name, its `icon` on the tile */
  model?: ModelOption;
  /** Mark on the tile instead of the model icon */
  avatar?: React.ReactNode;
  /** Ms left on the first task of its queue, the one it runs now; the whole estimate of that task when left out */
  remaining?: number;
  /** Cost of one minute of its work, shown after the model, as the price of a hand-off and in the total */
  rate?: number;
  /** `false` marks the agent Offline: it takes no hand-offs; `true` by default */
  available?: boolean;
}

export interface DelegateSuggestion {
  /** Task the hand-off would move */
  taskId: string;
  /** Agent that would take it */
  agentId: string;
}

export interface DelegateHandoff {
  /** Moment the agent would be free after taking the task, in ms */
  until: number;
  /** Time the task adds, in ms */
  added: number;
  /** Cost of the task at the rate of the agent; undefined without `rate` */
  cost?: number;
}

export interface DelegateBoardLabels {
  /** Heading of the board and its accessible name */
  title: string;
  /** Hint after the heading in manual mode */
  hint: string;
  /** Hint after the heading in Auto mode */
  hintAuto: string;
  /** Label of the Auto switch */
  auto: string;
  /** Heading of the pile of unassigned tasks */
  unassigned: string;
  /** Heading of the agents column */
  agents: string;
  /** Pile without tasks */
  allHandedOut: string;
  /** Title of the empty state without agents */
  noAgents: string;
  /** Description of the empty state without agents */
  noAgentsDescription: string;
  /** Load tag of an agent with an empty queue */
  free: string;
  /** Load tag of an agent with `available: false` */
  offline: string;
  /** Name of the running task, for screen readers */
  running: string;
  /** Accessible name of the loading state */
  loading: string;
  /** How to move a task, the description of every task button */
  howTo: string;
  /** Formats every cost */
  cost: (amount: number) => string;
  /** Rate after the model: `$0.08/min` */
  rate: (cost: string) => string;
  /** Total cost of every queue: `$2.16 in queues` */
  inQueues: (cost: string) => string;
  /** Estimate of a task: `~20 min` */
  estimate: (ms: number) => string;
  /** Clock time of a moment: `23:42`, with the weekday when it is not today: `Sun 00:18` */
  time: (at: number, now: number) => string;
  /** Load tag of a busy agent */
  busyUntil: (time: string) => string;
  /** Preview of a hand-off on the agent: `+20m until 00:18` */
  preview: (added: number, time: string) => string;
  /** Price of a hand-off: `+$1.20` */
  addedCost: (cost: string) => string;
  /** Chip for the queued tasks past `maxVisibleQueue`: `+2` */
  more: (count: number) => string;
  /** Accessible name of the queue of an agent */
  queue: (agent: string) => string;
  /** Accessible name of a drop target */
  handTo: (task: string, agent: string, preview: string) => string;
  /** Accessible name of the Unassigned drop target */
  putBack: (task: string) => string;
  /** Announced when a task is picked up */
  announcePicked: (task: string) => string;
  /** Announced after a hand-off */
  announceAssigned: (task: string, agent: string) => string;
  /** Announced when a task goes back to Unassigned */
  announceUnassigned: (task: string) => string;
  /** Announced when a picked task is put back without a hand-off */
  announceCancelled: (task: string) => string;
}

const MINUTE = 60_000;

function minutes(ms: number) {
  return Math.max(0, Math.round(ms / MINUTE));
}

/** `20 min`, `1 h 5 min`, `<1 min` */
export function formatDelegateMinutes(ms: number): string {
  const total = minutes(ms);
  if (total < 1) {
    return '<1 min';
  }
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

function shortMinutes(ms: number) {
  const total = Math.max(1, minutes(ms));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) {
    return `${rest}m`;
  }
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** `23:42` today, `Sun 00:18` on another day, in the local time zone */
export function formatDelegateTime(at: number, now: number): string {
  const date = new Date(at);
  const clock = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return sameDay(date, new Date(now))
    ? clock
    : `${date.toLocaleDateString('en-US', { weekday: 'short' })} ${clock}`;
}

export const DEFAULT_DELEGATE_BOARD_LABELS: DelegateBoardLabels = {
  title: 'Delegate',
  hint: 'Drag a task onto an agent',
  hintAuto: 'New tasks go to whoever is free first',
  auto: 'Auto',
  unassigned: 'Unassigned',
  agents: 'Agents',
  allHandedOut: 'Everything is handed out',
  noAgents: 'No agents to hand work to',
  noAgentsDescription: 'Add an agent and the tasks can be handed to it.',
  free: 'Free',
  offline: 'Offline',
  running: 'Running',
  loading: 'Loading the board',
  howTo:
    'Drag onto an agent, or press Enter, choose an agent with the arrow keys and press Enter again. Number keys hand it over at once.',
  cost: (amount) => `$${amount.toFixed(2)}`,
  rate: (cost) => `${cost}/min`,
  inQueues: (cost) => `${cost} in queues`,
  estimate: (ms) => (ms < 30_000 ? formatDelegateMinutes(ms) : `~${formatDelegateMinutes(ms)}`),
  time: formatDelegateTime,
  busyUntil: (time) => `Busy until ${time}`,
  preview: (added, time) => `+${shortMinutes(added)} until ${time}`,
  addedCost: (cost) => `+${cost}`,
  more: (count) => `+${count}`,
  queue: (agent) => `${agent}'s queue`,
  handTo: (task, agent, preview) => `Hand ${task} to ${agent}, ${preview}`,
  putBack: (task) => `Put ${task} back to Unassigned`,
  announcePicked: (task) =>
    `Picked up ${task}. Choose an agent with the arrow keys, Enter to hand it over, Escape to put it back.`,
  announceAssigned: (task, agent) => `${task} → ${agent}`,
  announceUnassigned: (task) => `${task} → Unassigned`,
  announceCancelled: (task) => `${task} put back`,
};

/** Tasks per agent id in their order in `tasks`, and the unassigned ones */
export function groupDelegateTasks(
  agents: DelegateAgent[],
  tasks: DelegateTask[]
): { queues: Map<string, DelegateTask[]>; unassigned: DelegateTask[] } {
  const queues = new Map<string, DelegateTask[]>(agents.map((agent) => [agent.id, []]));
  const unassigned: DelegateTask[] = [];
  for (const task of tasks) {
    const queue = task.agentId ? queues.get(task.agentId) : undefined;
    if (queue) {
      queue.push(task);
    } else {
      unassigned.push(task);
    }
  }
  return { queues, unassigned };
}

/** Work left in a queue in ms: what remains of the running first task plus every task after it */
export function getQueueWork(agent: DelegateAgent, queue: DelegateTask[]): number {
  if (queue.length === 0) {
    return 0;
  }
  const first = Math.max(0, agent.remaining ?? queue[0].estimate);
  return queue.slice(1).reduce((sum, task) => sum + Math.max(0, task.estimate), first);
}

/** Moment the agent is free; `now` when its queue is empty */
export function getBusyUntil(agent: DelegateAgent, queue: DelegateTask[], now: number): number {
  return now + getQueueWork(agent, queue);
}

/** What handing `task` to `agent` would change */
export function getHandoff(
  agent: DelegateAgent,
  queue: DelegateTask[],
  task: DelegateTask,
  now: number
): DelegateHandoff {
  const rest = queue.filter((item) => item.id !== task.id);
  const added = Math.max(0, task.estimate);
  return {
    until: getBusyUntil(agent, rest, now) + added,
    added,
    cost: agent.rate === undefined ? undefined : (agent.rate * added) / MINUTE,
  };
}

/** Cost of the work left in every queue */
export function getQueuesCost(
  agents: DelegateAgent[],
  queues: Map<string, DelegateTask[]>
): number | undefined {
  const priced = agents.filter((agent) => agent.rate !== undefined);
  if (priced.length === 0) {
    return undefined;
  }
  return priced.reduce(
    (sum, agent) =>
      sum + ((agent.rate ?? 0) * getQueueWork(agent, queues.get(agent.id) ?? [])) / MINUTE,
    0
  );
}

/** Available agent that is free first; the earlier one in `agents` wins a tie */
export function getFreeFirstAgent(
  agents: DelegateAgent[],
  queues: Map<string, DelegateTask[]>,
  now: number
): DelegateAgent | undefined {
  let best: DelegateAgent | undefined;
  let bestUntil = Infinity;
  for (const agent of agents) {
    if (agent.available === false) {
      continue;
    }
    const until = getBusyUntil(agent, queues.get(agent.id) ?? [], now);
    if (until < bestUntil) {
      best = agent;
      bestUntil = until;
    }
  }
  return best;
}

/** `tasks` with the task moved to the end of the queue of `agentId`, or back to Unassigned for `null` */
export function moveDelegateTask(
  tasks: DelegateTask[],
  taskId: string,
  agentId: string | null
): DelegateTask[] {
  const task = tasks.find((item) => item.id === taskId);
  if (!task) {
    return tasks;
  }
  return [...tasks.filter((item) => item.id !== taskId), { ...task, agentId }];
}
