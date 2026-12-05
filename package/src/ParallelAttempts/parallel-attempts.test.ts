import {
  DEFAULT_PARALLEL_ATTEMPTS_LABELS,
  clampPercent,
  getBarPercent,
  getBestAttempt,
  getTotalCost,
  modelName,
  resolvePicked,
  toTaskStatus,
  type ParallelAttempt,
} from './parallel-attempts';

const attempt = (
  overrides: Partial<ParallelAttempt> & Pick<ParallelAttempt, 'id'>
): ParallelAttempt => ({
  model: { id: overrides.id, name: overrides.id },
  status: 'done',
  ...overrides,
});

describe('parallel attempts', () => {
  it('names the model with its version', () => {
    expect(modelName({ id: 'o', name: 'Opus', version: '5.5' })).toBe('Opus 5.5');
    expect(modelName({ id: 'g', name: 'GPT-6 Sol' })).toBe('GPT-6 Sol');
  });

  it('clamps the bar to 0–100 and fills a done one', () => {
    expect(clampPercent(undefined)).toBe(0);
    expect(clampPercent(Number.NaN)).toBe(0);
    expect(clampPercent(140)).toBe(100);
    expect(clampPercent(-5)).toBe(0);
    expect(getBarPercent(attempt({ id: 'a', status: 'done', progress: 40 }))).toBe(100);
    expect(getBarPercent(attempt({ id: 'a', status: 'queued', progress: 40 }))).toBe(0);
    expect(getBarPercent(attempt({ id: 'a', status: 'failed', progress: 62 }))).toBe(62);
  });

  it('marks the best only once every attempt is settled', () => {
    const running = [
      attempt({ id: 'a', score: 78 }),
      attempt({ id: 'b', status: 'running', progress: 30 }),
    ];
    expect(getBestAttempt(running)).toBeUndefined();
    const settled = [
      attempt({ id: 'a', score: 78 }),
      attempt({ id: 'b', score: 94 }),
      attempt({ id: 'c', status: 'failed', score: 99 }),
      attempt({ id: 'd', score: 94 }),
    ];
    expect(getBestAttempt(settled)?.id).toBe('b');
    expect(
      getBestAttempt([attempt({ id: 'a' }), attempt({ id: 'b', status: 'failed' })])
    ).toBeUndefined();
    expect(getBestAttempt([])).toBeUndefined();
  });

  it('sums the known costs', () => {
    expect(getTotalCost([attempt({ id: 'a' })])).toBeUndefined();
    expect(
      getTotalCost([
        attempt({ id: 'a', cost: 0.31 }),
        attempt({ id: 'b', cost: 0.27 }),
        attempt({ id: 'c' }),
      ])
    ).toBeCloseTo(0.58);
  });

  it('resolves the pick', () => {
    const settled = [
      attempt({ id: 'a', score: 78 }),
      attempt({ id: 'b', score: 94 }),
      attempt({ id: 'c', status: 'failed' }),
    ];
    expect(resolvePicked(settled, undefined, true)).toBe('b');
    expect(resolvePicked(settled, undefined, false)).toBeNull();
    expect(resolvePicked(settled, 'a', true)).toBe('a');
    expect(resolvePicked(settled, null, true)).toBeNull();
    expect(resolvePicked(settled, 'c', true)).toBeNull();
    expect(resolvePicked(settled, 'missing', true)).toBeNull();
  });

  it('maps statuses to task statuses for the elapsed time', () => {
    expect(toTaskStatus('done')).toBe('completed');
    expect(toTaskStatus('running')).toBe('running');
    expect(toTaskStatus('cancelled')).toBe('cancelled');
  });

  it('has readable default labels', () => {
    expect(DEFAULT_PARALLEL_ATTEMPTS_LABELS.title(3)).toBe('Best of 3');
    expect(DEFAULT_PARALLEL_ATTEMPTS_LABELS.done(1, 3)).toBe('1 of 3 done');
    expect(DEFAULT_PARALLEL_ATTEMPTS_LABELS.useAction('GPT-6 Sol', 94)).toBe(
      'Use GPT-6 Sol, score 94'
    );
    expect(DEFAULT_PARALLEL_ATTEMPTS_LABELS.usingAction('GPT-6 Sol')).toBe('Using GPT-6 Sol');
  });
});
