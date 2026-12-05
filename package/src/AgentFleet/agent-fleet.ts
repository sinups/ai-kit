import type React from 'react';
import { formatCost } from '../model-settings/usage';
import type { BackgroundTask } from '../tasks/types';

export interface AgentFleetAgent extends BackgroundTask {
  /** Model that runs the agent, shown under its name; in the open tree it fills the line under the name of a sub-agent without `owner` */
  model?: string;
  /** Money the agent itself spent, without its sub-agents; the card of a lead agent adds up its whole branch */
  cost?: number;
  /** Logo or mark of the agent on the lead card, a 16px icon; the robot icon by default */
  icon?: React.ReactNode;
  /** Sub-agents the agent started, each one may start its own */
  children?: AgentFleetAgent[];
}

export type AgentFleetPhraseKind = 'attention' | 'failed' | 'running' | 'queued' | 'done' | 'none';

export interface AgentFleetBranchSummary {
  /** Sub-agents at every depth under the agent */
  total: number;
  /** Sub-agents for which `needsAttention` returns `true` */
  attention: number;
  /** Failed sub-agents that do not wait for a person */
  failed: number;
  /** Running sub-agents that do not wait for a person */
  running: number;
  /** Queued sub-agents */
  queued: number;
  /** Completed sub-agents */
  completed: number;
  /** Completed, failed and cancelled sub-agents */
  settled: number;
  /** Cost of the agent and every sub-agent, `undefined` when none has a cost */
  cost: number | undefined;
  /** The most urgent thing about the sub-agents: needs you, then failed, running, queued and done */
  phrase: AgentFleetPhraseKind;
}

export interface AgentFleetSummary {
  /** Lead agents */
  agents: number;
  /** Sub-agents at every depth */
  subAgents: number;
  /** Lead agents and sub-agents for which `needsAttention` returns `true` */
  attention: number;
  /** Running lead agents and sub-agents that do not wait for a person */
  running: number;
  /** Cost of the whole fleet, `undefined` when no agent has a cost */
  cost: number | undefined;
}

export interface AgentFleetLabels {
  /** Heading of the fleet, `Fleet` by default */
  title: string;
  /** Count of lead agents and sub-agents in the header, `4 agents / 14 sub-agents` by default */
  fleetCount: (agents: number, subAgents: number) => string;
  /** Agents that wait for a person, in the header and on a card, `1 needs you` by default */
  needsYou: (count: number) => string;
  /** Running lead agents and sub-agents in the header of the Modern look, `7 running` by default */
  runningCount: (count: number) => string;
  /** Phrase of a lead agent with failed sub-agents, `1 failed` by default */
  failed: (count: number) => string;
  /** Phrase of a lead agent with running sub-agents, `2/4 running` by default */
  running: (running: number, total: number) => string;
  /** Phrase of a lead agent whose sub-agents wait to start, `2 queued` by default */
  queued: (count: number) => string;
  /** Phrase of a lead agent whose sub-agents all ended, `All 3 done` or `2/3 done` by default */
  done: (completed: number, total: number) => string;
  /** Phrase of a lead agent without sub-agents, `No sub-agents` by default */
  noSubAgents: string;
  /** Accessible name of the open tree, `Sub-agents of Launch lead` by default */
  subAgentsOf: (name: string) => string;
  /** Read before the total cost of the fleet, `total cost` by default */
  totalCost: string;
  /** Tooltip of the cost on a lead card, `With its sub-agents` by default */
  branchCost: string;
  /** Title of the empty fleet, `No agents running` by default */
  emptyTitle: string;
  /** Text under the title of the empty fleet */
  emptyDescription: string;
  /** Accessible name of the list while it loads, `Loading agents` by default */
  loading: string;
}

export const DEFAULT_AGENT_FLEET_LABELS: AgentFleetLabels = {
  title: 'Fleet',
  fleetCount: (agents, subAgents) =>
    `${agents} ${agents === 1 ? 'agent' : 'agents'} / ${subAgents} ${
      subAgents === 1 ? 'sub-agent' : 'sub-agents'
    }`,
  needsYou: (count) => `${count} needs you`,
  runningCount: (count) => `${count} running`,
  failed: (count) => `${count} failed`,
  running: (running, total) => `${running}/${total} running`,
  queued: (count) => `${count} queued`,
  done: (completed, total) =>
    completed === total ? `All ${total} done` : `${completed}/${total} done`,
  noSubAgents: 'No sub-agents',
  subAgentsOf: (name) => `Sub-agents of ${name}`,
  totalCost: 'total cost',
  branchCost: 'With its sub-agents',
  emptyTitle: 'No agents running',
  emptyDescription: 'Lead agents show up here as soon as they start, each with its sub-agents.',
  loading: 'Loading agents',
};

export type NeedsAttention = (task: BackgroundTask) => boolean;

function sumCost(total: number | undefined, cost: number | undefined): number | undefined {
  if (cost === undefined || !Number.isFinite(cost)) {
    return total;
  }
  return (total ?? 0) + cost;
}

export function summarizeBranch(
  agent: AgentFleetAgent,
  needsAttention?: NeedsAttention
): AgentFleetBranchSummary {
  const summary: AgentFleetBranchSummary = {
    total: 0,
    attention: 0,
    failed: 0,
    running: 0,
    queued: 0,
    completed: 0,
    settled: 0,
    cost: sumCost(undefined, agent.cost),
    phrase: 'none',
  };
  const visit = (child: AgentFleetAgent) => {
    summary.total += 1;
    summary.cost = sumCost(summary.cost, child.cost);
    if (child.status === 'completed' || child.status === 'failed' || child.status === 'cancelled') {
      summary.settled += 1;
    }
    if (child.status === 'completed') {
      summary.completed += 1;
    }
    if (needsAttention?.(child)) {
      summary.attention += 1;
    } else if (child.status === 'failed') {
      summary.failed += 1;
    } else if (child.status === 'running') {
      summary.running += 1;
    } else if (child.status === 'queued') {
      summary.queued += 1;
    }
    child.children?.forEach(visit);
  };
  agent.children?.forEach(visit);
  summary.phrase =
    summary.total === 0
      ? 'none'
      : summary.attention > 0
        ? 'attention'
        : summary.failed > 0
          ? 'failed'
          : summary.running > 0
            ? 'running'
            : summary.queued > 0
              ? 'queued'
              : 'done';
  return summary;
}

export function getBranchPhrase(
  summary: AgentFleetBranchSummary,
  labels: AgentFleetLabels
): string {
  switch (summary.phrase) {
    case 'attention':
      return labels.needsYou(summary.attention);
    case 'failed':
      return labels.failed(summary.failed);
    case 'running':
      return labels.running(summary.running, summary.total);
    case 'queued':
      return labels.queued(summary.queued);
    case 'done':
      return labels.done(summary.completed, summary.total);
    default:
      return labels.noSubAgents;
  }
}

export function getSettledShare(summary: AgentFleetBranchSummary): number {
  return summary.total === 0 ? 0 : summary.settled / summary.total;
}

export function summarizeFleet(
  agents: readonly AgentFleetAgent[],
  needsAttention?: NeedsAttention
): AgentFleetSummary {
  const summary: AgentFleetSummary = {
    agents: agents.length,
    subAgents: 0,
    attention: 0,
    running: 0,
    cost: undefined,
  };
  const visit = (agent: AgentFleetAgent, lead: boolean) => {
    if (!lead) {
      summary.subAgents += 1;
    }
    if (needsAttention?.(agent)) {
      summary.attention += 1;
    } else if (agent.status === 'running') {
      summary.running += 1;
    }
    summary.cost = sumCost(summary.cost, agent.cost);
    agent.children?.forEach((child) => visit(child, false));
  };
  agents.forEach((agent) => visit(agent, true));
  return summary;
}

export function toTreeTasks(agents: readonly AgentFleetAgent[] | undefined): BackgroundTask[] {
  return (agents ?? []).map(({ model, cost: _cost, icon: _icon, children, ...task }) => ({
    ...task,
    owner: task.owner ?? (model ? { name: model } : undefined),
    lastActivity: task.lastActivity ?? task.description,
    children: children?.length ? toTreeTasks(children) : undefined,
  }));
}

export function resolveOpenId(
  agents: readonly AgentFleetAgent[],
  openId: string | null | undefined
): string | null {
  if (openId === null) {
    return null;
  }
  if (openId !== undefined && agents.some((agent) => agent.id === openId)) {
    return openId;
  }
  return openId === undefined ? (agents[0]?.id ?? null) : null;
}

export function defaultFormatFleetCost(amount: number): string {
  return formatCost(amount);
}

export interface FleetLinkLayout {
  /** Path of the connector in the coordinates of the body */
  path: string;
  /** Start point, where the dot sits on the edge of the open card */
  start: { x: number; y: number };
}

export interface FleetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const ELBOW = 8;
const NODE_ROW = 21;

function elbowPath(
  sx: number,
  sy: number,
  spine: number,
  targets: { x: number; y: number }[],
  horizontal: boolean
): string {
  return targets
    .map(({ x, y }) => {
      if (horizontal) {
        const dy = y - sy;
        const r = Math.min(ELBOW, Math.abs(dy) / 2, Math.abs(spine - sx), Math.abs(x - spine));
        if (r < 0.5) {
          return `M${sx} ${sy}H${x}`;
        }
        const dirY = Math.sign(dy);
        const dirX = Math.sign(x - sx) || 1;
        return `M${sx} ${sy}H${spine - dirX * r}Q${spine} ${sy} ${spine} ${sy + dirY * r}V${
          y - dirY * r
        }Q${spine} ${y} ${spine + dirX * r} ${y}H${x}`;
      }
      const r = Math.min(ELBOW, Math.abs(y - sy) / 2, Math.abs(x - sx));
      const dirX = Math.sign(x - sx) || 1;
      return `M${sx} ${sy}V${y - r}Q${sx} ${y} ${sx + dirX * r} ${y}H${x}`;
    })
    .join('');
}

export function layoutFleetLinks(
  card: FleetRect,
  nodes: FleetRect[],
  side: 'end' | 'start' | 'below'
): FleetLinkLayout | null {
  if (nodes.length === 0) {
    return null;
  }
  if (side === 'below') {
    const sx = card.left + NODE_ROW - 1;
    const sy = card.top + card.height;
    const targets = nodes.map((node) => ({ x: node.left, y: node.top + NODE_ROW }));
    return { path: elbowPath(sx, sy, sx, targets, false), start: { x: sx, y: sy } };
  }
  const sx = side === 'end' ? card.left + card.width : card.left;
  const sy = card.top + card.height / 2;
  const targets = nodes.map((node) => ({
    x: side === 'end' ? node.left : node.left + node.width,
    y: node.top + NODE_ROW,
  }));
  const nearest =
    side === 'end' ? Math.min(...targets.map((t) => t.x)) : Math.max(...targets.map((t) => t.x));
  const spine = Math.round(sx + (nearest - sx) / 2);
  return { path: elbowPath(sx, sy, spine, targets, true), start: { x: sx, y: sy } };
}

export function getBranchShift(
  cardCenter: number,
  branchTop: number,
  branchHeight: number,
  columnBottom: number
): number {
  const wanted = cardCenter - branchHeight / 2 - branchTop;
  const room = columnBottom - branchTop - branchHeight;
  return Math.max(0, Math.min(wanted, room));
}
