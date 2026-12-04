import {
  formatCost,
  formatLimitValue,
  formatResetIn,
  getDailyAverage,
  getDisplayPercent,
  getRatio,
  getRelativePercents,
  getTightestLimit,
  getUsageLevel,
  getUsageShares,
  isUnlimited,
  sortDailyUsage,
} from './usage';

describe('model-settings/usage', () => {
  it('computes the level from thresholds', () => {
    expect(getUsageLevel(50, 100)).toBe('normal');
    expect(getUsageLevel(75, 100)).toBe('warning');
    expect(getUsageLevel(95, 100)).toBe('danger');
    expect(getUsageLevel(60, 100, 0.5, 0.6)).toBe('danger');
    expect(getUsageLevel(10, 0)).toBe('normal');
  });

  it('clamps ratios and scales bars to the largest value', () => {
    expect(getRatio(150, 100)).toBe(1);
    expect(getRatio(-1, 100)).toBe(0);
    expect(getRelativePercents([50, 100, 0])).toEqual([50, 100, 0]);
    expect(getRelativePercents([0, 0])).toEqual([0, 0]);
    expect(getRelativePercents([1, 3])).toEqual([33.3, 100]);
  });

  it('formats costs and limit values', () => {
    expect(formatCost(12)).toBe('$12');
    expect(formatCost(12.5)).toBe('$12.50');
    expect(formatCost(0.5)).toBe('$0.50');
    expect(formatCost(3.456, 'EUR')).toBe('€3.46');
    expect(formatLimitValue(1_250_000, 'tokens')).toBe('1.3M');
    expect(formatLimitValue(420, 'requests')).toBe('420');
    expect(formatLimitValue(20, 'cost')).toBe('$20');
    expect(formatCost(12.5, 'EUR', 'de-DE')).toBe('12,50\u00a0€');
  });

  it('formats the time until reset', () => {
    const now = new Date('2026-09-17T10:00:00Z');
    expect(formatResetIn('2026-09-17T12:15:00Z', now)).toBe('2h 15m');
    expect(formatResetIn('2026-09-17T10:40:00Z', now)).toBe('40m');
    expect(formatResetIn('2026-09-19T13:00:00Z', now)).toBe('2d 3h');
    expect(formatResetIn('2026-09-17T09:00:00Z', now)).toBeNull();
    expect(formatResetIn(undefined, now)).toBeNull();
    expect(formatResetIn('2026-09-17T12:00:00Z', now)).toBe('2h');
    expect(formatResetIn('2026-09-19T10:00:00Z', now)).toBe('2d');
    expect(formatResetIn('2026-09-17T12:15:00Z', now, 'de-DE')).not.toBe('2h 15m');
  });

  it('sorts days from oldest to newest', () => {
    const days = sortDailyUsage([
      { date: '2026-09-17', tokens: 1 },
      { date: new Date('2026-09-15'), tokens: 2 },
    ]);
    expect(days.map((day) => day.tokens)).toEqual([2, 1]);
  });
});

describe('model-settings/usage shares and percents', () => {
  it('keeps a whole percent away from the ends it has not reached', () => {
    expect(getDisplayPercent(0)).toBe(0);
    expect(getDisplayPercent(0.004)).toBe(1);
    expect(getDisplayPercent(0.5)).toBe(50);
    expect(getDisplayPercent(0.996)).toBe(99);
    expect(getDisplayPercent(1)).toBe(100);
    expect(getDisplayPercent(Number.NaN)).toBe(0);
  });

  it('picks the limit closest to its end and skips limits without one', () => {
    const limits = [
      { id: 'a', label: 'A', used: 10, limit: 100 },
      { id: 'b', label: 'B', used: 9, limit: 10 },
      { id: 'c', label: 'C', used: 500, limit: Infinity },
      { id: 'd', label: 'D', used: 5, limit: 0 },
    ];
    expect(getTightestLimit(limits)?.id).toBe('b');
    expect(getTightestLimit([limits[2]])).toBeNull();
    expect(isUnlimited(Infinity)).toBe(true);
    expect(isUnlimited(0)).toBe(false);
  });

  it('sorts models into shares of the total and folds the tail', () => {
    const shares = getUsageShares(
      [
        { model: 'small', tokens: 10 },
        { model: 'big', tokens: 70, cost: 7 },
        { model: 'mid', tokens: 20, cost: 2 },
      ],
      'Other',
      2
    );
    expect(shares.map((share) => [share.label, share.tokens, share.cost, share.rest])).toEqual([
      ['big', 70, 7, false],
      ['Other', 30, 2, true],
    ]);
    expect(shares.map((share) => share.ratio)).toEqual([0.7, 0.3]);
    expect(getUsageShares([{ model: 'none', tokens: 0 }], 'Other')[0].ratio).toBe(0);
    expect(getUsageShares([], 'Other')).toEqual([]);
  });

  it('averages tokens per day', () => {
    expect(getDailyAverage([])).toBe(0);
    expect(
      getDailyAverage([
        { date: '2026-09-15', tokens: 100 },
        { date: '2026-09-16', tokens: 300 },
      ])
    ).toBe(200);
  });
});
