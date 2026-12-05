import {
  DEFAULT_JOB_QUEUE_LABELS,
  assignWorkers,
  countFinished,
  formatJobTime,
  getActiveRateLimit,
  getDepthAt,
  getDepthSeries,
  getJobProgress,
  getThroughput,
  getWaitP95,
  niceMax,
  percentile,
  sortQueued,
  summarizeDepth,
  type QueueJob,
} from './job-queue';

const NOW = 1_000_000;

const job = (id: string, extra: Partial<QueueJob>): QueueJob => ({
  id,
  name: id,
  status: 'queued',
  enqueuedAt: NOW - 10_000,
  ...extra,
});

describe('job-queue', () => {
  it('puts high priority first, then the oldest', () => {
    const order = sortQueued([
      job('a', { enqueuedAt: NOW - 5000 }),
      job('b', { enqueuedAt: NOW - 9000 }),
      job('c', { enqueuedAt: NOW - 1000, priority: 'high' }),
      job('d', { enqueuedAt: NOW - 9500, priority: 'low' }),
      job('e', { status: 'running' }),
    ]).map((item) => item.id);
    expect(order).toEqual(['c', 'b', 'a', 'd']);
  });

  it('seats running jobs on their worker and the rest on free ones', () => {
    const slots = assignWorkers(
      [
        job('a', { status: 'running', workerId: 'w2' }),
        job('b', { status: 'running' }),
        job('c', { status: 'running', workerId: 'missing' }),
      ],
      [{ id: 'w1' }, { id: 'w2' }]
    );
    expect(slots.get('w2')?.id).toBe('a');
    expect(slots.get('w1')?.id).toBe('b');
    expect([...slots.values()].map((item) => item?.id)).not.toContain('c');
  });

  it('counts finished jobs and prefers the totals', () => {
    const jobs = [
      job('a', { status: 'done' }),
      job('b', { status: 'failed' }),
      job('c', { status: 'done' }),
    ];
    expect(countFinished(jobs, undefined)).toEqual({ done: 2, failed: 1 });
    expect(countFinished(jobs, { done: 137 })).toEqual({ done: 137, failed: 1 });
  });

  it('measures throughput per minute over the window', () => {
    const jobs = Array.from({ length: 10 }, (_, index) =>
      job(`j${index}`, { status: 'done', endedAt: NOW - index * 1000 })
    );
    jobs.push(job('old', { status: 'done', endedAt: NOW - 200_000 }));
    expect(getThroughput(jobs, NOW, 60_000)).toBe(10);
    expect(getThroughput(jobs, NOW, 120_000)).toBe(5);
  });

  it('takes the 95th percentile of waits, including the jobs still waiting', () => {
    expect(percentile([], 95)).toBeUndefined();
    expect(percentile([1, 2, 3, 4], 50)).toBe(2);
    const waits = getWaitP95(
      [
        job('a', { status: 'running', enqueuedAt: NOW - 3000, startedAt: NOW - 2000 }),
        job('b', { status: 'queued', enqueuedAt: NOW - 13_000 }),
        job('c', { status: 'done', enqueuedAt: NOW - 500_000, startedAt: NOW - 400_000 }),
      ],
      NOW,
      120_000
    );
    expect(waits).toBe(13_000);
  });

  it('counts the depth at a moment from enqueue and start times', () => {
    const jobs = [
      job('a', { enqueuedAt: NOW - 10_000, startedAt: NOW - 5000, status: 'running' }),
      job('b', { enqueuedAt: NOW - 8000 }),
      job('c', { enqueuedAt: NOW - 2000, status: 'failed', endedAt: NOW - 1000 }),
    ];
    expect(getDepthAt(jobs, NOW - 9000)).toBe(1);
    expect(getDepthAt(jobs, NOW - 6000)).toBe(2);
    expect(getDepthAt(jobs, NOW - 1500)).toBe(2);
    expect(getDepthAt(jobs, NOW)).toBe(1);
    const series = getDepthSeries(jobs, NOW, 10_000, 11);
    expect(series[0]).toEqual({ at: NOW - 10_000, depth: 1 });
    expect(series[series.length - 1]).toEqual({ at: NOW, depth: 1 });
    expect(summarizeDepth(series).peak).toBe(2);
    const later = getDepthSeries(jobs, NOW + 400, 10_000, 11).map((point) => Number(point.at));
    const inner = series.slice(1, -1).map((point) => Number(point.at));
    expect(inner.every((at) => at % 1000 === 0)).toBe(true);
    expect(later.filter((at) => inner.includes(at))).toHaveLength(inner.length);
  });

  it('finds the rate limit in force', () => {
    const limits = [{ from: NOW - 5000, until: NOW + 9000, label: 'Token limit' }];
    expect(getActiveRateLimit(limits, NOW)?.label).toBe('Token limit');
    expect(getActiveRateLimit(limits, NOW + 9000)).toBeUndefined();
  });

  it('takes progress from the job or estimates it', () => {
    expect(getJobProgress(job('a', { progress: 140 }), NOW)).toBe(100);
    expect(getJobProgress(job('b', { startedAt: NOW - 1000, estimate: 4000 }), NOW)).toBe(25);
    expect(getJobProgress(job('c', { startedAt: NOW - 9000, estimate: 4000 }), NOW)).toBe(95);
    expect(getJobProgress(job('d', {}), NOW)).toBeUndefined();
  });

  it('rounds the chart scale up', () => {
    expect(niceMax(0)).toBe(4);
    expect(niceMax(17)).toBe(20);
    expect(niceMax(23)).toBe(30);
    expect(niceMax(430)).toBe(500);
  });

  it('names a job for screen readers', () => {
    expect(
      DEFAULT_JOB_QUEUE_LABELS.jobLabel(
        job('a', { name: 'Embed docs', priority: 'high', attempt: 2 }),
        'Tool call',
        2,
        '3s'
      )
    ).toBe('Embed docs, Tool call, 2nd in line, 3s, high priority, attempt 2');
    expect(DEFAULT_JOB_QUEUE_LABELS.limitedFor(8200)).toBe('9s');
  });

  it('shows job times in seconds with one decimal under ten seconds', () => {
    expect(formatJobTime(0)).toBe('0.0s');
    expect(formatJobTime(480)).toBe('0.4s');
    expect(formatJobTime(5260)).toBe('5.2s');
    expect(formatJobTime(24_900)).toBe('24s');
    expect(formatJobTime(69_000)).toBe('1m 9s');
  });
});
