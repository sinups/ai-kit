import {
  getAgentStats,
  getCellState,
  getConflictEdits,
  getKept,
  getLineRange,
  getLinkSpan,
  getMergeableAgentIds,
  resolveActiveFile,
  splitPath,
  summarizeConflicts,
  type ConflictAgent,
  type ConflictFile,
} from './conflict-matrix';

const AGENTS: ConflictAgent[] = [
  { id: 'a', name: 'Checkout', status: 'done' },
  { id: 'b', name: 'Stripe v2', status: 'running' },
  { id: 'c', name: 'Retries', status: 'done' },
];
const IDS = new Set(AGENTS.map((agent) => agent.id));

const PAYMENT: ConflictFile = {
  path: 'src/checkout/payment.ts',
  edits: [
    { agentId: 'a', startLine: 40, endLine: 64, conflict: true },
    { agentId: 'b', startLine: 52, endLine: 80, conflict: true },
    { agentId: 'c', startLine: 44, endLine: 70, conflict: true },
  ],
};
const RECEIPT: ConflictFile = {
  path: 'src/checkout/receipt.tsx',
  edits: [{ agentId: 'a' }, { agentId: 'c' }],
};
const SPEC: ConflictFile = {
  path: 'tests/checkout.spec.ts',
  edits: [
    { agentId: 'a', startLine: 20, conflict: true },
    { agentId: 'c', startLine: 24, endLine: 52, conflict: true },
  ],
};
const FILES = [PAYMENT, RECEIPT, SPEC];

describe('conflict matrix logic', () => {
  it('needs two flagged edits of known agents for a conflict', () => {
    expect(getConflictEdits(PAYMENT, IDS)).toHaveLength(3);
    expect(getConflictEdits(RECEIPT, IDS)).toHaveLength(0);
    const lonely: ConflictFile = {
      path: 'x.ts',
      edits: [
        { agentId: 'a', conflict: true },
        { agentId: 'ghost', conflict: true },
      ],
    };
    expect(getConflictEdits(lonely, IDS)).toHaveLength(0);
  });

  it('reads cell states before and after a resolution', () => {
    expect(getCellState(PAYMENT, 'a', IDS, {})).toBe('conflict');
    expect(getCellState(RECEIPT, 'a', IDS, {})).toBe('changed');
    expect(getCellState(RECEIPT, 'b', IDS, {})).toBe('none');
    const resolutions = { [PAYMENT.path]: 'b' };
    expect(getCellState(PAYMENT, 'b', IDS, resolutions)).toBe('kept');
    expect(getCellState(PAYMENT, 'a', IDS, resolutions)).toBe('dropped');
  });

  it('ignores a resolution that names an agent outside the conflict', () => {
    expect(getKept(SPEC, IDS, { [SPEC.path]: 'b' })).toBeUndefined();
    expect(getCellState(SPEC, 'a', IDS, { [SPEC.path]: 'b' })).toBe('conflict');
  });

  it('summarizes open conflicts, running agents and readiness', () => {
    expect(summarizeConflicts(AGENTS, FILES, {})).toEqual({
      open: 2,
      running: 1,
      branches: 2,
      ready: false,
    });
    const done = AGENTS.map((agent) => ({ ...agent, status: 'done' as const }));
    expect(summarizeConflicts(done, FILES, { [PAYMENT.path]: 'b', [SPEC.path]: 'c' })).toEqual({
      open: 0,
      running: 0,
      branches: 3,
      ready: true,
    });
    const failed = AGENTS.map((agent) => ({ ...agent, status: 'failed' as const }));
    expect(summarizeConflicts(failed, [RECEIPT], {}).ready).toBe(false);
  });

  it('leaves a failed agent out of conflicts', () => {
    const agents = AGENTS.map((agent) =>
      agent.id === 'c'
        ? { ...agent, status: 'failed' as const }
        : { ...agent, status: 'done' as const }
    );
    const ids = getMergeableAgentIds(agents);
    expect([...ids]).toEqual(['a', 'b']);
    expect(getConflictEdits(SPEC, ids)).toHaveLength(0);
    expect(getCellState(SPEC, 'c', ids, {})).toBe('changed');
    expect(getKept(PAYMENT, ids, { [PAYMENT.path]: 'c' })).toBeUndefined();
    expect(summarizeConflicts(agents, FILES, { [PAYMENT.path]: 'a' })).toEqual({
      open: 0,
      running: 0,
      branches: 2,
      ready: true,
    });
  });

  it('treats an agent without a status as running', () => {
    expect(summarizeConflicts([{ id: 'a', name: 'A' }], [], {}).running).toBe(1);
  });

  it('counts files, conflicts and kept edits per agent', () => {
    expect(getAgentStats('a', FILES, IDS, {})).toEqual({ files: 3, conflicts: 2, kept: 0 });
    expect(getAgentStats('c', FILES, IDS, { [SPEC.path]: 'c' })).toEqual({
      files: 3,
      conflicts: 1,
      kept: 1,
    });
  });

  it('spans the line ranges of the conflicting edits', () => {
    expect(getLineRange(PAYMENT.edits)).toEqual({ start: 40, end: 80 });
    expect(getLineRange([{ agentId: 'a', startLine: 7 }])).toEqual({ start: 7, end: 7 });
    expect(getLineRange([{ agentId: 'a' }])).toBeUndefined();
  });

  it('picks the active conflict', () => {
    expect(resolveActiveFile(FILES, IDS, {}, undefined)?.path).toBe(PAYMENT.path);
    expect(resolveActiveFile(FILES, IDS, { [PAYMENT.path]: 'a' }, undefined)?.path).toBe(SPEC.path);
    expect(resolveActiveFile(FILES, IDS, {}, SPEC.path)?.path).toBe(SPEC.path);
    expect(resolveActiveFile(FILES, IDS, {}, RECEIPT.path)?.path).toBe(PAYMENT.path);
    expect(resolveActiveFile(FILES, IDS, {}, null)).toBeUndefined();
    expect(resolveActiveFile([RECEIPT], IDS, {}, undefined)).toBeUndefined();
  });

  it('links the first and the last conflicting column', () => {
    expect(getLinkSpan(SPEC, AGENTS, IDS)).toEqual({ first: 0, last: 2 });
    expect(getLinkSpan(RECEIPT, AGENTS, IDS)).toBeUndefined();
  });

  it('splits a path into its folder and its name', () => {
    expect(splitPath('src/lib/retry.ts')).toEqual({ dir: 'src/lib/', name: 'retry.ts' });
    expect(splitPath('package.json')).toEqual({ dir: '', name: 'package.json' });
  });
});
