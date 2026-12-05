import {
  DEFAULT_FAN_OUT_GRID_LABELS,
  formatRemaining,
  getFanOutStatusLabel,
  getFanOutUiStatus,
  getProgressStep,
  getTaskDuration,
  summarizeFanOut,
  type FanOutTask,
} from './fan-out-grid';

const done = (id: string, start: number, end: number, cost = 0.01): FanOutTask => ({
  id,
  title: id,
  status: 'completed',
  startedAt: start,
  endedAt: end,
  cost,
});

describe('summarizeFanOut', () => {
  it('counts every status, sums the cost and lists failed ids in order', () => {
    const summary = summarizeFanOut([
      done('a', 0, 1000),
      { id: 'b', title: 'b', status: 'failed', cost: 0.02 },
      { id: 'c', title: 'c', status: 'running' },
      { id: 'd', title: 'd', status: 'failed' },
      { id: 'e', title: 'e', status: 'queued' },
    ]);
    expect(summary.total).toBe(5);
    expect(summary.counts).toEqual({
      queued: 1,
      running: 1,
      retrying: 0,
      completed: 1,
      failed: 2,
      cancelled: 0,
    });
    expect(summary.cost).toBeCloseTo(0.03);
    expect(summary.failedIds).toEqual(['b', 'd']);
    expect(summary.finished).toBe(false);
  });

  it('leaves the cost undefined when no task has one', () => {
    expect(summarizeFanOut([{ id: 'a', title: 'a', status: 'queued' }]).cost).toBeUndefined();
  });

  it('estimates the time left only after three timed tasks completed', () => {
    const two = [
      done('a', 0, 1000),
      done('b', 0, 1000),
      { id: 'q', title: 'q', status: 'queued' as const },
    ];
    expect(summarizeFanOut(two).remaining).toBeUndefined();
    const three = [...two, done('c', 0, 1000)];
    expect(summarizeFanOut(three, { workers: 1 }).remaining).toBe(1000);
  });

  it('divides the work left by the workers and counts the time a running task already spent', () => {
    const tasks: FanOutTask[] = [
      done('a', 0, 2000),
      done('b', 0, 2000),
      done('c', 0, 2000),
      { id: 'r', title: 'r', status: 'running', startedAt: 1000 },
      { id: 'q1', title: 'q1', status: 'queued' },
      { id: 'q2', title: 'q2', status: 'queued' },
    ];
    expect(summarizeFanOut(tasks, { workers: 2, now: 2500 }).remaining).toBe((2 * 2000 + 500) / 2);
    expect(summarizeFanOut(tasks, { now: 2500 }).remaining).toBe(4500);
  });

  it('reports the time from the first start to the last end once nothing is left to run', () => {
    const summary = summarizeFanOut([
      done('a', 1000, 4000),
      { id: 'b', title: 'b', status: 'failed', startedAt: 2000, endedAt: 9000 },
      { id: 'c', title: 'c', status: 'cancelled' },
    ]);
    expect(summary.finished).toBe(true);
    expect(summary.remaining).toBeUndefined();
    expect(summary.elapsed).toBe(8000);
  });

  it('takes dates as well as numbers', () => {
    const at = (s: number) => new Date(Date.UTC(2026, 11, 5, 12, 0, s));
    const summary = summarizeFanOut([
      { id: 'a', title: 'a', status: 'completed', startedAt: at(0), endedAt: at(26) },
    ]);
    expect(summary.elapsed).toBe(26_000);
  });
});

describe('getTaskDuration', () => {
  it('measures a finished task and a running one against now', () => {
    expect(getTaskDuration(done('a', 100, 900))).toBe(800);
    const running: FanOutTask = { id: 'r', title: 'r', status: 'running', startedAt: 100 };
    expect(getTaskDuration(running)).toBeUndefined();
    expect(getTaskDuration(running, 600)).toBe(500);
  });
});

describe('formatting and labels', () => {
  it('shows tenths of a second under ten seconds and the kit duration above', () => {
    expect(formatRemaining(7900)).toBe('7.9s');
    expect(formatRemaining(40)).toBe('0.1s');
    expect(formatRemaining(14_200)).toBe('14s');
    expect(formatRemaining(125_000)).toBe('2m 5s');
  });

  it('steps the progress by ten percent', () => {
    expect(getProgressStep(0, 240)).toBe(0);
    expect(getProgressStep(23, 240)).toBe(0);
    expect(getProgressStep(24, 240)).toBe(1);
    expect(getProgressStep(240, 240)).toBe(10);
    expect(getProgressStep(0, 0)).toBe(0);
  });

  it('maps every status to a word and to the shared status vocabulary', () => {
    expect(getFanOutStatusLabel('completed', DEFAULT_FAN_OUT_GRID_LABELS)).toBe('Done');
    expect(getFanOutStatusLabel('retrying', DEFAULT_FAN_OUT_GRID_LABELS)).toBe('Retrying');
    expect(getFanOutUiStatus('running')).toBe('running');
    expect(getFanOutUiStatus('failed')).toBe('error');
    expect(getFanOutUiStatus('retrying')).toBe('warning');
    expect(DEFAULT_FAN_OUT_GRID_LABELS.announceProgress(120, 240, 2)).toBe(
      '120 of 240 done, 2 failed.'
    );
    expect(DEFAULT_FAN_OUT_GRID_LABELS.announceFinished(238, 2, '$3.09')).toBe(
      'Finished: 238 done, 2 failed, $3.09.'
    );
  });
});
