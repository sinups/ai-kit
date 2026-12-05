import {
  DEFAULT_AGENT_LANES_LABELS,
  getAgentState,
  getLaneTicks,
  getTaskSpan,
  getTaskStatus,
  getTickStep,
  handoffPath,
  layoutLanes,
  mergeAgentLanesLabels,
  normalizeRange,
  type AgentLane,
  type AgentLaneTask,
} from './agent-lanes';

const MIN = 60_000;
const NOW = 1_000 * MIN;

const agents: AgentLane[] = [
  { id: 'r', name: 'Researcher', model: 'Opus 5.5' },
  { id: 'w', name: 'Writer' },
  { id: 'o', name: 'Ops' },
];

const tasks: AgentLaneTask[] = [
  {
    id: 'r1',
    agentId: 'r',
    title: 'Competitor pricing',
    status: 'done',
    start: NOW - 27 * MIN,
    end: NOW - 16 * MIN,
    handoffTo: 'w1',
  },
  { id: 'w1', agentId: 'w', title: 'Draft', status: 'running', start: NOW - 15 * MIN },
  {
    id: 'o1',
    agentId: 'o',
    title: 'Rotate keys',
    status: 'waiting',
    start: NOW - 12 * MIN,
    ask: 'Rotate?',
  },
  {
    id: 'old',
    agentId: 'o',
    title: 'Old',
    status: 'done',
    start: NOW - 90 * MIN,
    end: NOW - 40 * MIN,
  },
  { id: 'lost', agentId: 'nobody', title: 'Lost', status: 'running', start: NOW - MIN },
];

describe('agent-lanes', () => {
  it('picks a round step with at most six lines', () => {
    expect(getTickStep(30 * MIN)).toBe(5 * MIN);
    expect(getTickStep(2 * MIN)).toBe(30_000);
    expect(getTickStep(4 * 3_600_000)).toBe(3_600_000);
    expect(getLaneTicks(30 * MIN)).toEqual([25, 20, 15, 10, 5].map((m) => m * MIN));
  });

  it('falls back to 30 minutes and keeps the window at least 10 seconds long', () => {
    expect(normalizeRange(undefined)).toBe(30 * MIN);
    expect(normalizeRange(-1)).toBe(30 * MIN);
    expect(normalizeRange(Number.NaN)).toBe(30 * MIN);
    expect(normalizeRange(1_000)).toBe(10_000);
  });

  it('applies a local decision only while the task still waits', () => {
    const waiting = tasks[2];
    expect(getTaskStatus(waiting, { o1: 'approved' })).toBe('running');
    expect(getTaskStatus(waiting, { o1: 'rejected' })).toBe('cancelled');
    expect(getTaskStatus({ ...waiting, status: 'failed' }, { o1: 'approved' })).toBe('failed');
  });

  it('grows running and waiting tasks into now and never past it', () => {
    expect(getTaskSpan(tasks[1], 'running', NOW)).toEqual({ start: NOW - 15 * MIN, end: NOW });
    expect(getTaskSpan({ ...tasks[0], end: NOW + 5 * MIN }, 'done', NOW)?.end).toBe(NOW);
    expect(getTaskSpan({ ...tasks[0], end: undefined }, 'done', NOW)).toEqual({
      start: NOW - 27 * MIN,
      end: NOW - 27 * MIN,
    });
    expect(getTaskSpan({ ...tasks[0], start: Number.NaN }, 'done', NOW)).toBeNull();
    expect(getTaskSpan({ ...tasks[1], start: new Date(NOW - MIN) }, 'running', NOW)?.start).toBe(
      NOW - MIN
    );
  });

  it('derives the state of an agent from its tasks', () => {
    expect(getAgentState(['done', 'waiting', 'running'])).toBe('waiting');
    expect(getAgentState(['done', 'running'])).toBe('running');
    expect(getAgentState(['failed'])).toBe('idle');
    expect(getAgentState([])).toBe('idle');
  });

  it('lays out blocks in the window, counts and joins hand-offs', () => {
    const layout = layoutLanes(agents, tasks, { now: NOW, range: 30 * MIN });
    expect(layout.rows.map((row) => row.state)).toEqual(['idle', 'running', 'waiting']);
    expect(layout.running).toBe(1);
    expect(layout.waiting).toBe(1);
    const [r1] = layout.rows[0].blocks;
    expect(r1.offset).toBeCloseTo(0.1);
    expect(r1.extent).toBeCloseTo(11 / 30);
    expect(r1.duration).toBe(11 * MIN);
    expect(layout.rows[2].blocks.map((block) => block.task.id)).toEqual(['o1']);
    expect(layout.handoffs).toHaveLength(1);
    expect(layout.handoffs[0]).toMatchObject({
      id: 'r1>w1',
      from: { lane: 0 },
      to: { lane: 1 },
      live: true,
    });
    expect(layout.handoffs[0].from.x).toBeCloseTo(14 / 30);
    expect(layout.handoffs[0].to.x).toBeCloseTo(15 / 30);
  });

  it('clips a task that started before the window', () => {
    const layout = layoutLanes(
      agents,
      [{ id: 'long', agentId: 'r', title: 'Long', status: 'running', start: NOW - 50 * MIN }],
      { now: NOW, range: 30 * MIN }
    );
    const [block] = layout.rows[0].blocks;
    expect(block.offset).toBe(0);
    expect(block.extent).toBe(1);
    expect(block.clipped).toBe(true);
    expect(block.duration).toBe(50 * MIN);
  });

  it('counts an approved task as running and drops duplicate ids', () => {
    const layout = layoutLanes(agents, [...tasks, tasks[1]], {
      now: NOW,
      range: 30 * MIN,
      decisions: { o1: 'approved' },
    });
    expect(layout.running).toBe(2);
    expect(layout.waiting).toBe(0);
    expect(layout.rows[2].state).toBe('running');
    expect(layout.rows[1].blocks).toHaveLength(1);
  });

  it('ends a rejected task without end at the moment of the answer', () => {
    const waitingTask = tasks.find((task) => task.id === 'o1')!;
    const start = Number(waitingTask.start);
    const decided = layoutLanes(agents, tasks, {
      now: NOW,
      range: 30 * MIN,
      decisions: { o1: 'rejected' },
      decidedAt: { o1: NOW - MIN },
    });
    const block = decided.rows[2].blocks.find((item) => item.task.id === 'o1')!;
    expect(block.status).toBe('cancelled');
    expect(block.duration).toBe(NOW - MIN - start);
    const undated = layoutLanes(agents, tasks, {
      now: NOW,
      range: 30 * MIN,
      decisions: { o1: 'rejected' },
    });
    expect(undated.rows[2].blocks.find((item) => item.task.id === 'o1')!.duration).toBe(
      NOW - start
    );
  });

  it('draws a hand-off from the end of one block to the start of the next', () => {
    expect(
      handoffPath(
        { id: 'a>b', from: { lane: 0, x: 0.5 }, to: { lane: 1, x: 0.6 }, live: false },
        100
      )
    ).toBe('M 500 50 C 548 50, 552 150, 600 150');
  });

  it('merges label overrides, status word by word', () => {
    const labels = mergeAgentLanesLabels({ title: 'Team', status: { done: 'Fertig' } });
    expect(labels.title).toBe('Team');
    expect(labels.status.done).toBe('Fertig');
    expect(labels.status.failed).toBe('Failed');
    expect(DEFAULT_AGENT_LANES_LABELS.announce(1)).toBe('1 task needs you');
    expect(DEFAULT_AGENT_LANES_LABELS.announce(2)).toBe('2 tasks need you');
    expect(DEFAULT_AGENT_LANES_LABELS.lane('Ops', undefined, 'Idle')).toBe('Tasks of Ops, Idle');
  });
});
