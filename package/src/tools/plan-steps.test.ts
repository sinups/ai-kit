import {
  formatPlanRunTime,
  formatPlanStepTime,
  getPlanRun,
  getPlanRunElapsed,
  readPlanEstimate,
  readPlanSteps,
  type PlanStep,
} from './plan-steps';

const step = (
  id: string,
  status?: PlanStep['status'],
  extra: Partial<PlanStep> = {}
): PlanStep => ({
  id,
  title: id,
  status,
  ...extra,
});

describe('tools/plan-steps', () => {
  it('is idle while every step is pending', () => {
    expect(getPlanRun([step('a'), step('b')])).toMatchObject({
      status: 'idle',
      position: 0,
      total: 2,
    });
    expect(getPlanRun([])).toMatchObject({ status: 'idle', total: 0 });
  });

  it('points at the running step and keeps when it started', () => {
    const run = getPlanRun([
      step('a', 'done', { durationMs: 1300 }),
      step('b', 'running', { startedAt: 1000 }),
      step('c'),
    ]);
    expect(run).toMatchObject({
      status: 'running',
      position: 2,
      total: 3,
      finishedMs: 1300,
      runningSince: 1000,
    });
  });

  it('treats a run between two steps as running at the next pending step', () => {
    expect(getPlanRun([step('a', 'done'), step('b'), step('c')])).toMatchObject({
      status: 'running',
      position: 2,
    });
  });

  it('fails at the first failed step when nothing runs', () => {
    expect(getPlanRun([step('a', 'done'), step('b', 'failed'), step('c')])).toMatchObject({
      status: 'failed',
      position: 2,
    });
  });

  it('is done when every step is done or skipped', () => {
    expect(getPlanRun([step('a', 'done'), step('b', 'skipped')]).status).toBe('done');
  });

  it('adds the live time of the running step to the finished ones', () => {
    const steps = [
      step('a', 'done', { durationMs: 2000 }),
      step('b', 'running', { startedAt: 10_000 }),
    ];
    expect(getPlanRunElapsed(getPlanRun(steps), steps, 13_500)).toBe(5500);
    const reported = [
      step('a', 'done', { durationMs: 2000 }),
      step('b', 'running', { durationMs: 700 }),
    ];
    expect(getPlanRunElapsed(getPlanRun(reported), reported, 0)).toBe(2700);
    const silent = [step('a', 'done'), step('b', 'running')];
    expect(getPlanRunElapsed(getPlanRun(silent), silent, 99)).toBeUndefined();
  });

  it('formats step and run times', () => {
    expect(formatPlanStepTime(0)).toBe('0.0s');
    expect(formatPlanStepTime(1349)).toBe('1.3s');
    expect(formatPlanStepTime(65_000)).toBe('1m 5s');
    expect(formatPlanStepTime(120_000)).toBe('2m');
    expect(formatPlanStepTime(Number.NaN)).toBe('');
    expect(formatPlanRunTime(4999)).toBe('4s');
    expect(formatPlanRunTime(125_000)).toBe('2m 5s');
  });

  it('keeps only steps with an id and a title', () => {
    expect(readPlanSteps(undefined)).toEqual([]);
    expect(readPlanSteps([{ id: 'a', title: 'A' }, { title: 'no id' }, null, 'x'])).toEqual([
      { id: 'a', title: 'A' },
    ]);
  });

  it('reads a time estimate only from a non-empty string', () => {
    expect(readPlanEstimate('  ~2 min ')).toBe('~2 min');
    expect(readPlanEstimate('   ')).toBe('');
    expect(readPlanEstimate(120000)).toBe('');
    expect(readPlanEstimate(undefined)).toBe('');
  });
});
