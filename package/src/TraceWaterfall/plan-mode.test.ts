import { PLAN_FIXTURE, TRACE_FIXTURE } from './fixtures';
import {
  CLOCK_TICK_STEPS,
  getAxis,
  getPlanExtent,
  layoutPlan,
  layoutTrace,
  PLAN_CHIP_GAP,
  placePlanChips,
} from './trace-waterfall';

describe('trace-waterfall plan and token layouts', () => {
  const steps = layoutTrace(PLAN_FIXTURE, { now: 90_000 }).rows.filter((row) => row.level > 1);

  it('splits every started step into its planned part, its overrun and the gap to plan', () => {
    const plan = layoutPlan(steps, 90_000);
    expect(plan.rows.brief).toMatchObject({ plannedExtent: 20_000, extent: 16_000, delta: -4000 });
    expect(plan.rows.copy).toMatchObject({ extent: 52_000, within: 40_000, delta: 12_000 });
    expect(plan.rows.layout).toMatchObject({ extent: 74_000, within: 60_000, delta: 14_000 });
  });

  it('moves queued steps by the slip of the steps planned before them, never before now', () => {
    const plan = layoutPlan(steps, 90_000);
    expect(plan.rows.tests).toMatchObject({ offset: 90_000, extent: 30_000, expected: true });
    expect(plan.rows.pr).toMatchObject({ offset: 120_000, extent: 15_000, expected: true });
    expect(plan.plannedFinish).toBe(125_000);
    expect(plan.eta).toBe(135_000);
    expect(plan.gap).toBe(10_000);
    expect(getPlanExtent(plan, 90_000, 90_000)).toBe(135_000);
  });

  it('calls a gap under a second on plan and ignores steps without a plan', () => {
    const early = layoutTrace(
      {
        ...PLAN_FIXTURE,
        status: 'completed',
        children: [
          { ...PLAN_FIXTURE.children![0], end: 19_500 },
          { id: 'free', title: 'Free', kind: 'tool', status: 'completed', start: 0, end: 5000 },
        ],
      },
      { now: 19_500 }
    ).rows.filter((row) => row.level > 1);
    const plan = layoutPlan(early, 19_500);
    expect(plan.gap).toBe(0);
    expect(plan.rows.free).toMatchObject({ plannedExtent: 0, delta: undefined });
    expect(layoutPlan([], 0).hasPlan).toBe(false);
  });

  it('steps the bars across by tokens and adds the tokens of children up', () => {
    const { rows, range } = layoutTrace(TRACE_FIXTURE, { now: 0, measure: 'tokens' });
    const plan = rows.find((row) => row.span.id === 'plan')!;
    expect(plan).toMatchObject({ offset: 0, extent: 4080, tokensIn: 3200, tokensOut: 880 });
    expect(rows[0]).toMatchObject({ tokensIn: 3200, tokensOut: 880, extent: 4080 });
    expect(range).toBeGreaterThanOrEqual(4080);
  });

  it('steps the plan axis in clock units', () => {
    expect(getAxis(213_000, 10_000, CLOCK_TICK_STEPS)).toEqual({
      range: 300_000,
      ticks: [0, 60_000, 120_000, 180_000, 240_000],
    });
    expect(getAxis(40_000, 10_000, CLOCK_TICK_STEPS).ticks).toEqual([
      0, 10_000, 20_000, 30_000, 40_000,
    ]);
    expect(getAxis(213_000, 10_000).ticks[1]).toBe(50_000);
  });

  it('keeps queued spans out of the run time', () => {
    const { totals } = layoutTrace(PLAN_FIXTURE, { now: 90_000 });
    expect(totals.duration).toBe(90_000);
  });
});

describe('placePlanChips', () => {
  it('ends the first chip at its line and starts the second at its line when there is room', () => {
    expect(placePlanChips([200, 260], [80, 90], 400)).toEqual([120, 260]);
  });

  it('keeps the chips apart when the two finish lines are a few seconds apart near the end', () => {
    const [first, second] = placePlanChips([300, 306], [80, 90], 320)!;
    expect(second + 90).toBeLessThanOrEqual(320);
    expect(first + 80 + PLAN_CHIP_GAP).toBeLessThanOrEqual(second);
    expect(first).toBeGreaterThanOrEqual(0);
  });

  it('keeps the chips apart near the start of the lane', () => {
    const [first, second] = placePlanChips([10, 12], [80, 90], 320)!;
    expect(first).toBe(0);
    expect(second).toBe(80 + PLAN_CHIP_GAP);
  });

  it('gives up when both chips cannot share the lane or nothing is measured', () => {
    expect(placePlanChips([100, 120], [120, 120], 200)).toBeNull();
    expect(placePlanChips([100, 120], [0, 0], 200)).toBeNull();
    expect(placePlanChips([100, 120], [80, 80], 0)).toBeNull();
  });
});
