import {
  countByFilter,
  formatBody,
  formatCallTime,
  formatSize,
  formatTick,
  getTicks,
  latestKnownTime,
  matchesFilter,
  matchesQuery,
  packLanes,
  runSpan,
  sortCalls,
  toolCallLogCallFromPart,
  type ToolCallLogCall,
} from './tool-call-log';

const CALLS: ToolCallLogCall[] = [
  {
    id: 'plan',
    name: 'claude-opus-5.5',
    detail: 'plan the release',
    kind: 'llm',
    status: 'success',
    agentId: 'planner',
    start: 0,
    end: 7400,
    tokensIn: 5200,
    tokensOut: 900,
  },
  {
    id: 'fetch',
    name: 'notion.fetch_page',
    detail: 'Release checklist',
    kind: 'tool',
    status: 'success',
    agentId: 'planner',
    start: 7600,
    end: 8700,
    bytes: 25_395,
  },
  {
    id: 'test',
    name: 'shell.run',
    detail: 'npm test -- billing',
    kind: 'tool',
    status: 'error',
    code: 'exit 1',
    agentId: 'runner',
    start: 9000,
    end: 18_800,
    bytes: 65_700,
    retries: [{ start: 8000, duration: 400, code: 503 }],
  },
  {
    id: 'read',
    name: 'gpt-5.5-mini',
    kind: 'llm',
    status: 'running',
    agentId: 'runner',
    start: 19_000,
  },
];

const names: Record<string, string> = { planner: 'Planner', runner: 'Test Runner' };
const agentName = (call: ToolCallLogCall) => names[call.agentId ?? ''] ?? '';

describe('tool-call-log', () => {
  it('counts every chip', () => {
    expect(countByFilter(CALLS)).toEqual({ all: 4, llm: 2, tool: 2, error: 1, retry: 1 });
  });

  it('filters by kind, errors and retries', () => {
    expect(CALLS.filter((call) => matchesFilter(call, 'llm')).map((call) => call.id)).toEqual([
      'plan',
      'read',
    ]);
    expect(CALLS.filter((call) => matchesFilter(call, 'error')).map((call) => call.id)).toEqual([
      'test',
    ]);
    expect(CALLS.filter((call) => matchesFilter(call, 'retry')).map((call) => call.id)).toEqual([
      'test',
    ]);
  });

  it('searches the name, the detail, the agent and the code', () => {
    expect(matchesQuery(CALLS[1], 'CHECKLIST')).toBe(true);
    expect(matchesQuery(CALLS[2], 'runner', 'Test Runner')).toBe(true);
    expect(matchesQuery(CALLS[2], 'exit 1')).toBe(true);
    expect(matchesQuery(CALLS[0], 'github')).toBe(false);
    expect(matchesQuery(CALLS[0], '   ')).toBe(true);
  });

  it('sorts by every column and keeps the start order for ties', () => {
    const now = 21_000;
    const ids = (column: 'start' | 'name' | 'agent' | 'size' | 'time', direction: 'asc' | 'desc') =>
      sortCalls(CALLS, { column, direction }, now, agentName).map((call) => call.id);
    expect(ids('start', 'asc')).toEqual(['plan', 'fetch', 'test', 'read']);
    expect(ids('start', 'desc')).toEqual(['read', 'test', 'fetch', 'plan']);
    expect(ids('name', 'asc')).toEqual(['plan', 'read', 'fetch', 'test']);
    expect(ids('agent', 'asc')).toEqual(['plan', 'fetch', 'test', 'read']);
    expect(ids('time', 'desc')).toEqual(['test', 'plan', 'read', 'fetch']);
    expect(ids('size', 'desc')).toEqual(['test', 'fetch', 'plan', 'read']);
  });

  it('runs to the latest end, retry or clock', () => {
    expect(runSpan(CALLS, 21_000)).toBe(21_000);
    expect(runSpan(CALLS, 0)).toBe(19_000);
    expect(runSpan([], 0)).toBe(1);
    expect(latestKnownTime(CALLS)).toBe(19_000);
  });

  it('formats times like every other tool duration in the kit', () => {
    expect(formatCallTime(501)).toBe('501ms');
    expect(formatCallTime(7_480)).toBe('7.5s');
    expect(formatCallTime(12_300)).toBe('12s');
    expect(formatCallTime(63_000)).toBe('1m 3s');
    expect(formatCallTime(3_723_000)).toBe('1h 2m');
    expect(formatCallTime(Number.NaN)).toBe('');
    expect(formatCallTime(-5)).toBe('0ms');
    expect(formatCallTime(6_000)).toBe('6s');
    expect(formatCallTime(9_980)).toBe('10s');
  });

  it('puts ticks on round steps', () => {
    expect(getTicks(70_000)).toEqual([15_000, 30_000, 45_000, 60_000]);
    expect(formatTick(75_000)).toBe('1m 15s');
    expect(formatTick(60_000)).toBe('1m');
    expect(formatTick(30_000)).toBe('30s');
  });

  it('sizes LLM calls in tokens and tool calls in bytes', () => {
    expect(formatSize(CALLS[0], 'tok')).toEqual({ amount: '6.1k', unit: 'tok' });
    expect(formatSize(CALLS[1], 'tok')).toEqual({ amount: '24.8', unit: 'KB' });
    expect(formatSize(CALLS[3], 'tok')).toBeNull();
  });

  it('packs overlapping calls into separate lanes', () => {
    const lanes = packLanes(
      [
        { ...CALLS[0], start: 0, end: 10 },
        { ...CALLS[1], start: 5, end: 8 },
        { ...CALLS[2], start: 20, end: 30 },
      ],
      30,
      30,
      4
    );
    expect(lanes.get('plan')).toBe(0);
    expect(lanes.get('fetch')).toBe(1);
    expect(lanes.get('test')).toBe(0);
  });

  it('pretty-prints JSON bodies and leaves text as it is', () => {
    expect(formatBody({ a: 1 })).toBe('{\n  "a": 1\n}');
    expect(formatBody('{"a":1}')).toBe('{\n  "a": 1\n}');
    expect(formatBody('{not json')).toBe('{not json');
    expect(formatBody('plain text')).toBe('plain text');
    expect(formatBody(undefined)).toBeNull();
    expect(formatBody('')).toBeNull();
  });

  it('turns an AI SDK tool part into a row', () => {
    expect(
      toolCallLogCallFromPart(
        {
          type: 'tool-github.search_code',
          toolCallId: 'call_1',
          state: 'output-error',
          input: { q: 'round(' },
          errorText: 'Rate limited',
        },
        { start: 100, end: 900, agentId: 'researcher' }
      )
    ).toEqual({
      id: 'call_1',
      name: 'github.search_code',
      kind: 'tool',
      status: 'error',
      agentId: 'researcher',
      start: 100,
      end: 900,
      request: { q: 'round(' },
      response: undefined,
      error: 'Rate limited',
    });
    const running = toolCallLogCallFromPart(
      { type: 'dynamic-tool', toolName: 'shell.run', state: 'input-available' },
      { start: 5 }
    );
    expect(running.status).toBe('running');
    expect(running.end).toBeUndefined();
  });
});
