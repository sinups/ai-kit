import type React from 'react';
import { formatCost } from '../model-settings/usage';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';

export type HandoffAgentStatus = 'idle' | 'working' | 'blocked' | 'done' | 'failed';

export interface HandoffAgentTask {
  /** What the task is, for example `Reply to churned team` */
  title: string;
  /** Logo of the app or tool the task comes from, shown on a small tile */
  icon?: React.ReactNode;
  /** What the agent is doing with it right now, for example `Reading sources` */
  note?: string;
}

export interface HandoffAgent {
  /** Stable id; `from` and `to` of a handoff point at it */
  id: string;
  /** Role of the agent in the relay, for example `Researcher` */
  name: string;
  /** Model the agent runs on, for example `Opus 5.5` */
  model?: string;
  /** Money the agent has spent so far, formatted by `formatCost` */
  cost?: number;
  /** `idle` by default */
  status?: HandoffAgentStatus;
  /** What the agent does in the relay, one or two short sentences */
  description?: string;
  /** Logo or face of the agent on a tile; the first letter of `name` by default */
  icon?: React.ReactNode;
  /** Task the agent holds now */
  task?: HandoffAgentTask;
  /** Tasks waiting for the agent; the first one is shown as up next when it holds no task */
  queue?: HandoffAgentTask[];
}

export type HandoffContextKind = 'file' | 'source' | 'fact' | 'decision' | 'note';

export interface HandoffContextItem {
  /** Stable id within the handoff */
  id: string;
  /** What went along, for example `refund-policy.md` or `Tone: warm` */
  label: string;
  /** Picks the glyph before the label, `note` by default */
  kind?: HandoffContextKind;
  /** The item did not reach the next agent */
  lost?: boolean;
  /** Why a lost item was dropped, shown when it is opened */
  reason?: string;
}

export type HandoffStatus = 'running' | 'done' | 'warning' | 'failed';

export interface Handoff {
  /** Stable id */
  id: string;
  /** Id of the agent that handed the task on */
  from: string;
  /** Id of the agent that received it */
  to: string;
  /** Task that was handed on */
  title: string;
  /** Logo of the app or tool the task comes from */
  icon?: React.ReactNode;
  /** Context that went along, lost items included */
  items: HandoffContextItem[];
  /** `running` while the receiving agent works on it, `done` by default */
  status?: HandoffStatus;
  /** Word next to the status, for example `Looks good` or `2 claims unchecked`; a default word of the status otherwise */
  note?: string;
}

export interface HandoffTrailLabels {
  /** Accessible name of the whole relay */
  title: string;
  /** Accessible name of the column of handoffs between two agents */
  handedFrom: (from: string, to: string) => string;
  /** Status word of an agent without work */
  statusIdle: string;
  /** Status word of an agent at work */
  statusWorking: string;
  /** Status word of an agent that cannot go on without help */
  statusBlocked: string;
  /** Status word of an agent that finished its part */
  statusDone: string;
  /** Status word of an agent that failed */
  statusFailed: string;
  /** Read before the cost of an agent */
  cost: string;
  /** Shown in an agent card without a task or a queue */
  ready: string;
  /** Shown before the first queued task */
  upNext: string;
  /** Number of queued tasks after the first one, `+2` */
  more: (count: number) => string;
  /** Read for the number of queued tasks after the first one, `2 more` */
  moreTitle: (count: number) => string;
  /** Word of a handoff the receiving agent works on, `With Writer` */
  handoffRunning: (to: string) => string;
  /** Word of a finished handoff */
  handoffDone: string;
  /** Word of a handoff that needs a look */
  handoffWarning: string;
  /** Word of a failed handoff */
  handoffFailed: string;
  /** Number of context items, `3 items` */
  items: (count: number) => string;
  /** Number of dropped items, `1 dropped` */
  dropped: (count: number) => string;
  /** Description of a handoff without context */
  noContext: string;
  /** Shown in a column without handoffs */
  emptyColumn: string;
  /** Accessible name of the list of context items */
  contextPassed: string;
  /** Read after the label of a lost item */
  lost: string;
  /** Reason of a lost item without one */
  noReason: string;
  /** Button that puts a lost item back */
  addBack: string;
  /** Polite summary for screen readers */
  summary: (agents: number, handoffs: number, dropped: number) => string;
  /** Title of a relay without agents */
  empty: string;
  /** Text under the title of a relay without agents */
  emptyDescription: string;
  /** Accessible name of the relay while it loads */
  loading: string;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const DEFAULT_HANDOFF_TRAIL_LABELS: HandoffTrailLabels = {
  title: 'Handoff trail',
  handedFrom: (from, to) => `Handed from ${from} to ${to}`,
  statusIdle: 'Idle',
  statusWorking: 'Working',
  statusBlocked: 'Blocked',
  statusDone: 'Done',
  statusFailed: 'Failed',
  cost: 'Cost so far',
  ready: 'Ready for a task',
  upNext: 'Up next',
  more: (count) => `+${count}`,
  moreTitle: (count) => `${count} more`,
  handoffRunning: (to) => `With ${to}`,
  handoffDone: 'Received',
  handoffWarning: 'Needs a look',
  handoffFailed: 'Failed',
  items: (count) => plural(count, 'item', 'items'),
  dropped: (count) => `${count} dropped`,
  noContext: 'No context passed',
  emptyColumn: 'Nothing handed over yet',
  contextPassed: 'Context passed',
  lost: 'dropped',
  noReason: 'No reason given',
  addBack: 'Add back',
  summary: (agents, handoffs, dropped) =>
    [
      plural(agents, 'agent', 'agents'),
      plural(handoffs, 'handoff', 'handoffs'),
      dropped > 0 ? `${plural(dropped, 'item', 'items')} dropped` : '',
    ]
      .filter(Boolean)
      .join(', '),
  empty: 'No agents in this relay',
  emptyDescription: 'Add the agents in the order they pass the task on.',
  loading: 'Loading the relay',
};

export const HANDOFF_AGENT_UI_STATUS: Record<HandoffAgentStatus, AgentUiStatus> = {
  idle: 'idle',
  working: 'running',
  blocked: 'warning',
  done: 'success',
  failed: 'error',
};

export const HANDOFF_UI_STATUS: Record<HandoffStatus, AgentUiStatus> = {
  running: 'running',
  done: 'success',
  warning: 'warning',
  failed: 'error',
};

export interface HandoffColumn {
  from: HandoffAgent;
  to: HandoffAgent;
  index: number;
  handoffs: Handoff[];
}

/** Columns between every two neighbouring agents; a handoff lands in the column after its `from` agent, one whose `from` is unknown or the last agent is left out */
export function groupHandoffs(agents: HandoffAgent[], handoffs: Handoff[]): HandoffColumn[] {
  const columns: HandoffColumn[] = agents.slice(0, -1).map((from, index) => ({
    from,
    to: agents[index + 1],
    index,
    handoffs: [],
  }));
  const indexById = new Map(agents.map((agent, index) => [agent.id, index]));
  for (const handoff of handoffs) {
    const index = indexById.get(handoff.from);
    if (index !== undefined && index < columns.length) {
      columns[index].handoffs.push(handoff);
    }
  }
  return columns;
}

export function splitHandoffItems(handoff: Handoff) {
  return {
    kept: handoff.items.filter((item) => !item.lost),
    lost: handoff.items.filter((item) => item.lost),
  };
}

export function getAgentStatusLabel(status: HandoffAgentStatus, labels: HandoffTrailLabels) {
  switch (status) {
    case 'working':
      return labels.statusWorking;
    case 'blocked':
      return labels.statusBlocked;
    case 'done':
      return labels.statusDone;
    case 'failed':
      return labels.statusFailed;
    default:
      return labels.statusIdle;
  }
}

export function getHandoffWord(
  handoff: Handoff,
  toName: string,
  labels: HandoffTrailLabels
): string {
  if (handoff.note) {
    return handoff.note;
  }
  switch (handoff.status ?? 'done') {
    case 'running':
      return labels.handoffRunning(toName);
    case 'warning':
      return labels.handoffWarning;
    case 'failed':
      return labels.handoffFailed;
    default:
      return labels.handoffDone;
  }
}

export function countDropped(handoffs: Handoff[]): number {
  return handoffs.reduce((total, handoff) => total + splitHandoffItems(handoff).lost.length, 0);
}

export function defaultFormatHandoffCost(amount: number): string {
  return formatCost(amount);
}
