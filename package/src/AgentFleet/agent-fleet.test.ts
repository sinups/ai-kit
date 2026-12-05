import {
  DEFAULT_AGENT_FLEET_LABELS,
  getBranchPhrase,
  getBranchShift,
  getSettledShare,
  layoutFleetLinks,
  resolveOpenId,
  summarizeBranch,
  summarizeFleet,
  toTreeTasks,
  type AgentFleetAgent,
} from './agent-fleet';

const lead: AgentFleetAgent = {
  id: 'lead',
  kind: 'agent',
  title: 'Launch lead',
  model: 'Opus 5.5',
  description: 'Launch the pricing page',
  status: 'running',
  cost: 0.5,
  children: [
    {
      id: 'a',
      kind: 'agent',
      title: 'Researcher',
      model: 'Sonnet 5.5',
      description: 'Compare prices',
      status: 'completed',
      cost: 0.31,
    },
    { id: 'b', kind: 'agent', title: 'Writer', status: 'running', cost: 0.18 },
    {
      id: 'c',
      kind: 'agent',
      title: 'Coder',
      status: 'running',
      cost: 0.82,
      children: [{ id: 'd', kind: 'agent', title: 'Tester', status: 'failed', cost: 0.09 }],
    },
  ],
};

const waitsForPerson = (task: { id: string }) => task.id === 'b';

describe('summarizeBranch', () => {
  it('counts sub-agents at every depth and adds up the cost of the branch', () => {
    const summary = summarizeBranch(lead);
    expect(summary.total).toBe(4);
    expect(summary.running).toBe(2);
    expect(summary.failed).toBe(1);
    expect(summary.settled).toBe(2);
    expect(summary.cost).toBeCloseTo(1.9);
  });

  it('puts needs you before failed before running', () => {
    expect(summarizeBranch(lead, waitsForPerson).phrase).toBe('attention');
    expect(summarizeBranch(lead).phrase).toBe('failed');
    const noFailure = { ...lead, children: lead.children!.slice(0, 2) };
    expect(summarizeBranch(noFailure).phrase).toBe('running');
  });

  it('reads all done, partly done and no sub-agents', () => {
    const done = {
      ...lead,
      children: [{ ...lead.children![0] }, { ...lead.children![0], id: 'x' }],
    };
    expect(getBranchPhrase(summarizeBranch(done), DEFAULT_AGENT_FLEET_LABELS)).toBe('All 2 done');
    const partly = {
      ...done,
      children: [done.children[0], { ...done.children[1], status: 'cancelled' as const }],
    };
    expect(getBranchPhrase(summarizeBranch(partly), DEFAULT_AGENT_FLEET_LABELS)).toBe('1/2 done');
    const alone = { ...lead, children: undefined };
    expect(getBranchPhrase(summarizeBranch(alone), DEFAULT_AGENT_FLEET_LABELS)).toBe(
      'No sub-agents'
    );
    expect(getSettledShare(summarizeBranch(alone))).toBe(0);
  });

  it('reads running as a share of the branch', () => {
    const noFailure = { ...lead, children: lead.children!.slice(0, 2) };
    expect(getBranchPhrase(summarizeBranch(noFailure), DEFAULT_AGENT_FLEET_LABELS)).toBe(
      '1/2 running'
    );
    expect(getSettledShare(summarizeBranch(noFailure))).toBe(0.5);
  });

  it('leaves the cost undefined when nobody has one', () => {
    expect(
      summarizeBranch({ id: 'x', kind: 'agent', title: 'X', status: 'queued' }).cost
    ).toBeUndefined();
  });
});

describe('summarizeFleet', () => {
  it('counts lead agents, sub-agents, people waited for, running agents and the total cost', () => {
    const other: AgentFleetAgent = {
      id: 'o',
      kind: 'agent',
      title: 'Other',
      status: 'completed',
      cost: 0.1,
    };
    const fleet = summarizeFleet([lead, other], waitsForPerson);
    expect(fleet).toEqual({
      agents: 2,
      subAgents: 4,
      attention: 1,
      running: 2,
      cost: expect.any(Number),
    });
    expect(DEFAULT_AGENT_FLEET_LABELS.runningCount(fleet.running)).toBe('2 running');
    expect(fleet.cost).toBeCloseTo(2);
  });
});

describe('toTreeTasks', () => {
  it('shows the model under the name and the task as the activity line', () => {
    const [first, , third] = toTreeTasks(lead.children);
    expect(first.owner).toEqual({ name: 'Sonnet 5.5' });
    expect(first.lastActivity).toBe('Compare prices');
    expect(first).not.toHaveProperty('model');
    expect(third.children?.[0].id).toBe('d');
  });

  it('keeps an owner and an activity that are set', () => {
    const [task] = toTreeTasks([
      { ...lead.children![0], owner: { name: 'qa' }, lastActivity: 'Reading pricing.md' },
    ]);
    expect(task.owner).toEqual({ name: 'qa' });
    expect(task.lastActivity).toBe('Reading pricing.md');
  });
});

describe('resolveOpenId', () => {
  const agents = [lead, { ...lead, id: 'second' }];
  it('opens the first agent by default and folds all with null', () => {
    expect(resolveOpenId(agents, undefined)).toBe('lead');
    expect(resolveOpenId(agents, null)).toBeNull();
    expect(resolveOpenId(agents, 'second')).toBe('second');
    expect(resolveOpenId(agents, 'gone')).toBeNull();
    expect(resolveOpenId([], undefined)).toBeNull();
  });
});

describe('layout', () => {
  const card = { left: 0, top: 100, width: 288, height: 96 };
  it('centers the tree on its card within the column', () => {
    expect(getBranchShift(148, 0, 100, 500)).toBe(98);
    expect(getBranchShift(40, 0, 300, 500)).toBe(0);
    expect(getBranchShift(480, 0, 100, 500)).toBe(400);
    expect(getBranchShift(148, 0, 800, 500)).toBe(0);
  });

  it('draws one elbow per sub-agent from the edge of the card', () => {
    const links = layoutFleetLinks(
      card,
      [
        { left: 344, top: 60, width: 264, height: 96 },
        { left: 344, top: 200, width: 264, height: 96 },
      ],
      'end'
    );
    expect(links?.start).toEqual({ x: 288, y: 148 });
    expect(links?.path.match(/M/g)).toHaveLength(2);
    expect(links?.path).toContain('H344');
  });

  it('runs down from the card when the tree opens under it', () => {
    const links = layoutFleetLinks(card, [{ left: 32, top: 210, width: 264, height: 96 }], 'below');
    expect(links?.start).toEqual({ x: 20, y: 196 });
    expect(links?.path).toContain('H32');
  });

  it('draws nothing without sub-agents', () => {
    expect(layoutFleetLinks(card, [], 'end')).toBeNull();
  });
});
