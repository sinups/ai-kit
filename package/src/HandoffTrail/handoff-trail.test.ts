import {
  countDropped,
  DEFAULT_HANDOFF_TRAIL_LABELS,
  getAgentStatusLabel,
  getHandoffWord,
  groupHandoffs,
  splitHandoffItems,
  type Handoff,
  type HandoffAgent,
} from './handoff-trail';

const AGENTS: HandoffAgent[] = [
  { id: 'a', name: 'Researcher' },
  { id: 'b', name: 'Writer' },
  { id: 'c', name: 'Reviewer' },
];

const handoff = (id: string, from: string, to: string, extra: Partial<Handoff> = {}): Handoff => ({
  id,
  from,
  to,
  title: id,
  items: [],
  ...extra,
});

describe('handoff-trail', () => {
  it('builds one column between every two neighbouring agents', () => {
    const columns = groupHandoffs(AGENTS, [
      handoff('1', 'a', 'b'),
      handoff('2', 'b', 'c'),
      handoff('3', 'a', 'b'),
      handoff('4', 'c', 'a'),
      handoff('5', 'x', 'b'),
    ]);
    expect(columns.map((column) => [column.from.id, column.to.id])).toEqual([
      ['a', 'b'],
      ['b', 'c'],
    ]);
    expect(columns[0].handoffs.map((entry) => entry.id)).toEqual(['1', '3']);
    expect(columns[1].handoffs.map((entry) => entry.id)).toEqual(['2']);
  });

  it('has no columns for a single agent', () => {
    expect(groupHandoffs([AGENTS[0]], [handoff('1', 'a', 'b')])).toEqual([]);
  });

  it('splits kept and lost items and counts the dropped ones', () => {
    const entry = handoff('1', 'a', 'b', {
      items: [
        { id: 'x', label: 'x' },
        { id: 'y', label: 'y', lost: true },
        { id: 'z', label: 'z', lost: true },
      ],
    });
    expect(splitHandoffItems(entry).kept).toHaveLength(1);
    expect(splitHandoffItems(entry).lost).toHaveLength(2);
    expect(countDropped([entry, handoff('2', 'a', 'b')])).toBe(2);
  });

  it('words a handoff by its note or its status', () => {
    const labels = DEFAULT_HANDOFF_TRAIL_LABELS;
    expect(getHandoffWord(handoff('1', 'a', 'b'), 'Writer', labels)).toBe('Received');
    expect(getHandoffWord(handoff('1', 'a', 'b', { status: 'running' }), 'Writer', labels)).toBe(
      'With Writer'
    );
    expect(getHandoffWord(handoff('1', 'a', 'b', { status: 'warning' }), 'Writer', labels)).toBe(
      'Needs a look'
    );
    expect(getHandoffWord(handoff('1', 'a', 'b', { status: 'failed' }), 'Writer', labels)).toBe(
      'Failed'
    );
    expect(
      getHandoffWord(
        handoff('1', 'a', 'b', { status: 'warning', note: '2 claims unchecked' }),
        'Writer',
        labels
      )
    ).toBe('2 claims unchecked');
  });

  it('words the status of an agent and the summary', () => {
    const labels = DEFAULT_HANDOFF_TRAIL_LABELS;
    expect(getAgentStatusLabel('working', labels)).toBe('Working');
    expect(getAgentStatusLabel('blocked', labels)).toBe('Blocked');
    expect(getAgentStatusLabel('idle', labels)).toBe('Idle');
    expect(labels.summary(1, 1, 0)).toBe('1 agent, 1 handoff');
    expect(labels.summary(3, 4, 2)).toBe('3 agents, 4 handoffs, 2 items dropped');
  });
});
