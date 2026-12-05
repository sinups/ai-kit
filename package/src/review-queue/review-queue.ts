import type React from 'react';
import type { AgentDefinition } from '../agents/types';
import type { FileChange } from '../diff/types';

export type ReviewQueueRisk = 'high' | 'medium' | 'low';

export type ReviewQueueFilter = 'all' | 'high' | 'unsure';

export type ReviewQueueOrder = 'risk' | 'oldest' | 'given';

export type ReviewQueueDecision = 'approved' | 'rejected';

/** A span of the proposal the agent is unsure about */
export type ReviewQueueFlag = {
  /** The exact text that worries the agent: an expression, a phrase, a number */
  text: string;
  /** Why, in one line, shown when the span is hovered, focused or reached with F */
  note: string;
  /** Where the agent took it from, shown as a chip under the note: `accounts.paused · 214 rows` */
  source?: string;
};

/** A piece of a text proposal: plain text, or a flagged span */
export type ReviewQueueSpan = string | ReviewQueueFlag;

/** Where the proposal comes from: a pull request, a document, a record */
export type ReviewQueueSource = {
  /** Text of the chip */
  label: string;
  /** Opens the source; the chip is a link when set */
  href?: string;
  /** Icon before the label, a link icon by default */
  icon?: React.ReactNode;
};

/** One thing an agent wants to do and a person has to sign off */
export type ReviewQueueItem = {
  /** Stable id */
  id: string;
  /** What the agent wants, in one line: `Merge #511 – retries for webhook delivery` */
  title: string;
  /** What kind of thing it is, the second line of the row: `Code change`, `Refund` */
  kind: string;
  /** Agent that proposes it */
  agent: Pick<AgentDefinition, 'name' | 'displayName' | 'color' | 'icon'>;
  /** Model the agent ran on, shown under its name */
  model?: string;
  /** How risky it is: sorts the queue, feeds the High risk filter, shows as a badge for high and medium */
  risk?: ReviewQueueRisk;
  /** How sure the agent is, 0–1; below `lowConfidence` the item counts as Unsure */
  confidence?: number;
  /** When the item started waiting, epoch ms */
  createdAt: number;
  /** Why the agent wants it, one or two lines after `Why` */
  reason?: React.ReactNode;
  /** A text proposal: a string, or pieces with flagged spans. Edit works on it */
  body?: string | ReviewQueueSpan[];
  /** A code change: a block per file, the first one opens its diff */
  files?: FileChange[];
  /** Spans of a code change the agent is unsure about, listed under the files */
  flags?: ReviewQueueFlag[];
  /** Where it comes from, shown as chips at the end */
  sources?: ReviewQueueSource[];
};

export type ReviewQueueResult = {
  /** What the reviewer decided */
  decision: ReviewQueueDecision;
  /** Reason picked for a rejection */
  reason?: string;
  /** Text of the proposal after Edit, only when the reviewer changed it */
  text?: string;
};

export interface ReviewQueueLabels {
  /** Heading of the workspace, `Review queue` by default */
  title: string;
  /** Progress in the head after the number of reviewed items, `of 32 reviewed` by default */
  reviewedOf: (total: number) => string;
  /** Before the age of the oldest waiting item, `oldest` by default */
  oldest: string;
  /** Waiting time, `28m`, `2h`, `3d`, `now` under a minute by default */
  age: (ms: number) => string;
  /** Accessible name of the filters, `Filter the queue` by default */
  filters: string;
  /** Filter with every waiting item, `All` by default */
  all: string;
  /** Filter with the high-risk items, `High risk` by default */
  high: string;
  /** Filter with the items the agent is unsure about, `Unsure` by default */
  unsure: string;
  /** Accessible name of the queue, `Queue` by default */
  queue: string;
  /** Risk badges and spoken risk, `High risk` and `Medium risk` by default */
  risk: Record<ReviewQueueRisk, string>;
  /** Spoken confidence in the row name, `41% confidence` by default */
  confidence: (percent: number) => string;
  /** Spoken waiting time in the row name, `waiting 28m` by default */
  waiting: (age: string) => string;
  /** Mark of a skipped row, `skipped` by default */
  skipped: string;
  /** Word before the reason, `Why` by default */
  why: string;
  /** Accessible name of the proposal, `Proposal: Code change` by default */
  proposal: (kind: string) => string;
  /** Head of the note on a flagged span, `Agent's note` by default */
  note: string;
  /** Spoken name of a flagged span, `if (!endpoint) return; – the agent is unsure` by default */
  flag: (text: string) => string;
  /** Before the flagged expressions of a code change, `Unsure about` by default */
  unsureAbout: string;
  /** Accessible name of the sources, `Sources` by default */
  sources: string;
  /** Approve button, `Approve` by default */
  approve: string;
  /** Edit button, `Edit` by default */
  edit: string;
  /** Reject button, `Reject` by default */
  reject: string;
  /** Skip button, `Skip` by default */
  skip: string;
  /** Approve button while editing, `Approve with edits` by default */
  approveEdits: string;
  /** Button that leaves the editor or the reasons, `Cancel` by default */
  cancel: string;
  /** Accessible name of the editor, `Edit the proposal` by default */
  editor: string;
  /** Question in front of the reasons, `Why?` by default */
  whyReject: string;
  /** Outcome of Approve in the head, `Approved` by default */
  approved: string;
  /** Outcome of Reject in the head, `Rejected` by default */
  rejected: string;
  /** Undo button in the head, `Undo` by default */
  undo: string;
  /** Queue with nothing waiting, `Nothing waiting` by default */
  queueEmpty: string;
  /** Queue with nothing under the filter, `Nothing here` by default */
  filterEmpty: string;
  /** Title once everything is reviewed, `All caught up` by default */
  doneTitle: string;
  /** Description once everything is reviewed, `32 of 32 reviewed – new items from your agents show up here` by default */
  doneDescription: (reviewed: number, total: number) => string;
  /** Title with no items at all, `Nothing to review` by default */
  emptyTitle: string;
  /** Description with no items at all */
  emptyDescription: string;
  /** Detail when the filter hides every item, `Pick an item on the left` by default */
  pick: string;
  /** Announcement after a decision, `Approved: Merge #511. 25 of 32 reviewed.` by default */
  announceDecision: (outcome: string, title: string, reviewed: number, total: number) => string;
  /** Announcement after Skip, `Skipped: Merge #511.` by default */
  announceSkip: (title: string) => string;
  /** Announcement after Undo, `Undone: Merge #511. 24 of 32 reviewed.` by default */
  announceUndo: (title: string, reviewed: number, total: number) => string;
  /** Accessible name of the loading placeholder, `Loading the queue` by default */
  loading: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatReviewAge(ms: number): string {
  if (!Number.isFinite(ms) || ms < MINUTE) {
    return 'now';
  }
  if (ms < HOUR) {
    return `${Math.floor(ms / MINUTE)}m`;
  }
  if (ms < DAY) {
    return `${Math.floor(ms / HOUR)}h`;
  }
  return `${Math.floor(ms / DAY)}d`;
}

export const DEFAULT_REVIEW_QUEUE_LABELS: ReviewQueueLabels = {
  title: 'Review queue',
  reviewedOf: (total) => `of ${total} reviewed`,
  oldest: 'oldest',
  age: formatReviewAge,
  filters: 'Filter the queue',
  all: 'All',
  high: 'High risk',
  unsure: 'Unsure',
  queue: 'Queue',
  risk: { high: 'High risk', medium: 'Medium risk', low: 'Low risk' },
  confidence: (percent) => `${percent}% confidence`,
  waiting: (age) => `waiting ${age}`,
  skipped: 'skipped',
  why: 'Why',
  proposal: (kind) => `Proposal: ${kind}`,
  note: "Agent's note",
  flag: (text) => `${text} – the agent is unsure`,
  unsureAbout: 'Unsure about',
  sources: 'Sources',
  approve: 'Approve',
  edit: 'Edit',
  reject: 'Reject',
  skip: 'Skip',
  approveEdits: 'Approve with edits',
  cancel: 'Cancel',
  editor: 'Edit the proposal',
  whyReject: 'Why?',
  approved: 'Approved',
  rejected: 'Rejected',
  undo: 'Undo',
  queueEmpty: 'Nothing waiting',
  filterEmpty: 'Nothing here',
  doneTitle: 'All caught up',
  doneDescription: (reviewed, total) =>
    `${reviewed} of ${total} reviewed – new items from your agents show up here`,
  emptyTitle: 'Nothing to review',
  emptyDescription: 'Items show up here when an agent needs a person to sign off',
  pick: 'Pick an item on the left',
  announceDecision: (outcome, title, reviewed, total) =>
    `${outcome}: ${title}. ${reviewed} of ${total} reviewed.`,
  announceSkip: (title) => `Skipped: ${title}.`,
  announceUndo: (title, reviewed, total) => `Undone: ${title}. ${reviewed} of ${total} reviewed.`,
  loading: 'Loading the queue',
};

export const DEFAULT_REVIEW_QUEUE_REASONS = ['Incorrect', 'Too risky', 'Not allowed', 'Other'];

export const DEFAULT_REVIEW_QUEUE_SLA = 30 * MINUTE;

export const DEFAULT_REVIEW_QUEUE_LOW_CONFIDENCE = 0.7;

const RISK_RANK: Record<ReviewQueueRisk, number> = { high: 0, medium: 1, low: 2 };

export function sortReviewItems(items: ReviewQueueItem[], order: ReviewQueueOrder) {
  if (order === 'given') {
    return items;
  }
  return [...items].sort((a, b) => {
    if (order === 'risk') {
      const rank = RISK_RANK[a.risk ?? 'low'] - RISK_RANK[b.risk ?? 'low'];
      if (rank !== 0) {
        return rank;
      }
    }
    return a.createdAt - b.createdAt;
  });
}

export function isUnsure(item: ReviewQueueItem, lowConfidence: number) {
  return item.confidence !== undefined && item.confidence < lowConfidence;
}

export function matchesFilter(
  item: ReviewQueueItem,
  filter: ReviewQueueFilter,
  lowConfidence: number
) {
  if (filter === 'high') {
    return item.risk === 'high';
  }
  if (filter === 'unsure') {
    return isUnsure(item, lowConfidence);
  }
  return true;
}

export function countFilters(items: ReviewQueueItem[], lowConfidence: number) {
  return {
    all: items.length,
    high: items.filter((item) => item.risk === 'high').length,
    unsure: items.filter((item) => isUnsure(item, lowConfidence)).length,
  } satisfies Record<ReviewQueueFilter, number>;
}

export type ReviewAgeLevel = 'fresh' | 'late' | 'overdue';

/** `late` from 75% of the SLA, `overdue` past it */
export function getAgeLevel(waited: number, sla: number): ReviewAgeLevel {
  if (sla <= 0) {
    return 'fresh';
  }
  if (waited > sla) {
    return 'overdue';
  }
  return waited >= sla * 0.75 ? 'late' : 'fresh';
}

export function bodyToText(body: ReviewQueueItem['body']): string {
  if (body === undefined) {
    return '';
  }
  if (typeof body === 'string') {
    return body;
  }
  return body.map((span) => (typeof span === 'string' ? span : span.text)).join('');
}

export function getFlags(item: ReviewQueueItem): ReviewQueueFlag[] {
  const inBody = Array.isArray(item.body)
    ? item.body.filter((span): span is ReviewQueueFlag => typeof span !== 'string')
    : [];
  return [...inBody, ...(item.flags ?? [])];
}

export function describeRow(item: ReviewQueueItem, age: string, labels: ReviewQueueLabels): string {
  return `${item.kind}, ${describeRowStatus(item, age, labels)}`;
}

export function describeRowStatus(
  item: ReviewQueueItem,
  age: string,
  labels: ReviewQueueLabels
): string {
  const parts: string[] = [];
  if (item.risk) {
    parts.push(labels.risk[item.risk].toLowerCase());
  }
  if (item.confidence !== undefined) {
    parts.push(labels.confidence(Math.round(item.confidence * 100)));
  }
  parts.push(labels.waiting(age));
  return parts.join(', ');
}
