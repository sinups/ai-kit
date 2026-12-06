import {
  DEFAULT_DELEGATE_BOARD_LABELS,
  formatDelegateMinutes,
  formatDelegateTime,
  getBusyUntil,
  getFreeFirstAgent,
  getHandoff,
  getQueueWork,
  getQueuesCost,
  groupDelegateTasks,
  moveDelegateTask,
  type DelegateAgent,
  type DelegateTask,
} from './delegate-board';

const MIN = 60_000;
const NOW = new Date(2026, 11, 5, 23, 30).getTime();

const AGENTS: DelegateAgent[] = [
  { id: 'research', name: 'Researcher', rate: 0.08, remaining: 12 * MIN },
  { id: 'coder', name: 'Coder', rate: 0.06 },
  { id: 'ops', name: 'Ops', rate: 0.01 },
  { id: 'away', name: 'Away', available: false },
];

const TASKS: DelegateTask[] = [
  { id: 'scan', title: 'Competitor scan', estimate: 30 * MIN, agentId: 'research' },
  { id: 'auth', title: 'Refactor auth', estimate: 10 * MIN, agentId: 'coder' },
  { id: 'flaky', title: 'Fix flaky test', estimate: 20 * MIN },
  { id: 'stripe', title: 'Upgrade Stripe', estimate: 15 * MIN, agentId: 'coder' },
  { id: 'lost', title: 'Lost task', estimate: 5 * MIN, agentId: 'nobody' },
];

describe('groupDelegateTasks', () => {
  it('keeps the array order in each queue and sends unknown agents to Unassigned', () => {
    const { queues, unassigned } = groupDelegateTasks(AGENTS, TASKS);
    expect(queues.get('coder')?.map((task) => task.id)).toEqual(['auth', 'stripe']);
    expect(queues.get('ops')).toEqual([]);
    expect(unassigned.map((task) => task.id)).toEqual(['flaky', 'lost']);
  });
});

describe('busy time', () => {
  const { queues } = groupDelegateTasks(AGENTS, TASKS);

  it('counts what remains of the running task, then every queued one', () => {
    expect(getQueueWork(AGENTS[0], queues.get('research')!)).toBe(12 * MIN);
    expect(getQueueWork(AGENTS[1], queues.get('coder')!)).toBe(25 * MIN);
    expect(getBusyUntil(AGENTS[2], [], NOW)).toBe(NOW);
  });

  it('previews the new time and the price of a hand-off', () => {
    const flaky = TASKS[2];
    expect(getHandoff(AGENTS[1], queues.get('coder')!, flaky, NOW)).toEqual({
      until: NOW + 45 * MIN,
      added: 20 * MIN,
      cost: 0.06 * 20,
    });
    expect(getHandoff(AGENTS[3], [], flaky, NOW).cost).toBeUndefined();
  });

  it('does not count the task twice when it already sits in that queue', () => {
    const stripe = TASKS[3];
    expect(getHandoff(AGENTS[1], queues.get('coder')!, stripe, NOW).until).toBe(NOW + 25 * MIN);
  });

  it('sums the cost of every priced queue', () => {
    expect(getQueuesCost(AGENTS, queues)).toBeCloseTo(0.08 * 12 + 0.06 * 25);
    expect(getQueuesCost([{ id: 'a', name: 'A' }], queues)).toBeUndefined();
  });

  it('picks the available agent that is free first, the earlier one on a tie', () => {
    expect(getFreeFirstAgent(AGENTS, queues, NOW)?.id).toBe('ops');
    expect(getFreeFirstAgent(AGENTS.slice(0, 2), queues, NOW)?.id).toBe('research');
    expect(getFreeFirstAgent([AGENTS[3]], queues, NOW)).toBeUndefined();
  });
});

describe('moveDelegateTask', () => {
  it('puts the task at the end of its new queue or back to Unassigned', () => {
    const moved = moveDelegateTask(TASKS, 'flaky', 'coder');
    expect(
      groupDelegateTasks(AGENTS, moved)
        .queues.get('coder')
        ?.map((task) => task.id)
    ).toEqual(['auth', 'stripe', 'flaky']);
    expect(
      moveDelegateTask(moved, 'flaky', null).find((task) => task.id === 'flaky')?.agentId
    ).toBe(null);
    expect(moveDelegateTask(TASKS, 'missing', 'ops')).toBe(TASKS);
  });
});

describe('formatting', () => {
  it('writes minutes and hours', () => {
    expect(formatDelegateMinutes(20 * MIN)).toBe('20m');
    expect(formatDelegateMinutes(65 * MIN)).toBe('1h 5m');
    expect(formatDelegateMinutes(120 * MIN)).toBe('2h');
    expect(formatDelegateMinutes(10_000)).toBe('<1m');
    expect(DEFAULT_DELEGATE_BOARD_LABELS.estimate(20 * MIN)).toBe('~20m');
    expect(DEFAULT_DELEGATE_BOARD_LABELS.estimate(10_000)).toBe('<1m');
    expect(DEFAULT_DELEGATE_BOARD_LABELS.preview(80 * MIN, '00:50')).toBe('+1h 20m until 00:50');
  });

  it('adds the weekday only for another day', () => {
    expect(formatDelegateTime(NOW + 12 * MIN, NOW)).toBe('23:42');
    expect(formatDelegateTime(NOW + 48 * MIN, NOW)).toBe('Sun 00:18');
  });

  it('formats cost as dollars', () => {
    expect(DEFAULT_DELEGATE_BOARD_LABELS.cost(1.2)).toBe('$1.20');
    expect(DEFAULT_DELEGATE_BOARD_LABELS.cost(1234.5)).toBe('$1,234.50');
    expect(DEFAULT_DELEGATE_BOARD_LABELS.cost(3)).toBe('$3');
    expect(DEFAULT_DELEGATE_BOARD_LABELS.rate('$0.08')).toBe('$0.08/min');
  });
});
