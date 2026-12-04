import { getTurnSummaryParts, getTurnSummarySegments } from './turn-summary';

describe('TurnSummary/turn-summary', () => {
  it('builds the summary segments', () => {
    expect(
      getTurnSummarySegments({
        durationMs: 123_000,
        tokens: 40_000,
        tokenBudget: 100_000,
        backgroundTasks: 2,
      })
    ).toEqual(['Took 2m 3s', '40k / 100k', '2 tasks left running']);
    expect(getTurnSummarySegments({ durationMs: 5000, tokens: 1200 })).toEqual([
      'Took 5s',
      '1.2k tokens',
    ]);
  });

  it('uses the singular for one task', () => {
    expect(getTurnSummarySegments({ durationMs: 5000, backgroundTasks: 1 })).toEqual([
      'Took 5s',
      '1 task left running',
    ]);
  });

  it('returns the time as the value of the worked part', () => {
    expect(getTurnSummaryParts({ durationMs: 123_000 })).toEqual([
      { kind: 'worked', text: 'Took 2m 3s', value: '2m 3s' },
    ]);
  });

  it('skips a duration that is not a number', () => {
    expect(getTurnSummarySegments({ durationMs: Number.NaN, tokens: 1200 })).toEqual([
      '1.2k tokens',
    ]);
    expect(getTurnSummarySegments({ durationMs: Number.POSITIVE_INFINITY })).toEqual([]);
  });

  it('ignores a budget that is zero, negative or not a number', () => {
    for (const tokenBudget of [0, -100, Number.NaN]) {
      expect(getTurnSummarySegments({ durationMs: 5000, tokens: 1200, tokenBudget })).toEqual([
        'Took 5s',
        '1.2k tokens',
      ]);
    }
  });

  it('skips tokens that are not a number', () => {
    expect(getTurnSummarySegments({ durationMs: 5000, tokens: Number.NaN })).toEqual(['Took 5s']);
  });

  it('counts only whole running tasks above zero', () => {
    expect(getTurnSummarySegments({ durationMs: 5000, backgroundTasks: -1 })).toEqual(['Took 5s']);
    expect(getTurnSummarySegments({ durationMs: 5000, backgroundTasks: 0.5 })).toEqual(['Took 5s']);
    expect(getTurnSummarySegments({ durationMs: 5000, backgroundTasks: 2.7 })).toEqual([
      'Took 5s',
      '2 tasks left running',
    ]);
  });
});
