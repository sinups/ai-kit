import { TRACE_FIXTURE } from './fixtures';
import {
  formatTraceCost,
  formatTraceDuration,
  formatTraceTick,
  getAxis,
  getHiddenCalls,
  getRunStatus,
  hasRunningSpan,
  latestEnd,
  layoutTrace,
  niceStep,
  placeTag,
  type TraceSpan,
} from './trace-waterfall';

describe('trace-waterfall', () => {
  it('flattens the tree in start order with levels and descendants', () => {
    const { rows } = layoutTrace(TRACE_FIXTURE, { now: 0 });
    expect(rows.map((row) => [row.span.id, row.level, row.descendants])).toEqual([
      ['run', 1, 5],
      ['plan', 2, 0],
      ['research', 2, 3],
      ['search-linear', 3, 0],
      ['search-notion', 3, 0],
      ['query', 3, 0],
    ]);
  });

  it('adds up the totals of the run from the own values of every span', () => {
    const { totals } = layoutTrace(TRACE_FIXTURE, { now: 0 });
    expect(totals).toEqual({
      duration: 15_000,
      cost: 0.125,
      tokens: 4080,
      llmCalls: 1,
      toolCalls: 3,
      errors: 1,
    });
  });

  it('rolls the cost of the children up into agents', () => {
    const { rows } = layoutTrace(TRACE_FIXTURE, { now: 0 });
    const cost = Object.fromEntries(rows.map((row) => [row.span.id, row.cost]));
    expect(cost.run).toBeCloseTo(0.125);
    expect(cost.research).toBeCloseTo(0.005);
  });

  it('marks the slowest finished call and skips failed ones', () => {
    expect(layoutTrace(TRACE_FIXTURE, { now: 0 }).slowestId).toBe('plan');
    expect(layoutTrace(TRACE_FIXTURE, { now: 0, markSlowest: false }).slowestId).toBeNull();
  });

  it('hides the rows under a folded span and keeps their calls for marks', () => {
    const { rows } = layoutTrace(TRACE_FIXTURE, { now: 0, collapsed: ['research'] });
    expect(rows.filter((row) => row.hidden).map((row) => row.span.id)).toEqual([
      'search-linear',
      'search-notion',
      'query',
    ]);
    const index = rows.findIndex((row) => row.span.id === 'research');
    expect(getHiddenCalls(rows, index)).toHaveLength(3);
  });

  it('grows a running span into now', () => {
    const live: TraceSpan = { ...TRACE_FIXTURE, status: 'running', end: undefined, children: [] };
    const { rows, range } = layoutTrace(live, { now: 21_000 });
    expect(rows[0].duration).toBe(21_000);
    expect(range).toBeGreaterThanOrEqual(21_000);
    expect(hasRunningSpan(live)).toBe(true);
    expect(getRunStatus(live)).toBe('live');
  });

  it('steps the bars across to the total in the cost measure', () => {
    const { rows, range } = layoutTrace(TRACE_FIXTURE, { now: 0, measure: 'cost' });
    const by = Object.fromEntries(rows.map((row) => [row.span.id, row]));
    expect(by.plan.offset).toBe(0);
    expect(by.plan.extent).toBeCloseTo(0.12);
    expect(by['search-linear'].offset).toBeCloseTo(0.12);
    expect(by.run.extent).toBeCloseTo(0.125);
    expect(range).toBeGreaterThan(0.125);
  });

  it('keeps the axis at least minRange long and in round steps', () => {
    expect(getAxis(7600, 10_000)).toEqual({ range: 10_000, ticks: [0, 2000, 4000, 6000, 8000] });
    expect(getAxis(38_000, 10_000).ticks).toEqual([0, 10_000, 20_000, 30_000, 40_000]);
    expect(niceStep(0)).toBe(1);
  });

  it('survives an empty root, a duplicate id and a bad number', () => {
    expect(layoutTrace(null, { now: 0 }).rows).toEqual([]);
    const broken: TraceSpan = {
      id: 'a',
      title: 'A',
      kind: 'agent',
      status: 'completed',
      start: Number.NaN,
      end: 10,
      children: [{ id: 'a', title: 'Again', kind: 'tool', status: 'completed', start: 1, end: 2 }],
    };
    expect(layoutTrace(broken, { now: 0 }).rows).toHaveLength(1);
    expect(latestEnd(broken)).toBe(10);
  });

  it('formats durations and costs the way the affectUI waterfall reads', () => {
    expect(formatTraceDuration(900)).toBe('900ms');
    expect(formatTraceDuration(6900)).toBe('6.9s');
    expect(formatTraceDuration(7000)).toBe('7s');
    expect(formatTraceDuration(38_394)).toBe('38s');
    expect(formatTraceDuration(65_000)).toBe('1m 5s');
    expect(formatTraceTick(0, 10_000)).toBe('0s');
    expect(formatTraceTick(2500, 2500)).toBe('2.5s');
    expect(formatTraceTick(500, 500)).toBe('500ms');
    expect(formatTraceTick(120_000, 60_000)).toBe('2m');
    expect(formatTraceCost(0)).toBe('$0');
    expect(formatTraceCost(0.0004)).toBe('<$0.001');
    expect(formatTraceCost(0.005)).toBe('$0.005');
    expect(formatTraceCost(0.042)).toBe('$0.042');
    expect(formatTraceCost(0.12)).toBe('$0.12');
    expect(formatTraceCost(1.5)).toBe('$1.50');
  });

  it('keeps the Slowest tag next to the value label', () => {
    expect(placeTag(500, 100, 10, 20, 60, 70)).toEqual({ side: 'after', slowSide: 'with' });
    expect(placeTag(500, 100, 40, 40, 80, 70)).toEqual({ side: 'inside', slowSide: 'after' });
    expect(placeTag(500, 100, 20, 70, 80, 70)).toEqual({ side: 'inside', slowSide: 'before' });
    expect(placeTag(500, 100, 85, 5, 80, 0)).toEqual({ side: 'before', slowSide: 'with' });
    expect(placeTag(0, 100, 80, 10, undefined, 70)).toEqual({ side: 'inside', slowSide: 'before' });
  });
});
