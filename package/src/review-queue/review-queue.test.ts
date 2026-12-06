import {
  bodyToText,
  countFilters,
  DEFAULT_REVIEW_QUEUE_LABELS,
  describeRowStatus,
  formatReviewAge,
  getAgeLevel,
  getFlags,
  matchesFilter,
  sortReviewItems,
  type ReviewQueueItem,
} from './review-queue';

const MINUTE = 60_000;

function item(id: string, patch: Partial<ReviewQueueItem> = {}): ReviewQueueItem {
  return { id, title: id, kind: 'Code change', agent: { name: 'coder' }, createdAt: 0, ...patch };
}

describe('review-queue', () => {
  it('formats the wait in whole minutes, hours and days', () => {
    expect(formatReviewAge(Number.NaN)).toBe('now');
    expect(formatReviewAge(59_999)).toBe('now');
    expect(formatReviewAge(MINUTE)).toBe('1m');
    expect(formatReviewAge(59 * MINUTE)).toBe('59m');
    expect(formatReviewAge(60 * MINUTE)).toBe('1h');
    expect(formatReviewAge(25 * 60 * MINUTE)).toBe('1d');
  });

  it('keeps every wait boundary', () => {
    const table: [number, string][] = [
      [-5 * MINUTE, 'now'],
      [Number.POSITIVE_INFINITY, 'now'],
      [60 * MINUTE - 1, '59m'],
      [24 * 60 * MINUTE - 1, '23h'],
      [24 * 60 * MINUTE, '1d'],
      [400 * 24 * 60 * MINUTE, '400d'],
    ];
    expect(table.map(([ms]) => formatReviewAge(ms))).toEqual(table.map(([, text]) => text));
  });

  it('sorts by risk, then the oldest first, and keeps the given order', () => {
    const items = [
      item('low-new', { risk: 'low', createdAt: 3 }),
      item('none', { createdAt: 1 }),
      item('high', { risk: 'high', createdAt: 5 }),
      item('medium', { risk: 'medium', createdAt: 2 }),
    ];
    expect(sortReviewItems(items, 'risk').map((i) => i.id)).toEqual([
      'high',
      'medium',
      'none',
      'low-new',
    ]);
    expect(sortReviewItems(items, 'oldest').map((i) => i.id)).toEqual([
      'none',
      'medium',
      'low-new',
      'high',
    ]);
    expect(sortReviewItems(items, 'given')).toBe(items);
  });

  it('counts and filters high risk and low confidence items', () => {
    const items = [
      item('a', { risk: 'high', confidence: 0.4 }),
      item('b', { confidence: 0.9 }),
      item('c'),
    ];
    expect(countFilters(items, 0.7)).toEqual({ all: 3, high: 1, unsure: 1 });
    expect(items.filter((i) => matchesFilter(i, 'unsure', 0.7)).map((i) => i.id)).toEqual(['a']);
    expect(matchesFilter(items[2], 'all', 0.7)).toBe(true);
  });

  it('turns late at 75% of the SLA and overdue past it', () => {
    expect(getAgeLevel(10, 0)).toBe('fresh');
    expect(getAgeLevel(74, 100)).toBe('fresh');
    expect(getAgeLevel(75, 100)).toBe('late');
    expect(getAgeLevel(100, 100)).toBe('late');
    expect(getAgeLevel(101, 100)).toBe('overdue');
  });

  it('reads the body and its flagged spans', () => {
    const flag = { text: 'i < 10', note: 'Why ten?' };
    const extra = { text: 'retry', note: 'Unsure' };
    const queued = item('a', { body: ['for (', flag, ')'], flags: [extra] });
    expect(bodyToText(queued.body)).toBe('for (i < 10)');
    expect(bodyToText(undefined)).toBe('');
    expect(getFlags(queued)).toEqual([flag, extra]);
  });

  it('describes a row for screen readers', () => {
    expect(
      describeRowStatus(
        item('a', { risk: 'high', confidence: 0.42 }),
        '3m',
        DEFAULT_REVIEW_QUEUE_LABELS
      )
    ).toMatch(/^high risk, .*42.*, .*3m/);
  });
});
