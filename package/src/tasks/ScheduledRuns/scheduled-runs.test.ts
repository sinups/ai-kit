import {
  checkScheduledDrop,
  collectAgents,
  mergeScheduledRunsLabels,
  moveSlot,
  normalizeDays,
  normalizeUsage,
  planWeek,
  type ScheduledTask,
} from './scheduled-runs';

const WEEK = { days: 3, sessions: 3, now: { day: 0, session: 1 } };

const where = (plan: ReturnType<typeof planWeek>, id: string) =>
  plan.parts
    .filter((part) => part.task.id === id)
    .map((part) => [part.day, part.session, part.usage]);

describe('planWeek', () => {
  const booked: ScheduledTask[] = [
    { id: 'react', title: 'Upgrade to React 19', usage: 30, at: { day: 0, session: 0 } },
    { id: 'q4', title: 'Q4 metrics report', usage: 40, at: { day: 0, session: 1 } },
    { id: 'triage', title: 'Triage', usage: 25, at: { day: 1, session: 0 } },
  ];

  it('keeps booked tasks where they are, past sessions included', () => {
    const plan = planWeek(booked, { ...WEEK, mode: 'manual' });
    expect(where(plan, 'react')).toEqual([[0, 0, 30]]);
    expect(where(plan, 'q4')).toEqual([[0, 1, 40]]);
    expect(plan.used[1]).toBe(40);
    expect(plan.counts[1]).toBe(1);
  });

  it('leaves the stack alone in manual', () => {
    const plan = planWeek([...booked, { id: 'api', title: 'API', usage: 45 }], {
      ...WEEK,
      mode: 'manual',
    });
    expect(plan.unscheduled).toEqual([
      { task: expect.objectContaining({ id: 'api' }), reason: 'stack' },
    ]);
  });

  it('sorts a task that fits one session into the first session with room for all of it', () => {
    const plan = planWeek([...booked, { id: 'api', title: 'API', usage: 65 }], WEEK);
    expect(where(plan, 'api')).toEqual([[0, 2, 65]]);
  });

  it('splits a task over the limit from now on without leaving a piece under minPiece', () => {
    const plan = planWeek([...booked, { id: 'oauth', title: 'OAuth', usage: 140 }], WEEK);
    expect(where(plan, 'oauth')).toEqual([
      [0, 1, 60],
      [0, 2, 80],
    ]);
    expect(
      plan.parts.filter((part) => part.task.id === 'oauth').map((part) => [part.part, part.parts])
    ).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });

  it('never takes a past session for sorted-in tasks', () => {
    const plan = planWeek([{ id: 'a', title: 'A', usage: 10 }], WEEK);
    expect(where(plan, 'a')).toEqual([[0, 1, 10]]);
  });

  it('respects the number of cards a session holds', () => {
    const tasks = [1, 2, 3].map((n) => ({ id: `t${n}`, title: `T${n}`, usage: 10 }));
    const plan = planWeek(tasks, { ...WEEK, capacity: 2 });
    expect(where(plan, 't3')).toEqual([[0, 2, 10]]);
  });

  it('marks tasks that do not fit and tasks without a usage', () => {
    const plan = planWeek(
      [
        { id: 'huge', title: 'Huge', usage: 5000 },
        { id: 'nan', title: 'NaN', usage: Number.NaN },
      ],
      WEEK
    );
    expect(plan.unscheduled.map((item) => [item.task.id, item.reason])).toEqual([
      ['huge', 'no-room'],
      ['nan', 'invalid'],
    ]);
  });

  it('places hand placements first and runs the rest on into the next sessions', () => {
    const plan = planWeek([...booked, { id: 'big', title: 'Big', usage: 120 }], {
      ...WEEK,
      mode: 'manual',
      placements: { big: { day: 1, session: 0 } },
    });
    expect(where(plan, 'big')).toEqual([
      [1, 0, 75],
      [1, 1, 45],
    ]);
    expect(plan.parts.find((part) => part.task.id === 'big')?.source).toBe('placed');
  });

  it('ignores booked sessions outside the week', () => {
    const plan = planWeek([{ id: 'x', title: 'X', usage: 10, at: { day: 9, session: 0 } }], {
      ...WEEK,
      mode: 'manual',
    });
    expect(plan.unscheduled[0].reason).toBe('stack');
  });

  it('counts a usage of zero or less as 1', () => {
    expect(normalizeUsage(0)).toBe(1);
    expect(normalizeUsage(-3)).toBe(1);
    expect(normalizeUsage(Number.NaN)).toBeUndefined();
  });
});

describe('checkScheduledDrop', () => {
  const tasks: ScheduledTask[] = [
    { id: 'a', title: 'A', usage: 90, at: { day: 0, session: 2 } },
    { id: 'b', title: 'B', usage: 10, at: { day: 0, session: 2 } },
    { id: 'c', title: 'C', usage: 30 },
  ];

  it('refuses past sessions, full sessions and sessions without enough room', () => {
    expect(checkScheduledDrop(tasks, 'c', { day: 0, session: 0 }, WEEK)).toBe('past');
    expect(checkScheduledDrop(tasks, 'c', { day: 0, session: 2 }, WEEK)).toBe('full');
    expect(checkScheduledDrop(tasks, 'c', { day: 1, session: 0 }, WEEK)).toBe('ok');
  });

  it('frees the place of the task that moves', () => {
    expect(checkScheduledDrop(tasks, 'b', { day: 0, session: 2 }, WEEK)).toBe('ok');
  });
});

describe('helpers', () => {
  it('moves the aim by day and session and stays in the week', () => {
    expect(moveSlot({ day: 0, session: 0 }, 'ArrowLeft', 3, 3)).toEqual({ day: 0, session: 0 });
    expect(moveSlot({ day: 0, session: 0 }, 'ArrowRight', 3, 3)).toEqual({ day: 1, session: 0 });
    expect(moveSlot({ day: 1, session: 2 }, 'ArrowDown', 3, 3)).toEqual({ day: 1, session: 2 });
    expect(moveSlot({ day: 1, session: 2 }, 'ArrowUp', 3, 3)).toEqual({ day: 1, session: 1 });
  });

  it('normalizes days and collects agents from tasks', () => {
    expect(normalizeDays(['Tue', { name: 'Wed', date: 28 }])).toEqual([
      { name: 'Tue' },
      { name: 'Wed', date: 28 },
    ]);
    expect(normalizeDays(undefined)).toHaveLength(3);
    expect(
      collectAgents([
        { id: '1', title: 'x', usage: 1, agent: 'Codex' },
        { id: '2', title: 'y', usage: 1, agent: 'Codex' },
        { id: '3', title: 'z', usage: 1, agent: 'Gemini CLI' },
      ]).map((agent) => agent.name)
    ).toEqual(['Codex', 'Gemini CLI']);
  });

  it('merges labels over the defaults', () => {
    const labels = mergeScheduledRunsLabels({ stack: 'Backlog' });
    expect(labels.stack).toBe('Backlog');
    expect(labels.total(1)).toBe('1 task');
    expect(labels.total(11)).toBe('11 tasks');
  });
});
