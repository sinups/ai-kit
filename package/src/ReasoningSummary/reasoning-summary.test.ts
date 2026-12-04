import {
  DEFAULT_REASONING_SUMMARY_LABELS,
  effortBars,
  formatModelTokens,
  formatReasoningTime,
  formatTotalTime,
  initialOf,
  stepTime,
  totalsByKind,
  totalsByModel,
  type ReasoningStep,
} from './reasoning-summary';

const STEPS: ReasoningStep[] = [
  { id: 'a', kind: 'search', durationMs: 1800, modelId: 'opus' },
  { id: 'b', kind: 'search', durationMs: 1500, modelId: 'opus' },
  { id: 'c', kind: 'analyze', durationMs: 2200, modelId: 'grok' },
  { id: 'd', kind: 'code', durationMs: 1600, modelId: 'gpt' },
  { id: 'e', kind: 'test', durationMs: 3700, modelId: 'gpt' },
];

describe('ReasoningSummary/reasoning-summary', () => {
  it('formats a time with one decimal under a minute and as a duration above', () => {
    expect(formatReasoningTime(3300)).toBe('3.3s');
    expect(formatReasoningTime(0)).toBe('0.0s');
    expect(formatReasoningTime(59_990)).toBe('59.9s');
    expect(formatReasoningTime(125_000)).toBe('2m 5s');
    expect(formatReasoningTime(7_200_000)).toBe('2h');
    expect(formatReasoningTime(Number.NaN)).toBe('0.0s');
    expect(formatReasoningTime(-5)).toBe('0.0s');
    expect(formatReasoningTime(2500, { seconds: ' с' })).toBe('2.5 с');
  });

  it('drops the decimal of the total from ten seconds on', () => {
    expect(formatTotalTime(3900)).toBe('3.9s');
    expect(formatTotalTime(10_800)).toBe('11s');
    expect(formatTotalTime(10_400)).toBe('10s');
    expect(formatTotalTime(59_600)).toBe('1m');
  });

  it('sums the time of each kind in the order the kinds first appear', () => {
    const totals = totalsByKind(
      STEPS,
      STEPS.map((step) => step.durationMs ?? 0)
    );
    expect(totals).toEqual([
      { kind: 'search', ms: 3300, steps: 2 },
      { kind: 'analyze', ms: 2200, steps: 1 },
      { kind: 'code', ms: 1600, steps: 1 },
      { kind: 'test', ms: 3700, steps: 1 },
    ]);
  });

  it('gives every model its time, its steps and the kind it spent most time on', () => {
    const totals = totalsByModel(
      STEPS,
      STEPS.map((step) => step.durationMs ?? 0)
    );
    expect(totals.get('opus')).toEqual({ ms: 3300, steps: 2, mainKind: 'search' });
    expect(totals.get('gpt')).toEqual({ ms: 5300, steps: 2, mainKind: 'test' });
    expect(totals.has('nobody')).toBe(false);
  });

  it('counts a running step from its start and holds broken times at zero', () => {
    expect(stepTime({ id: 'r', kind: 'search', running: true, startedAt: 1000 }, 4500)).toBe(3500);
    expect(stepTime({ id: 'r', kind: 'search', running: true }, 4500, 4000)).toBe(500);
    expect(stepTime({ id: 'x', kind: 'search', durationMs: Number.NaN }, 0)).toBe(0);
    expect(stepTime({ id: 'x', kind: 'search', running: true, durationMs: 800 }, 9000)).toBe(800);
  });

  it('lights one to four effort bars and none for an unknown level', () => {
    expect(['low', 'medium', 'high', 'max', 'turbo', undefined].map(effortBars)).toEqual([
      1, 2, 3, 4, 0, 0,
    ]);
  });

  it('formats tokens, cost and initials of the details', () => {
    expect(formatModelTokens({ input: 18_000, output: 2500 })).toBe('20.5k');
    expect(formatModelTokens({})).toBeUndefined();
    expect(DEFAULT_REASONING_SUMMARY_LABELS.cost(0.061)).toBe('$0.06');
    expect(DEFAULT_REASONING_SUMMARY_LABELS.cost(0.004)).toBe('<$0.01');
    expect(DEFAULT_REASONING_SUMMARY_LABELS.sources(12345)).toBe('Searched 12,345 sources');
    expect(DEFAULT_REASONING_SUMMARY_LABELS.sources(1)).toBe('Searched 1 source');
    expect(initialOf('  grok')).toBe('G');
    expect(initialOf('')).toBe('?');
  });
});
