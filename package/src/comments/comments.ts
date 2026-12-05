import type { MantineColor } from '@mantine/core';

/** Moment as ms, a `Date` or ISO text */
export type CommentDate = number | Date | string;

/** Person or assistant who wrote a comment */
export interface CommentAuthor {
  /** Stable id, for example the user id of the host */
  id?: string;
  /** Name shown in the comment and used for `@mentions` */
  name: string;
  /** Name shown instead of `name` */
  displayName?: string;
  /** Image of a person, 20px round; initials without one */
  avatar?: string;
  /** An assistant or agent: its `AgentAvatar` stands before its name */
  agent?: boolean;
  /** Colour of the agent mark, a key of `theme.colors` */
  color?: MantineColor;
  /** Emoji or short text of the agent mark instead of initials, as on `AgentAvatar` */
  icon?: string;
}

export type CommentReportStatus = 'running' | 'success' | 'error';

/** What an assistant did, shown as one status line that folds open to its details */
export interface CommentReport {
  /** `running` while it works, `success` when done, `error` when it failed */
  status: CommentReportStatus;
  /** Line of the status, for example `Edit completed` */
  label: string;
  /** Lines shown when the status line is opened, for example `Renamed 12 mentions in 3 sections` */
  details?: string[];
}

/** One message of a comment thread */
export interface ThreadMessage {
  /** Stable id; opening a report and the arrival motion track it */
  id: string;
  /** Who wrote it */
  author: CommentAuthor;
  /** When it was written */
  createdAt?: CommentDate;
  /** Plain text; a leading `/command` shows as a chip and `@Name` as a mention */
  text?: string;
  /** Renders `text` with `Markdown`, for an assistant answer with lists or code */
  markdown?: boolean;
  /** What the assistant did, shown under the text */
  report?: CommentReport;
  /** The assistant is still answering: shows `labels.thinking` instead of the text */
  pending?: boolean;
}

export type CommentKind = 'comment' | 'question' | 'edit';

export type CommentEditStatus = 'idle' | 'running' | 'applied' | 'failed';

/** One comment of a comments panel */
export interface PanelComment {
  /** Stable id */
  id: string;
  /** Who wrote it */
  author: CommentAuthor;
  /** When it was written; sorting uses it */
  createdAt?: CommentDate;
  /** Plain text; text starting with `/edit` (see `editCommand`) is a runnable edit */
  text: string;
  /** What the comment is; worked out from the text when left out: `/edit …` is an edit, text ending with `?` a question */
  kind?: CommentKind;
  /** Resolved comments recede: muted name and text, faded avatar; controls the state when given */
  resolved?: boolean;
  /** State of a runnable edit when the host tracks it; without it the panel follows the promise of `onRunEdit` */
  editStatus?: CommentEditStatus;
  /** Message shown when `editStatus` is `failed` */
  editError?: string;
}

export type CommentsFilter = 'all' | 'questions' | 'edits';

export type CommentsSort = 'newest' | 'oldest';

export type CommentSegment =
  | { type: 'text'; text: string }
  | { type: 'command'; name: string }
  | { type: 'mention'; name: string };

const COMMAND = /^\s*\/([\p{L}\p{N}_-]+)(?=\s|$)\s*/u;
const MENTION = /(^|[\s([{"'“‘])@([\p{L}\p{N}](?:[\p{L}\p{N}_.-]*[\p{L}\p{N}_])?)/gu;

export function parseCommentText(text: string): CommentSegment[] {
  const segments: CommentSegment[] = [];
  let rest = text;
  const command = COMMAND.exec(rest);
  if (command) {
    segments.push({ type: 'command', name: command[1] });
    rest = rest.slice(command[0].length);
  }
  let last = 0;
  for (const match of rest.matchAll(MENTION)) {
    const start = (match.index ?? 0) + match[1].length;
    if (start > last) {
      segments.push({ type: 'text', text: rest.slice(last, start) });
    }
    segments.push({ type: 'mention', name: match[2] });
    last = start + match[2].length + 1;
  }
  if (last < rest.length) {
    segments.push({ type: 'text', text: rest.slice(last) });
  }
  return segments;
}

export function getCommentCommand(text: string): string | null {
  return COMMAND.exec(text)?.[1] ?? null;
}

export function getCommentKind(comment: PanelComment, editCommand = 'edit'): CommentKind {
  if (comment.kind) {
    return comment.kind;
  }
  if (getCommentCommand(comment.text)?.toLowerCase() === editCommand.toLowerCase()) {
    return 'edit';
  }
  return /\?\s*$/.test(comment.text) ? 'question' : 'comment';
}

export function toCommentTime(value: CommentDate | undefined): number | null {
  if (value === undefined) {
    return null;
  }
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

export function sortComments<T extends { createdAt?: CommentDate }>(
  comments: T[],
  sort: CommentsSort
): T[] {
  const indexed = comments.map((comment, index) => ({
    comment,
    index,
    time: toCommentTime(comment.createdAt),
  }));
  indexed.sort((a, b) => {
    if (a.time === null || b.time === null) {
      return sort === 'newest' ? b.index - a.index : a.index - b.index;
    }
    return sort === 'newest'
      ? b.time - a.time || b.index - a.index
      : a.time - b.time || a.index - b.index;
  });
  return indexed.map((entry) => entry.comment);
}

export function filterComments(
  comments: PanelComment[],
  filter: CommentsFilter,
  editCommand = 'edit'
): PanelComment[] {
  if (filter === 'all') {
    return comments;
  }
  const kind: CommentKind = filter === 'questions' ? 'question' : 'edit';
  return comments.filter((comment) => getCommentKind(comment, editCommand) === kind);
}

export function authorName(author: CommentAuthor): string {
  return author.displayName || author.name;
}

const COMPACT_UNITS: [string, number][] = [
  ['y', 365 * 86_400],
  ['w', 7 * 86_400],
  ['d', 86_400],
  ['h', 3_600],
  ['min', 60],
];

export function defaultFormatCommentTime(date: Date, now: Date): string {
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  if (!Number.isFinite(seconds)) {
    return '';
  }
  const abs = Math.abs(seconds);
  if (abs < 45) {
    return 'just now';
  }
  const [unit, size] = COMPACT_UNITS.find(([, length]) => abs >= length) ?? COMPACT_UNITS[4];
  const value = `${Math.max(1, Math.floor(abs / size))}${unit}`;
  return seconds > 0 ? `${value} ago` : `in ${value}`;
}

export interface CommentLabels {
  /** Accessible name of the reply or comment field */
  field: string;
  /** Accessible name of the send button */
  send: string;
  /** Line under the field when `onReply` or `onAdd` was rejected; the text is put back */
  sendFailed: string;
  /** Accessible name of the close button */
  close: string;
  /** Line while the content loads, read by screen readers */
  loading: string;
  /** Retry button of the load error; in `CommentsPanel` also of a failed edit */
  retry: string;
}

export interface AgentCommentThreadLabels extends CommentLabels {
  /** Title of the card, `Comment` */
  title: string;
  /** Count next to the title, `2 messages` */
  count: (count: number) => string;
  /** Placeholder of the reply field; gets the name of `assistant` when it is given */
  placeholder: (assistant?: string) => string;
  /** Line of an assistant that is still answering, `Thinking…` */
  thinking: string;
  /** Accessible name of a closed status line, `Show details: Edit completed` */
  showDetails: (label: string) => string;
  /** Title of an empty thread */
  emptyTitle: string;
  /** Text of an empty thread */
  emptyDescription: string;
  /** Announcement when a message arrives, `Atlas replied` */
  announceMessage: (name: string, agent: boolean) => string;
  /** Announcement when an assistant starts answering, `Atlas is thinking` */
  announceThinking: (name: string) => string;
}

export const DEFAULT_AGENT_COMMENT_THREAD_LABELS: AgentCommentThreadLabels = {
  title: 'Comment',
  count: (count) => `${count} ${count === 1 ? 'message' : 'messages'}`,
  placeholder: (assistant) => (assistant ? `Reply, or ask @${assistant}…` : 'Reply…'),
  thinking: 'Thinking…',
  showDetails: (label) => `Show details: ${label}`,
  emptyTitle: 'No messages yet',
  emptyDescription: 'Write the first message of this thread below.',
  announceMessage: (name, agent) => (agent ? `${name} replied` : `New message from ${name}`),
  announceThinking: (name) => `${name} is thinking`,
  field: 'Reply',
  send: 'Send reply',
  sendFailed: 'The reply was not sent. Try again.',
  close: 'Close comment',
  loading: 'Loading the thread',
  retry: 'Retry',
};

export interface CommentsPanelLabels extends CommentLabels {
  /** Title of the panel, `Comments` */
  title: string;
  /** Accessible name of the filters */
  filter: string;
  /** Filter that shows every comment */
  all: string;
  /** Filter that shows questions */
  questions: string;
  /** Filter that shows runnable edits */
  edits: string;
  /** Accessible name of the count of edits not applied yet, `2 edits to run` */
  editsCount: (count: number) => string;
  /** Accessible name of the sort menu button */
  sort: string;
  /** Sort item, newest comment on top */
  newest: string;
  /** Sort item, oldest comment on top */
  oldest: string;
  /** Accessible name of the resolve button */
  resolve: string;
  /** Accessible name of the resolve button of a resolved comment */
  reopen: string;
  /** Button that runs an edit */
  runEdit: string;
  /** Button while the edit runs */
  running: string;
  /** Mark after the edit ran */
  applied: string;
  /** Mark when the edit failed, followed by its error */
  failed: string;
  /** Button that takes an applied edit back */
  undo: string;
  /** Placeholder of the comment field; gets `editCommand` */
  placeholder: (editCommand: string) => string;
  /** Title of an empty panel */
  emptyTitle: string;
  /** Text of an empty panel */
  emptyDescription: string;
  /** Line when the filter leaves nothing, `No questions` */
  emptyFilter: (filter: Exclude<CommentsFilter, 'all'>) => string;
  /** Button that goes back to every comment */
  showAll: string;
  /** Announcement when an edit ran */
  announceApplied: string;
  /** Announcement when an edit failed */
  announceFailed: string;
  /** Announcement when a comment arrives, `New comment from Mara Lindqvist` */
  announceComment: (name: string) => string;
}

export const DEFAULT_COMMENTS_PANEL_LABELS: CommentsPanelLabels = {
  title: 'Comments',
  filter: 'Filter comments',
  all: 'All',
  questions: 'Questions',
  edits: 'Edits',
  editsCount: (count) => `${count} ${count === 1 ? 'edit' : 'edits'} to run`,
  sort: 'Sort comments',
  newest: 'Newest first',
  oldest: 'Oldest first',
  resolve: 'Resolve comment',
  reopen: 'Reopen comment',
  runEdit: 'Run edit',
  running: 'Running…',
  applied: 'Edit applied',
  failed: 'Edit failed',
  retry: 'Retry',
  undo: 'Undo',
  placeholder: (editCommand) => `Add a comment or /${editCommand}…`,
  emptyTitle: 'No comments yet',
  emptyDescription: 'Comments and edits people suggest show up here.',
  emptyFilter: (filter) => (filter === 'questions' ? 'No questions' : 'No edits'),
  showAll: 'Show all',
  announceApplied: 'Edit applied',
  announceFailed: 'Edit failed',
  announceComment: (name) => `New comment from ${name}`,
  field: 'Add a comment',
  send: 'Send comment',
  sendFailed: 'The comment was not sent. Try again.',
  close: 'Close comments',
  loading: 'Loading comments',
};
