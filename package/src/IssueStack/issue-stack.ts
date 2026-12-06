import type React from 'react';
import type { MantineColor } from '@mantine/core';

export type IssueStackVariant = 'stack' | 'cycle';

export type IssueStackPriority = 'urgent' | 'high' | 'medium' | 'low';

export type IssueStackRefKind = 'pr' | 'merged' | 'branch';

/** Where the work lives: an open pull request, a merged one or a branch */
export type IssueStackRef = {
  /** `pr` an open pull request, `merged` a merged one, `branch` a branch without a pull request */
  kind: IssueStackRefKind;
  /** What is shown, for example `#412` or `feat/csv-export` */
  label: string;
  /** Opens the pull request or the branch; without it the label is plain text */
  href?: string;
};

/** The agent on the issue, the same fields `AgentAvatar` takes */
export type IssueStackOwner = {
  /** Id of the agent in your data, for your own lookups; the card does not read it */
  id?: string;
  /** Name of the agent, for example `Triage` */
  name: string;
  /** Color of its avatar */
  color?: MantineColor;
  /** Emoji or short text shown in the avatar instead of initials */
  icon?: string;
  /** The agent's own mark, such as a 16px logo or pixel glyph, drawn instead of its avatar; decorative, the name is shown next to it */
  mark?: React.ReactNode;
  /** The agent works on the issue right now: reads `Triage is on it` instead of only its name */
  working?: boolean;
};

/** One piece of work an agent found or works on */
export type IssueStackIssue = {
  /** Stable id */
  id: string;
  /** What the issue is, short enough for one line */
  title: string;
  /** What happened and what the agent does about it, up to two lines */
  text?: string;
  /** Glyph of the kind of work (fix, feature, docs), 16px; a dotted circle by default */
  icon?: React.ReactNode;
  /** Tint of the tile behind `icon`, gray by default */
  color?: MantineColor;
  /** Pull request or branch where the work lives */
  ref?: IssueStackRef;
  /** When it came up, already formatted: `4 min ago` */
  time?: React.ReactNode;
  /** Signal bars with a word; left out when unknown */
  priority?: IssueStackPriority;
  /** How many users the issue touches; big numbers shorten to 12.4K */
  users?: number;
  /** Size of the change in lines */
  diff?: { additions: number; deletions: number };
  /** The agent on it */
  owner?: IssueStackOwner;
};

export interface IssueStackLabels {
  /** Name screen readers give the carousel, `Issues` by default */
  region: string;
  /** Name of a slide, `2 of 6: Add CSV export` by default */
  slide: (position: number, total: number, title: string) => string;
  /** Button that shows the previous issue, `Previous issue` by default */
  previous: string;
  /** Button that shows the next issue, `Next issue` by default */
  next: string;
  /** Position under the stack, `1 / 6` by default */
  count: (position: number, total: number) => string;
  /** Words next to the signal bars */
  priority: Record<IssueStackPriority, string>;
  /** Full wording of the priority on hover, `Priority: High` by default */
  priorityTitle: (word: string) => string;
  /** Full wording of the users count, `78 users affected` by default */
  users: (count: number) => string;
  /** Full wording of the size of the change, `214 lines added, 12 removed` by default */
  diff: (additions: number, deletions: number) => string;
  /** Full wording of the ref, `Pull request #412` by default */
  ref: (kind: IssueStackRefKind, label: string) => string;
  /** Owner while it works on the issue, `Triage is on it` by default */
  working: (name: string) => string;
  /** Read while the issues load, `Loading issues` by default */
  loading: string;
  /** Title of the empty state, `No issues` by default */
  emptyTitle: string;
  /** Text of the empty state */
  emptyDescription: string;
}

/** What `labels` of `IssueStack` takes: any of the labels, and any of the priority words */
export type IssueStackLabelOverrides = Partial<Omit<IssueStackLabels, 'priority'>> & {
  priority?: Partial<IssueStackLabels['priority']>;
};

const REF_WORDS: Record<IssueStackRefKind, string> = {
  pr: 'Pull request',
  merged: 'Merged',
  branch: 'Branch',
};

export const DEFAULT_ISSUE_STACK_LABELS: IssueStackLabels = {
  region: 'Issues',
  slide: (position, total, title) => `${position} of ${total}: ${title}`,
  previous: 'Previous issue',
  next: 'Next issue',
  count: (position, total) => `${position} / ${total}`,
  priority: { urgent: 'Urgent', high: 'High', medium: 'Medium', low: 'Low' },
  priorityTitle: (word) => `Priority: ${word}`,
  users: (count) => `${count.toLocaleString('en-US')} ${count === 1 ? 'user' : 'users'} affected`,
  diff: (additions, deletions) =>
    `${additions.toLocaleString('en-US')} ${additions === 1 ? 'line' : 'lines'} added, ${deletions.toLocaleString('en-US')} removed`,
  ref: (kind, label) => `${REF_WORDS[kind]} ${label}`,
  working: (name) => `${name} is on it`,
  loading: 'Loading issues',
  emptyTitle: 'No issues',
  emptyDescription: 'Issues your agents find or pick up show here, one at a time.',
};

export const ISSUE_STACK_INTERVAL = 3200;

export const ISSUE_STACK_MIN_INTERVAL = 1200;

export const ISSUE_STACK_PRIORITY_BARS: Record<IssueStackPriority, number> = {
  urgent: 3,
  high: 3,
  medium: 2,
  low: 1,
};

export function clampIssueStackInterval(interval: number | undefined): number {
  if (interval === undefined || !Number.isFinite(interval)) {
    return ISSUE_STACK_INTERVAL;
  }
  return Math.max(ISSUE_STACK_MIN_INTERVAL, interval);
}

export function wrapIssueIndex(index: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return ((index % total) + total) % total;
}

export function getIssueOffset(index: number, current: number, total: number): number {
  return wrapIssueIndex(index - current, total);
}

export function formatIssueCount(value: number, locale?: string): string {
  return new Intl.NumberFormat(locale ?? 'en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}
