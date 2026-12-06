import type { MantineColor } from '@mantine/core';
import { toDate } from '../sessions/format-relative-time';
import type { SessionDate } from '../sessions/types';

export const COMMIT_KINDS = [
  'feat',
  'fix',
  'refactor',
  'perf',
  'docs',
  'test',
  'chore',
  'release',
  'merge',
] as const;

export type CommitKindName = (typeof COMMIT_KINDS)[number];

export type CommitKind = CommitKindName | (string & {});

export interface CommitAuthor {
  /** Name shown when the commit is open and read on every row */
  name: string;
  /** Name shown instead of `name` */
  displayName?: string;
  /** An agent: its `AgentAvatar` stands before its name */
  agent?: boolean;
  /** Colour of the agent mark, a key of `theme.colors` */
  color?: MantineColor;
  /** Emoji or short text of the agent mark instead of initials, as on `AgentAvatar` */
  icon?: string;
  /** Image of a person, shown before the name when the commit is open */
  avatar?: string;
}

export interface TrailCommit {
  /** Hash of the commit; opening, folding and the landing announcement track it */
  id: string;
  /** One line; names in backticks show as chips, a name with an extension as a file */
  message: string;
  /** Who wrote it */
  author: CommitAuthor;
  /** Who wrote it with the author, read as "Ines Okoro with Claude" */
  coAuthor?: CommitAuthor;
  /** When it was committed: ms, a `Date` or ISO text */
  at?: SessionDate;
  /** Kind of change, a coloured tag before the age */
  kind?: CommitKind;
  /** Release or tag, a quiet chip after the message */
  tag?: string;
  /** Files changed */
  files?: number;
  /** Added lines */
  additions?: number;
  /** Removed lines */
  deletions?: number;
  /** Rest of the commit message, shown when it is open */
  body?: string;
  /** On a merge: the commits of the branch it brought in, newest first */
  commits?: TrailCommit[];
  /** Still being written: the marker turns and the age reads "Committing" */
  pending?: boolean;
}

export interface CommitKindMeta {
  /** Text of the tag */
  label?: string;
  /** Colour of the tag, a key of `theme.colors` */
  color?: MantineColor;
}

export interface CommitTrailLabels {
  /** Heading of a trail without `branch` or `branches`, `Commits` by default */
  title: string;
  /** Count in the header, `6 commits` */
  commits: (count: number) => string;
  /** Title of the trail without commits */
  empty: string;
  /** Text under the title of the trail without commits */
  emptyDescription: string;
  /** Accessible name of the list while it loads */
  loading: string;
  /** Age of a commit that is still being written */
  committing: string;
  /** Message of a commit without one */
  untitled: string;
  /** Tooltip and accessible name of the copy button of a hash */
  copyHash: string;
  /** Tooltip after the hash is copied */
  copied: string;
  /** Word between the authors of a commit with co-authors */
  with: string;
  /** Age of a commit younger than a minute */
  now: string;
  /** Accessible name of the branch switcher */
  switchBranch: string;
  /** Accessible name of the list of commits of a branch */
  branchCommits: (branch: string) => string;
  /** Accessible name of a file chip in a message */
  file: string;
  /** Accessible name of a branch chip in a message */
  branch: string;
  /** Count of changed files of an open commit */
  files: (count: number) => string;
  /** Count of commits a merge brings in */
  merged: (count: number) => string;
  /** Read when a commit lands */
  landed: (who: string, message: string) => string;
  /** Accessible name of a row that is still being written */
  pendingRow: (who: string, message: string) => string;
  /** Read at the end of a trail with `hasMore` */
  older: string;
  /** Text of the kind tags */
  kinds: Record<CommitKindName, string>;
}

export const DEFAULT_COMMIT_TRAIL_LABELS: CommitTrailLabels = {
  title: 'Commits',
  commits: (count) => `${count} ${count === 1 ? 'commit' : 'commits'}`,
  empty: 'No commits yet',
  emptyDescription: 'Commits the agent makes on this branch show up here.',
  loading: 'Loading commits',
  committing: 'Committing',
  untitled: 'Untitled commit',
  copyHash: 'Copy hash',
  copied: 'Copied',
  with: 'with',
  now: 'now',
  switchBranch: 'Switch branch',
  branchCommits: (branch) => `Commits – ${branch}`,
  file: 'File',
  branch: 'Branch',
  files: (count) => `${count} ${count === 1 ? 'file' : 'files'}`,
  merged: (count) => `${count} ${count === 1 ? 'commit' : 'commits'}`,
  landed: (who, message) => `${who} committed: ${message}`,
  pendingRow: (who, message) => `${who}: Committing – ${message}`,
  older: 'Older commits follow',
  kinds: {
    feat: 'Feature',
    fix: 'Fix',
    refactor: 'Refactor',
    perf: 'Perf',
    docs: 'Docs',
    test: 'Tests',
    chore: 'Chore',
    release: 'Release',
    merge: 'Merge',
  },
};

export const COMMIT_KIND_COLORS: Record<CommitKindName, MantineColor> = {
  feat: 'green',
  fix: 'orange',
  refactor: 'violet',
  perf: 'teal',
  docs: 'blue',
  test: 'cyan',
  chore: 'gray',
  release: 'grape',
  merge: 'indigo',
};

export interface ResolvedCommitKind {
  label: string;
  color: MantineColor;
}

export function resolveCommitKind(
  kind: CommitKind | undefined,
  labels: CommitTrailLabels,
  kinds?: Record<string, CommitKindMeta>
): ResolvedCommitKind | undefined {
  const name = kind?.trim();
  if (!name) {
    return undefined;
  }
  const custom = kinds?.[name];
  const known = (COMMIT_KINDS as readonly string[]).includes(name)
    ? (name as CommitKindName)
    : undefined;
  return {
    label: custom?.label ?? (known ? labels.kinds[known] : name),
    color: custom?.color ?? (known ? COMMIT_KIND_COLORS[known] : 'gray'),
  };
}

export type CommitMessagePart =
  | { type: 'text'; text: string }
  | { type: 'ref'; text: string; ref: 'file' | 'branch' };

const FILE_NAME = /\.[a-z0-9]{1,8}$/i;

export function parseCommitMessage(message: string): CommitMessagePart[] {
  const parts: CommitMessagePart[] = [];
  const pattern = /`([^`\n]+)`/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(message)) !== null) {
    if (match.index > last) {
      parts.push({ type: 'text', text: message.slice(last, match.index) });
    }
    const name = match[1].trim();
    if (name) {
      parts.push({ type: 'ref', text: name, ref: FILE_NAME.test(name) ? 'file' : 'branch' });
    }
    last = match.index + match[0].length;
  }
  if (last < message.length) {
    parts.push({ type: 'text', text: message.slice(last) });
  }
  return parts;
}

export function plainCommitMessage(message: string): string {
  return message.replace(/`([^`\n]*)`/g, '$1').trim();
}

export function authorName(author: CommitAuthor | undefined): string {
  return author ? author.displayName || author.name : '';
}

export function commitAuthors(commit: TrailCommit, labels: CommitTrailLabels): string {
  const author = authorName(commit.author);
  const coAuthor = authorName(commit.coAuthor);
  return coAuthor ? `${author} ${labels.with} ${coAuthor}` : author;
}

export function isMerge(commit: TrailCommit): boolean {
  return (commit.commits?.length ?? 0) > 0;
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

export function validDate(value: SessionDate | undefined): Date | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const date = toDate(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function formatCommitAge(
  at: SessionDate | undefined,
  now: Date,
  labels: Pick<CommitTrailLabels, 'now'>
): string {
  if (typeof at === 'string' && validDate(at) === undefined) {
    return at;
  }
  const date = validDate(at);
  if (!date) {
    return '';
  }
  const seconds = Math.max(0, (now.getTime() - date.getTime()) / 1000);
  if (seconds < MINUTE) {
    return labels.now;
  }
  const units: [string, number, number][] = [
    ['m', MINUTE, HOUR],
    ['h', HOUR, DAY],
    ['d', DAY, WEEK],
    ['w', WEEK, MONTH],
    ['mo', MONTH, YEAR],
  ];
  for (const [unit, size, limit] of units) {
    if (seconds < limit) {
      return `${Math.floor(seconds / size)}${unit}`;
    }
  }
  return `${Math.floor(seconds / YEAR)}y`;
}

export function formatCommitDate(at: SessionDate | undefined, locale: string): string {
  if (typeof at === 'string' && validDate(at) === undefined) {
    return at;
  }
  const date = validDate(at);
  if (!date) {
    return '';
  }
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
      date
    );
  } catch {
    return date.toISOString();
  }
}

export function countLanded(commits: TrailCommit[]): number {
  return commits.filter((commit) => !commit.pending).length;
}

export function shortHash(id: string): string {
  return /^[0-9a-f]{8,}$/i.test(id) ? id.slice(0, 7) : id;
}

export function findCommit(commits: TrailCommit[], id: string): TrailCommit | undefined {
  for (const commit of commits) {
    if (commit.id === id) {
      return commit;
    }
    const nested = commit.commits ? findCommit(commit.commits, id) : undefined;
    if (nested) {
      return nested;
    }
  }
  return undefined;
}

export function findParentMerge(commits: TrailCommit[], id: string): TrailCommit | undefined {
  return commits.find((commit) => commit.commits?.some((child) => child.id === id));
}

export function collectPending(commits: TrailCommit[], into = new Set<string>()): Set<string> {
  for (const commit of commits) {
    if (commit.pending) {
      into.add(commit.id);
    }
    if (commit.commits) {
      collectPending(commit.commits, into);
    }
  }
  return into;
}
