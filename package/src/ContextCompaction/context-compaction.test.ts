import {
  clampIndex,
  getEntriesTokens,
  getFoldedSinceLast,
  getSummaryTokensBefore,
  type ContextCompactionEntry,
} from './context-compaction';

const BEFORE: ContextCompactionEntry[] = [
  { id: 'system', kind: 'system', label: 'System prompt', tokens: 3_200 },
  { id: 'u1', kind: 'user', label: 'Fix the cart total', tokens: 400 },
  { id: 'a1', kind: 'assistant', label: 'Looking at the cart', tokens: 600 },
  { id: 't1', kind: 'tool', label: 'search_code', tokens: 6_200 },
];

const SUMMARY: ContextCompactionEntry = {
  id: 's1',
  kind: 'summary',
  label: 'Summary – cart fixed',
  tokens: 900,
  folded: [
    { id: 'u1', kind: 'user', label: 'Fix the cart total', tokens: 400 },
    { id: 'a1', kind: 'assistant', label: 'Looking at the cart', tokens: 600 },
    { id: 'gone', kind: 'file', label: 'cart.ts', tokens: 9_000 },
  ],
};

describe('ContextCompaction/context-compaction', () => {
  it('sums tokens and ignores negative sizes', () => {
    expect(getEntriesTokens(BEFORE)).toBe(10_400);
    expect(getEntriesTokens([{ tokens: -5 }, { tokens: 10 }])).toBe(10);
  });

  it('takes the size before a summary from tokensBefore or the folded entries', () => {
    expect(getSummaryTokensBefore(SUMMARY)).toBe(10_000);
    expect(getSummaryTokensBefore({ ...SUMMARY, tokensBefore: 120_000 })).toBe(120_000);
    expect(getSummaryTokensBefore({ ...SUMMARY, folded: [] })).toBeUndefined();
  });

  it('finds entries on screen that a new summary folded', () => {
    const next = [BEFORE[0], SUMMARY, BEFORE[3]];
    const folded = getFoldedSinceLast(BEFORE, next);
    expect([...folded.keys()]).toEqual(['s1']);
    expect(folded.get('s1')?.map((entry) => entry.id)).toEqual(['u1', 'a1']);
  });

  it('does not fold for a summary that was already there or kept its entries', () => {
    const withSummary = [BEFORE[0], SUMMARY, BEFORE[3]];
    expect(getFoldedSinceLast(withSummary, withSummary).size).toBe(0);
    expect(getFoldedSinceLast(BEFORE, [...BEFORE, SUMMARY]).size).toBe(0);
  });

  it('starts the list on the newest entry and clamps the current one', () => {
    expect(clampIndex(null, 4)).toBe(3);
    expect(clampIndex(9, 4)).toBe(3);
    expect(clampIndex(1, 4)).toBe(1);
    expect(clampIndex(null, 0)).toBe(-1);
  });
});
