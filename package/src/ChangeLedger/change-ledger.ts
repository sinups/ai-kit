import type { ReactNode } from 'react';
import type { SessionDate } from '../sessions/types';

export interface ChangeLedgerEntry {
  /** Stable id; keeps the row in place when entries are passed again */
  id: string;
  /** Verb and object of the change, for example `Changed price` */
  action: string;
  /** What was changed, for example `Pro plan` */
  target?: string;
  /** System the change was made in, for example `Stripe` */
  system: string;
  /** Logo of the system; the first letter of `system` is shown without it */
  icon?: ReactNode;
  /** When the change was made */
  at: SessionDate;
  /** Value before and after the change, shown as before (struck) → after */
  change?: readonly [before: string, after: string];
  /** One line shown instead of `change`, for example `20% off the first year` */
  detail?: string;
  /** `false` for changes that cannot be taken back, such as a sent email; `true` by default */
  reversible?: boolean;
  /** Ids of the changes this one builds on; undoing one of them undoes this one too, if it can be */
  dependsOn?: string[];
}

export interface ChangeLedgerLabels {
  /** Heading of the ledger, `Ledger` by default */
  title: string;
  /** Number of changes in the header, `3 changes` by default */
  changes: (count: number) => string;
  /** Number of undone changes in the header, `1 undone` by default */
  undoneCount: (count: number) => string;
  /** Read between the two counts of the header, `, ` by default */
  summarySeparator: string;
  /** Undo button */
  undo: string;
  /** Redo button */
  redo: string;
  /** Shown in place of the time on an undone change */
  undone: string;
  /** Flag on a change that is undone together with the pointed one */
  alsoUndone: string;
  /** Flag on a change that builds on the pointed one and cannot be undone */
  cantUndo: string;
  /** Accessible name of Undo, with the number of changes that are undone with it */
  undoAction: (change: string, dependents: number) => string;
  /** Accessible name of Redo */
  redoAction: (change: string) => string;
  /** Read in place of the arrow between before and after */
  to: string;
  /** Title of the empty ledger */
  empty: string;
  /** Text under the title of the empty ledger */
  emptyDescription: string;
  /** Shown when `onUndo` rejects without a message */
  undoError: string;
  /** Shown when `onRedo` rejects without a message */
  redoError: string;
  /** Accessible name of the list while it loads */
  loading: string;
}

export const DEFAULT_CHANGE_LEDGER_LABELS: ChangeLedgerLabels = {
  title: 'Ledger',
  changes: (count) => `${count} ${count === 1 ? 'change' : 'changes'}`,
  undoneCount: (count) => `${count} undone`,
  summarySeparator: ', ',
  undo: 'Undo',
  redo: 'Redo',
  undone: 'Undone',
  alsoUndone: 'Also undone',
  cantUndo: "Can't undo",
  undoAction: (change, dependents) =>
    dependents > 0
      ? `Undo: ${change}, and ${dependents} ${dependents === 1 ? 'change that builds' : 'changes that build'} on it`
      : `Undo: ${change}`,
  redoAction: (change) => `Redo: ${change}`,
  to: 'to',
  empty: 'No changes yet',
  emptyDescription: 'Changes the agent makes in your tools show up here, each with an undo.',
  undoError: 'Could not undo the change',
  redoError: 'Could not redo the change',
  loading: 'Loading changes',
};

export type ChangeLedgerChain = 'also' | 'kept';

export function isReversible(entry: ChangeLedgerEntry): boolean {
  return entry.reversible !== false;
}

const TIME_UNITS: [Intl.RelativeTimeFormatUnit, number, number][] = [
  ['second', 1, 60],
  ['minute', 60, 3_600],
  ['hour', 3_600, 86_400],
  ['day', 86_400, 604_800],
  ['week', 604_800, 3_024_000],
  ['month', 2_592_000, 31_536_000],
  ['year', 31_536_000, Infinity],
];

export function formatChangeTime(at: SessionDate, now: SessionDate, locale = 'en'): string {
  const seconds = (new Date(at).getTime() - new Date(now).getTime()) / 1000;
  const abs = Math.abs(seconds);
  if (Number.isNaN(abs)) {
    return '';
  }
  const language = new Intl.Locale(locale).language;
  const format = new Intl.RelativeTimeFormat(locale, {
    numeric: abs < 1 ? 'auto' : 'always',
    style: language === 'en' ? 'narrow' : 'short',
  });
  const [unit, size] = TIME_UNITS.find(([, , limit]) => abs < limit) ?? TIME_UNITS[0];
  return format.format(Math.trunc(seconds / size), unit);
}

export function entryName(entry: ChangeLedgerEntry): string {
  return entry.target ? `${entry.action} ${entry.target}` : entry.action;
}

function toTime(value: SessionDate): number {
  const time = (value instanceof Date ? value : new Date(value)).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function sortChangeLedgerEntries(
  entries: readonly ChangeLedgerEntry[]
): ChangeLedgerEntry[] {
  return entries
    .map((entry, index) => ({ entry, index, time: toTime(entry.at) }))
    .sort((a, b) => b.time - a.time || b.index - a.index)
    .map(({ entry }) => entry);
}

function walk(start: string, next: (id: string) => readonly string[]): string[] {
  const seen = new Set<string>([start]);
  const order: string[] = [];
  const queue = [start];
  while (queue.length > 0) {
    const id = queue.shift() as string;
    for (const child of next(id)) {
      if (!seen.has(child)) {
        seen.add(child);
        order.push(child);
        queue.push(child);
      }
    }
  }
  return order;
}

function indexEntries(entries: readonly ChangeLedgerEntry[]) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const dependents = new Map<string, string[]>();
  for (const entry of entries) {
    for (const parent of entry.dependsOn ?? []) {
      if (byId.has(parent)) {
        dependents.set(parent, [...(dependents.get(parent) ?? []), entry.id]);
      }
    }
  }
  return { byId, dependents };
}

export interface ChangeLedgerUndoPlan {
  /** The change and its reversible dependents that are not undone yet, in the order they are undone */
  ids: string[];
  /** Reversible dependents undone together with the change */
  also: string[];
  /** Dependents that cannot be undone and stay as they are */
  kept: string[];
}

export function planUndo(
  entries: readonly ChangeLedgerEntry[],
  id: string,
  undone: readonly string[] = []
): ChangeLedgerUndoPlan {
  const { byId, dependents } = indexEntries(entries);
  const done = new Set(undone);
  const also: string[] = [];
  const kept: string[] = [];
  for (const childId of walk(id, (parent) => dependents.get(parent) ?? [])) {
    const child = byId.get(childId);
    if (!child || done.has(childId)) {
      continue;
    }
    (isReversible(child) ? also : kept).push(childId);
  }
  return { ids: [id, ...also], also, kept };
}

export function planRedo(
  entries: readonly ChangeLedgerEntry[],
  id: string,
  undone: readonly string[]
): string[] {
  const { byId } = indexEntries(entries);
  const done = new Set(undone);
  const parents = walk(id, (childId) =>
    (byId.get(childId)?.dependsOn ?? []).filter((parent) => byId.has(parent))
  );
  return [...parents.filter((parent) => done.has(parent)).reverse(), id];
}

export function getChainMarks(
  entries: readonly ChangeLedgerEntry[],
  pointed: string | null | undefined,
  undone: readonly string[]
): Map<string, ChangeLedgerChain> {
  const marks = new Map<string, ChangeLedgerChain>();
  if (!pointed || undone.includes(pointed)) {
    return marks;
  }
  const entry = entries.find((item) => item.id === pointed);
  if (!entry || !isReversible(entry)) {
    return marks;
  }
  const plan = planUndo(entries, pointed, undone);
  plan.also.forEach((childId) => marks.set(childId, 'also'));
  plan.kept.forEach((childId) => marks.set(childId, 'kept'));
  return marks;
}
