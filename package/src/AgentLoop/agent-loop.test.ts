import {
  countRuns,
  countWentBack,
  DEFAULT_AGENT_LOOP_LABELS,
  getRunLabel,
  getRunStatus,
  placeLoops,
  sumTokens,
  type AgentLoopStep,
} from './agent-loop';

const STEPS: AgentLoopStep[] = [
  { id: 'plan', label: 'Plan', status: 'done', tokens: 15000 },
  { id: 'build', label: 'Build', status: 'running', tokens: 104000 },
  { id: 'qa', label: 'QA', tokens: 53000 },
  { id: 'review', label: 'Review' },
  { id: 'security', label: 'Security' },
];

describe('placeLoops', () => {
  it('nests the shortest way back innermost and keeps only backward loops to known steps once', () => {
    const lanes = placeLoops(STEPS, [
      { from: 'security', to: 'build', count: 0 },
      { from: 'qa', to: 'build', count: 2 },
      { from: 'review', to: 'build', count: 1 },
      { from: 'qa', to: 'build', count: 5 },
      { from: 'plan', to: 'qa', count: 1 },
      { from: 'ship', to: 'plan', count: 1 },
    ]);
    expect(lanes.map(({ id, lane }) => [id, lane])).toEqual([
      ['qa->build', 0],
      ['review->build', 1],
      ['security->build', 2],
    ]);
    expect(lanes[0].loop.count).toBe(2);
  });

  it('keeps a loop that goes back to the same step', () => {
    expect(placeLoops(STEPS, [{ id: 'retry', from: 'qa', to: 'qa', count: 1 }])).toEqual([
      expect.objectContaining({ id: 'retry', fromIndex: 2, toIndex: 2, lane: 0 }),
    ]);
  });
});

describe('counts', () => {
  const lanes = placeLoops(STEPS, [
    { from: 'qa', to: 'build', count: 2 },
    { from: 'review', to: 'build', count: 1 },
  ]);

  it('sums every time the run went back', () => {
    expect(countWentBack(lanes)).toBe(3);
  });

  it('counts how often each step ran', () => {
    expect([0, 1, 2, 3, 4].map((index) => countRuns(lanes, index))).toEqual([1, 4, 4, 2, 1]);
  });

  it('sums the tokens it knows and leaves out an unknown total', () => {
    expect(sumTokens(STEPS)).toBe(172000);
    expect(sumTokens([{ id: 'a', label: 'A' }])).toBeUndefined();
  });
});

describe('run status', () => {
  const label = (steps: AgentLoopStep[]) =>
    getRunLabel(getRunStatus(steps), DEFAULT_AGENT_LOOP_LABELS);

  it('names the running or failed step and otherwise waits or is done', () => {
    expect(label(STEPS)).toBe('Running · Build');
    expect(label([{ id: 'a', label: 'QA', status: 'failed' }, ...STEPS])).toBe('Running · Build');
    expect(
      label([
        { id: 'a', label: 'QA', status: 'failed' },
        { id: 'b', label: 'Review' },
      ])
    ).toBe('Failed · QA');
    expect(label(STEPS.map((step) => ({ ...step, status: 'done' })))).toBe('Done');
    expect(label([{ id: 'a', label: 'Plan' }])).toBe('Waiting');
    expect(label([])).toBe('Waiting');
  });
});
