import type React from 'react';
import type {
  ToolApprovalCardDecision,
  ToolApprovalCardTarget,
} from '../approvals/ToolApprovalCard';
import type { ToolApprovalRequest, ToolApprovals } from '../approvals/approval-context';
import type { JsonSchema } from '../primitives/SchemaView/schema';
import type { ToolApprovalRisk } from '../tools/ToolApprovalFooter';
import type { ToolPart } from '../types';

export type ApprovalQueueDecision = ToolApprovalCardDecision;

/** One request of the run: open while `decision` is empty, decided once it is set */
export type ApprovalQueueItem = {
  /** Stable id, for example the `toolCallId` of the call */
  id: string;
  /** Tool the agent wants to call */
  tool: ToolApprovalCardTarget;
  /** Server the tool belongs to, for example the MCP server */
  server?: ToolApprovalCardTarget;
  /** What exactly happens, in one line: `Email 1,284 trial users`. The tool name by default */
  title?: string;
  /** Name of the agent that asks, `The agent` by default */
  agent?: string;
  /** Why it needs a person, in one line */
  reason?: React.ReactNode;
  /** Arguments of the call: the input of the tool, or lines prepared by the host */
  params?: unknown;
  /** Input schema of the tool: gives the order and the titles of the arguments */
  schema?: JsonSchema;
  /** How risky the call is, shown as a badge on the card */
  risk?: ToolApprovalRisk;
  /** When the agent asked, already formatted: `1m ago` */
  at?: React.ReactNode;
  /** Steps of the run that wait for this request */
  holds?: string[];
  /** Anything shown under the arguments, for example a `DiffView` of the change */
  details?: React.ReactNode;
  /** Offers `Always allow`, `true` by default */
  allowAlways?: boolean;
  /** Decision made by the host. Leave it out to let the queue remember the answer itself; `null` keeps the request open until the host sets it */
  decision?: ApprovalQueueDecision | null;
};

export interface ApprovalQueueLabels {
  /** Heading of the block, `Approvals` by default */
  title: string;
  /** Status while requests wait, `Waiting on you` by default */
  waiting: string;
  /** Status of a live run with nothing open, `Running` by default */
  running: string;
  /** Status of a finished run with nothing open, `Done` by default */
  done: string;
  /** Status when the requests could not be loaded, `Not loaded` by default */
  failed: string;
  /** Value of every counter when the requests could not be loaded, `–` by default */
  unknown: string;
  /** What a screen reader says for a counter that could not be loaded, `Unknown` by default */
  unknownSpoken: string;
  /** Counter of open requests, `Waiting on you` by default */
  waitingStat: string;
  /** Counter of decided requests, `Decided` by default */
  decidedStat: string;
  /** Summary of the run, `Run` by default */
  runStat: string;
  /** Value of the decided counter, `1/3` by default */
  decidedOf: (decided: number, total: number) => string;
  /** Run summary while requests hold steps, `Paused – 3 steps wait on 2 requests` by default */
  runHeld: (steps: number, requests: number) => string;
  /** Run summary while requests wait and hold nothing named, `Paused – 2 requests wait` by default */
  runWaiting: (requests: number) => string;
  /** Run summary of a live run with nothing open, `Running` by default */
  runRunning: string;
  /** Run summary of a finished run with nothing open, `Nothing waits on you` by default */
  runDone: string;
  /** Start of the line under the stack, `Holds 2 steps:` by default */
  holds: (steps: number) => string;
  /** Position in the stack, `1 of 2` by default */
  page: (position: number, total: number) => string;
  /** Button that shows the previous request, `Previous request` by default */
  previous: string;
  /** Button that shows the next request, `Next request` by default */
  next: string;
  /** Accessible name of the stack, `2 requests waiting, 1 of 2` by default */
  stack: (total: number, position: number) => string;
  /** Heading of the list of decided requests, `Decided` by default */
  decided: string;
  /** Outcome of `Allow once`, `Allowed once` by default */
  allowedOnce: string;
  /** Outcome of `Always allow`, `Always allowed` by default */
  allowedAlways: string;
  /** Outcome of `Decline`, `Declined` by default */
  declined: string;
  /** Label over the arguments of a decided request, `Arguments` by default */
  arguments: string;
  /** Title with no requests at all, `Nothing to approve` by default */
  emptyTitle: string;
  /** Description with no requests at all */
  emptyDescription: string;
  /** Title once every request is decided, `All requests decided` by default */
  doneTitle: string;
  /** Description once every request is decided and the run goes on */
  doneLiveDescription: string;
  /** Description once every request is decided and the run is over */
  doneDescription: string;
  /** Announcement after a decision, `Allowed once: Email trial users. 1 request left.` by default */
  announce: (outcome: string, title: string, left: number) => string;
  /** Accessible name of the loading placeholder, `Loading approvals` by default */
  loading: string;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const DEFAULT_APPROVAL_QUEUE_LABELS: ApprovalQueueLabels = {
  title: 'Approvals',
  waiting: 'Waiting on you',
  running: 'Running',
  done: 'Done',
  failed: 'Not loaded',
  unknown: '–',
  unknownSpoken: 'Unknown',
  waitingStat: 'Waiting on you',
  decidedStat: 'Decided',
  runStat: 'Run',
  decidedOf: (decided, total) => `${decided}/${total}`,
  runHeld: (steps, requests) =>
    `Paused – ${plural(steps, 'step', 'steps')} ${steps === 1 ? 'waits' : 'wait'} on ${plural(requests, 'request', 'requests')}`,
  runWaiting: (requests) =>
    `Paused – ${plural(requests, 'request', 'requests')} ${requests === 1 ? 'waits' : 'wait'}`,
  runRunning: 'Running',
  runDone: 'Nothing waits on you',
  holds: (steps) => `Holds ${plural(steps, 'step', 'steps')}:`,
  page: (position, total) => `${position} of ${total}`,
  previous: 'Previous request',
  next: 'Next request',
  stack: (total, position) =>
    `${plural(total, 'request', 'requests')} waiting, ${position} of ${total}`,
  decided: 'Decided',
  allowedOnce: 'Allowed once',
  allowedAlways: 'Always allowed',
  declined: 'Declined',
  arguments: 'Arguments',
  emptyTitle: 'Nothing to approve',
  emptyDescription: 'Requests show up here when the agent asks before it acts',
  doneTitle: 'All requests decided',
  doneLiveDescription: 'The run goes on, new requests will show up here',
  doneDescription: 'Nothing else waits on you in this run',
  announce: (outcome, title, left) =>
    `${outcome}: ${title}. ${left === 0 ? 'No requests left' : `${plural(left, 'request', 'requests')} left`}.`,
  loading: 'Loading approvals',
};

export type ApprovalQueueStatus = 'loading' | 'error' | 'waiting' | 'running' | 'done';

export type ApprovalQueueSummary = {
  pending: ApprovalQueueItem[];
  decided: ApprovalQueueItem[];
  held: number;
  status: ApprovalQueueStatus;
};

export function getItemTitle(item: ApprovalQueueItem): string {
  return item.title ?? item.tool.name;
}

export function getOutcomeLabel(decision: ApprovalQueueDecision, labels: ApprovalQueueLabels) {
  if (decision === 'declined') {
    return labels.declined;
  }
  return decision === 'always' ? labels.allowedAlways : labels.allowedOnce;
}

/** Open requests in the order they came up, decided ones newest first, and the totals of the header */
export function summarizeApprovalQueue(
  items: ApprovalQueueItem[],
  options: { live?: boolean; loading?: boolean; error?: boolean } = {}
): ApprovalQueueSummary {
  const pending = items.filter((item) => !item.decision);
  const decided = items.filter((item) => item.decision).reverse();
  const held = pending.reduce((sum, item) => sum + (item.holds?.length ?? 0), 0);
  let status: ApprovalQueueStatus = options.live ? 'running' : 'done';
  if (pending.length > 0) {
    status = 'waiting';
  }
  if (options.error) {
    status = 'error';
  }
  if (options.loading) {
    status = 'loading';
  }
  return { pending, decided, held, status };
}

export function getRunSummary(summary: ApprovalQueueSummary, labels: ApprovalQueueLabels) {
  if (summary.status === 'error') {
    return labels.unknown;
  }
  if (summary.pending.length > 0) {
    return summary.held > 0
      ? labels.runHeld(summary.held, summary.pending.length)
      : labels.runWaiting(summary.pending.length);
  }
  return summary.status === 'running' ? labels.runRunning : labels.runDone;
}

function toolNameOf(part: ToolPart): string {
  if (part.toolName) {
    return part.toolName;
  }
  return part.type.replace(/^tool-/, '');
}

function decisionOf(request: ToolApprovalRequest): ApprovalQueueDecision | null {
  if (!request.outcome) {
    return null;
  }
  if (request.outcome.decision === 'rejected') {
    return 'declined';
  }
  return request.outcome.scope === 'always' ? 'always' : 'once';
}

/** Requests of `ToolApprovalsProvider` as queue items, in the order of the calls in `parts` */
export function getApprovalQueueItems(
  approvals: ToolApprovals | undefined,
  parts: ToolPart[]
): ApprovalQueueItem[] {
  if (!approvals) {
    return [];
  }
  return parts.flatMap((part) => {
    const request = part.toolCallId ? approvals[part.toolCallId] : undefined;
    if (!part.toolCallId || !request) {
      return [];
    }
    const item: ApprovalQueueItem = {
      id: part.toolCallId,
      tool: { name: toolNameOf(part) },
      params: part.input,
      reason: request.reason,
      agent: request.requestedBy?.name,
      details: request.matchedRule,
      allowAlways: request.approveOptions?.some((option) => option.value === 'always') ?? false,
      decision: decisionOf(request),
    };
    return [item];
  });
}

/** Passes a decision of the queue to the callbacks of a provider request */
export function answerApprovalRequest(
  request: ToolApprovalRequest | undefined,
  decision: ApprovalQueueDecision
) {
  if (!request) {
    return;
  }
  if (decision === 'declined') {
    request.onReject?.();
    return;
  }
  if (decision === 'always') {
    request.onApprove?.('always');
    return;
  }
  const once = request.approveOptions?.some((option) => option.value === 'once');
  request.onApprove?.(once ? 'once' : undefined);
}
