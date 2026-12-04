import {
  DEFAULT_CHANGE_LEDGER_LABELS,
  formatChangeTime,
  getChainMarks,
  planRedo,
  planUndo,
  sortChangeLedgerEntries,
  type ChangeLedgerEntry,
} from './change-ledger';

const ENTRIES: ChangeLedgerEntry[] = [
  { id: 'merge', action: 'Merged PR 482', system: 'GitHub', at: 1000 },
  { id: 'deploy', action: 'Deployed', system: 'Vercel', at: 2000, dependsOn: ['merge'] },
  { id: 'price', action: 'Changed price', system: 'Stripe', at: 3000 },
  { id: 'coupon', action: 'Created coupon', system: 'Stripe', at: 4000 },
  {
    id: 'email',
    action: 'Sent email',
    system: 'HubSpot',
    at: 5000,
    reversible: false,
    dependsOn: ['coupon', 'price'],
  },
  { id: 'post', action: 'Posted', system: 'Slack', at: 6000, dependsOn: ['deploy', 'missing'] },
];

describe('ChangeLedger/change-ledger', () => {
  it('sorts the newest change first, the later entry first on equal times and bad dates last', () => {
    const sorted = sortChangeLedgerEntries([
      { id: 'a', action: 'A', system: 'S', at: 1 },
      { id: 'b', action: 'B', system: 'S', at: 3 },
      { id: 'c', action: 'C', system: 'S', at: 3 },
      { id: 'd', action: 'D', system: 'S', at: 'not a date' },
    ]);
    expect(sorted.map((entry) => entry.id)).toEqual(['c', 'b', 'a', 'd']);
  });

  it('undoes a change together with everything that builds on it, down the chain', () => {
    expect(planUndo(ENTRIES, 'merge')).toEqual({
      ids: ['merge', 'deploy', 'post'],
      also: ['deploy', 'post'],
      kept: [],
    });
  });

  it('keeps the changes that cannot be undone and skips the ones already undone', () => {
    expect(planUndo(ENTRIES, 'coupon')).toEqual({ ids: ['coupon'], also: [], kept: ['email'] });
    expect(planUndo(ENTRIES, 'merge', ['deploy'])).toEqual({
      ids: ['merge', 'post'],
      also: ['post'],
      kept: [],
    });
  });

  it('survives a cycle in dependsOn', () => {
    const cycle: ChangeLedgerEntry[] = [
      { id: 'a', action: 'A', system: 'S', at: 1, dependsOn: ['b'] },
      { id: 'b', action: 'B', system: 'S', at: 2, dependsOn: ['a'] },
    ];
    expect(planUndo(cycle, 'a').ids).toEqual(['a', 'b']);
    expect(planRedo(cycle, 'a', ['a', 'b'])).toEqual(['b', 'a']);
  });

  it('redoes a change after the undone changes it builds on', () => {
    expect(planRedo(ENTRIES, 'post', ['merge', 'deploy', 'post'])).toEqual([
      'merge',
      'deploy',
      'post',
    ]);
    expect(planRedo(ENTRIES, 'post', ['post'])).toEqual(['post']);
  });

  it('marks the chain of the pointed change only while it can be undone', () => {
    expect([...getChainMarks(ENTRIES, 'merge', [])]).toEqual([
      ['deploy', 'also'],
      ['post', 'also'],
    ]);
    expect([...getChainMarks(ENTRIES, 'price', [])]).toEqual([['email', 'kept']]);
    expect(getChainMarks(ENTRIES, 'merge', ['merge']).size).toBe(0);
    expect(getChainMarks(ENTRIES, 'email', []).size).toBe(0);
    expect(getChainMarks(ENTRIES, null, []).size).toBe(0);
  });

  it('names Undo with the number of changes that go with it', () => {
    expect(DEFAULT_CHANGE_LEDGER_LABELS.undoAction('Deployed app', 0)).toBe('Undo: Deployed app');
    expect(DEFAULT_CHANGE_LEDGER_LABELS.undoAction('Merged PR', 1)).toBe(
      'Undo: Merged PR, and 1 change that builds on it'
    );
    expect(DEFAULT_CHANGE_LEDGER_LABELS.undoAction('Merged PR', 2)).toBe(
      'Undo: Merged PR, and 2 changes that build on it'
    );
    expect(DEFAULT_CHANGE_LEDGER_LABELS.changes(1)).toBe('1 change');
  });

  it('formats the age in a compact form, narrow in English', () => {
    const now = new Date('2026-12-04T12:00:00Z');
    const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);
    expect(formatChangeTime(now, now)).toBe('now');
    expect(formatChangeTime(ago(40), now)).toBe('40s ago');
    expect(formatChangeTime(ago(125), now)).toBe('2m ago');
    expect(formatChangeTime(ago(3 * 3600), now)).toBe('3h ago');
    expect(formatChangeTime(ago(2 * 86_400), now)).toBe('2d ago');
    expect(formatChangeTime(ago(125), now, 'ru')).toBe('2 мин. назад');
    expect(formatChangeTime('not a date', now)).toBe('');
  });
});
