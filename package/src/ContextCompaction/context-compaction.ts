import type React from 'react';

export type ContextCompactionEntryKind =
  | 'system'
  | 'tools'
  | 'user'
  | 'assistant'
  | 'tool'
  | 'file'
  | 'summary';

export type ContextCompactionFoldedKind = Exclude<ContextCompactionEntryKind, 'summary'>;

export interface ContextCompactionFoldedEntry {
  /** Id the entry had in the window before it was folded */
  id: string;
  /** What the entry was */
  kind: ContextCompactionFoldedKind;
  /** Text of the entry, for example the message or the tool call */
  label: string;
  /** Tokens the entry took before it was folded */
  tokens: number;
}

export interface ContextCompactionEntry {
  /** Stable id; a summary folds the entries whose ids it lists in `folded` */
  id: string;
  /** What the entry is: the system prompt, tool definitions, a message, a tool result, a file or a summary */
  kind: ContextCompactionEntryKind;
  /** Text of the entry: the message, the tool call, the file path or the line of the summary */
  label: string;
  /** Tokens the entry takes in the window now */
  tokens: number;
  /** Icon shown instead of the icon of the kind */
  icon?: React.ReactNode;
  /** Summary only: the entries folded into it, in their order */
  folded?: ContextCompactionFoldedEntry[];
  /** Summary only: tokens the folded entries took, the sum of `folded` by default */
  tokensBefore?: number;
}

export const CONTEXT_COMPACTION_KINDS: ContextCompactionEntryKind[] = [
  'system',
  'tools',
  'user',
  'assistant',
  'tool',
  'file',
  'summary',
];

export const CONTEXT_COMPACTION_LEGEND_KINDS: ContextCompactionEntryKind[] = [
  'user',
  'assistant',
  'tool',
  'file',
  'summary',
];

export function getEntriesTokens(entries: readonly { tokens: number }[]): number {
  return entries.reduce((sum, entry) => sum + Math.max(0, entry.tokens), 0);
}

export function getSummaryTokensBefore(entry: ContextCompactionEntry): number | undefined {
  if (entry.tokensBefore !== undefined) {
    return entry.tokensBefore;
  }
  return entry.folded?.length ? getEntriesTokens(entry.folded) : undefined;
}

/** Entries that were on screen and are now folded into a summary that was not, keyed by the summary id */
export function getFoldedSinceLast(
  previous: readonly ContextCompactionEntry[],
  next: readonly ContextCompactionEntry[]
): Map<string, ContextCompactionEntry[]> {
  const result = new Map<string, ContextCompactionEntry[]>();
  const previousIds = new Set(previous.map((entry) => entry.id));
  const nextIds = new Set(next.map((entry) => entry.id));
  for (const entry of next) {
    if (entry.kind !== 'summary' || previousIds.has(entry.id) || !entry.folded?.length) {
      continue;
    }
    const foldedIds = new Set(entry.folded.map((item) => item.id));
    const gone = previous.filter((item) => foldedIds.has(item.id) && !nextIds.has(item.id));
    if (gone.length > 0) {
      result.set(entry.id, gone);
    }
  }
  return result;
}

/** Index of the entry the list starts on: the clamped current one, or the newest */
export function clampIndex(index: number | null, length: number): number {
  if (length === 0) {
    return -1;
  }
  if (index === null || index < 0) {
    return length - 1;
  }
  return Math.min(index, length - 1);
}
