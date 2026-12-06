import {
  collectPending,
  commitAuthors,
  DEFAULT_COMMIT_TRAIL_LABELS,
  findCommit,
  findParentMerge,
  formatCommitAge,
  formatCommitDate,
  parseCommitMessage,
  plainCommitMessage,
  resolveCommitKind,
  shortHash,
} from './commit-trail';
import { COMMIT_TRAIL_FIXTURE, COMMIT_TRAIL_NOW } from './fixtures';

const now = new Date(COMMIT_TRAIL_NOW);
const MINUTE = 60_000;

describe('commit-trail', () => {
  it('splits names in backticks into file and branch chips', () => {
    expect(parseCommitMessage('Merge `invoice-pdf` into `main` and `routes.ts`')).toEqual([
      { type: 'text', text: 'Merge ' },
      { type: 'ref', text: 'invoice-pdf', ref: 'branch' },
      { type: 'text', text: ' into ' },
      { type: 'ref', text: 'main', ref: 'branch' },
      { type: 'text', text: ' and ' },
      { type: 'ref', text: 'routes.ts', ref: 'file' },
    ]);
    expect(parseCommitMessage('No names')).toEqual([{ type: 'text', text: 'No names' }]);
    expect(parseCommitMessage('Empty `` ticks')).toEqual([
      { type: 'text', text: 'Empty `` ticks' },
    ]);
    expect(plainCommitMessage('Fix `a.ts` now')).toBe('Fix a.ts now');
  });

  it('formats compact ages and leaves other text as it is', () => {
    const labels = DEFAULT_COMMIT_TRAIL_LABELS;
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 20_000, now, labels)).toBe('now');
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 4 * MINUTE, now, labels)).toBe('4m');
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 2 * 60 * MINUTE, now, labels)).toBe('2h');
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 3 * 24 * 60 * MINUTE, now, labels)).toBe('3d');
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 8 * 24 * 60 * MINUTE, now, labels)).toBe('1w');
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 160 * 24 * 60 * MINUTE, now, labels)).toBe('5mo');
    expect(formatCommitAge(COMMIT_TRAIL_NOW - 800 * 24 * 60 * MINUTE, now, labels)).toBe('2y');
    expect(formatCommitAge(COMMIT_TRAIL_NOW + 5 * MINUTE, now, labels)).toBe('now');
    expect(formatCommitAge('yesterday', now, labels)).toBe('yesterday');
    expect(formatCommitAge(undefined, now, labels)).toBe('');
  });

  it('keeps every age boundary and the now label', () => {
    const labels = DEFAULT_COMMIT_TRAIL_LABELS;
    const DAY = 24 * 60 * MINUTE;
    const table: [number, string][] = [
      [MINUTE - 1, 'now'],
      [MINUTE, '1m'],
      [60 * MINUTE - 1, '59m'],
      [DAY - 1, '23h'],
      [7 * DAY - 1, '6d'],
      [7 * DAY, '1w'],
      [30 * DAY - 1, '4w'],
      [30 * DAY, '1mo'],
      [365 * DAY - 1, '12mo'],
      [365 * DAY, '1y'],
    ];
    expect(table.map(([ms]) => formatCommitAge(COMMIT_TRAIL_NOW - ms, now, labels))).toEqual(
      table.map(([, text]) => text)
    );
    expect(formatCommitAge(COMMIT_TRAIL_NOW, now, { now: 'сейчас' })).toBe('сейчас');
    expect(formatCommitAge(new Date(COMMIT_TRAIL_NOW - 2 * MINUTE), now, labels)).toBe('2m');
  });

  it('writes the full date in the locale', () => {
    expect(formatCommitDate('2026-12-05T11:29:00Z', 'en-US')).toMatch(/Dec 5, 2026/);
    expect(formatCommitDate('last week', 'en-US')).toBe('last week');
    expect(formatCommitDate(undefined, 'en-US')).toBe('');
  });

  it('resolves known, renamed and own kinds', () => {
    const labels = DEFAULT_COMMIT_TRAIL_LABELS;
    expect(resolveCommitKind('feat', labels)).toEqual({ label: 'Feature', color: 'green' });
    expect(resolveCommitKind('feat', labels, { feat: { label: 'New' } })).toEqual({
      label: 'New',
      color: 'green',
    });
    expect(resolveCommitKind('ui', labels, { ui: { label: 'UI', color: 'pink' } })).toEqual({
      label: 'UI',
      color: 'pink',
    });
    expect(resolveCommitKind('wip', labels)).toEqual({ label: 'wip', color: 'gray' });
    expect(resolveCommitKind(' ', labels)).toBeUndefined();
    expect(resolveCommitKind(undefined, labels)).toBeUndefined();
  });

  it('finds commits and the merge that brought them in', () => {
    expect(findCommit(COMMIT_TRAIL_FIXTURE, '53f1b8a2c7e0')?.message).toBe(
      'Embed fonts in invoice exports'
    );
    expect(findParentMerge(COMMIT_TRAIL_FIXTURE, '53f1b8a2c7e0')?.id).toBe('9b7e01c3aa52');
    expect(findParentMerge(COMMIT_TRAIL_FIXTURE, 'a41c7e2b9d01')).toBeUndefined();
    expect(findCommit(COMMIT_TRAIL_FIXTURE, 'missing')).toBeUndefined();
  });

  it('names authors with their co-author and shortens long hashes', () => {
    const commit = findCommit(COMMIT_TRAIL_FIXTURE, '53f1b8a2c7e0')!;
    expect(commitAuthors(commit, DEFAULT_COMMIT_TRAIL_LABELS)).toBe('Tomás Reyes with Claude');
    expect(shortHash('a41c7e2b9d01')).toBe('a41c7e2');
    expect(shortHash('HEAD~1')).toBe('HEAD~1');
  });

  it('collects pending commits on every level', () => {
    const pending = collectPending([
      { id: 'a', message: 'a', author: { name: 'A' }, pending: true },
      {
        id: 'b',
        message: 'b',
        author: { name: 'B' },
        commits: [{ id: 'c', message: 'c', author: { name: 'C' }, pending: true }],
      },
    ]);
    expect([...pending]).toEqual(['a', 'c']);
  });
});
