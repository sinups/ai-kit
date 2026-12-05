import { buildRewindPoints } from '../message-actions/rewind-points';
import type { ChatMessage } from '../types';
import {
  canRewindByDefault,
  checkpointsFromRewindPoints,
  defaultFormatCheckpointTime,
  getTotalCheckpointCost,
  layoutCheckpointTrail,
  type Checkpoint,
} from './checkpoint-trail';

const LINE: Checkpoint[] = [
  { id: 'a', title: 'Read the brief', at: 9_000 },
  { id: 'b', title: 'Scaffolded the page', at: 30_000, files: 4, cost: 0.1 },
  { id: 'c', title: 'Wrote the copy', at: 47_000, files: 1, cost: 0.04 },
  { id: 'd', title: 'Built the table', at: 81_000, files: 3, cost: 0.1 },
];

const FORKED: Checkpoint[] = [
  ...LINE,
  { id: 'e', title: 'Tests failing', status: 'stopped' },
  { id: 'f', title: 'Switched to Elements', parentId: 'b', files: 3 },
  { id: 'g', title: 'Tests pass' },
];

describe('CheckpointTrail/layoutCheckpointTrail', () => {
  it('keeps a straight run on one lane with the last checkpoint as head', () => {
    const layout = layoutCheckpointTrail(LINE);
    expect(layout.lanes).toBe(1);
    expect(layout.attempts).toBe(1);
    expect(layout.headId).toBe('d');
    expect(layout.rows.map((row) => [row.lane, row.parentIndex, row.live])).toEqual([
      [0, -1, true],
      [0, 0, true],
      [0, 1, true],
      [0, 2, true],
    ]);
    expect(layout.rows.every((row) => !row.opensAttempt)).toBe(true);
  });

  it('opens a new attempt on its own lane when a parent already has a child', () => {
    const layout = layoutCheckpointTrail(FORKED);
    expect(layout.lanes).toBe(2);
    expect(layout.attempts).toBe(2);
    const byId = Object.fromEntries(layout.rows.map((row) => [row.checkpoint.id, row]));
    expect(byId.f).toMatchObject({ lane: 1, parentLane: 0, parentIndex: 1, attempt: 2 });
    expect(byId.f.opensAttempt).toBe(true);
    expect(byId.g).toMatchObject({ lane: 1, attempt: 2, opensAttempt: false, head: true });
    expect(['a', 'b', 'f', 'g'].every((id) => byId[id].live)).toBe(true);
    expect(['c', 'd', 'e'].some((id) => byId[id].live)).toBe(false);
    expect(byId.e.status).toBe('stopped');
  });

  it('reuses a lane that is free over the rows of a later attempt', () => {
    const layout = layoutCheckpointTrail([
      { id: 'a', title: 'a' },
      { id: 'b', title: 'b' },
      { id: 'c', title: 'c', parentId: 'a' },
      { id: 'd', title: 'd' },
      { id: 'e', title: 'e', parentId: 'd' },
      { id: 'f', title: 'f', parentId: 'd' },
    ]);
    const lanes = layout.rows.map((row) => row.lane);
    expect(lanes).toEqual([0, 0, 1, 1, 1, 0]);
    expect(layout.attempts).toBe(3);
  });

  it('follows an explicit head and keeps the step toward it live', () => {
    const layout = layoutCheckpointTrail(
      [...LINE, { id: 'r', title: 'Working', parentId: 'b', status: 'running' }],
      'b'
    );
    const byId = Object.fromEntries(layout.rows.map((row) => [row.checkpoint.id, row]));
    expect(layout.headId).toBe('b');
    expect(byId.b.head).toBe(true);
    expect(byId.r.live).toBe(true);
    expect(byId.c.live).toBe(false);
  });

  it('falls back to the previous checkpoint for an unknown parent and to the last one for an unknown head', () => {
    const layout = layoutCheckpointTrail(
      [
        { id: 'a', title: 'a' },
        { id: 'b', title: 'b', parentId: 'missing' },
      ],
      'missing'
    );
    expect(layout.rows[1].parentIndex).toBe(0);
    expect(layout.headId).toBe('b');
  });

  it('handles an empty trail', () => {
    expect(layoutCheckpointTrail([])).toEqual({
      rows: [],
      lanes: 0,
      attempts: 0,
      headId: undefined,
    });
  });
});

describe('CheckpointTrail/helpers', () => {
  it('formats the time since the start of the run', () => {
    expect(defaultFormatCheckpointTime(9_000)).toBe('0:09');
    expect(defaultFormatCheckpointTime(81_400)).toBe('1:21');
    expect(defaultFormatCheckpointTime(3_725_000)).toBe('1:02:05');
    expect(defaultFormatCheckpointTime(-5)).toBe('0:00');
  });

  it('sums the cost of the steps that report one', () => {
    expect(getTotalCheckpointCost(LINE)).toBe(0.24);
    expect(getTotalCheckpointCost([{ id: 'a', title: 'a' }])).toBeUndefined();
  });

  it('offers Rewind on every checkpoint but the head and the one in progress', () => {
    const layout = layoutCheckpointTrail([
      ...LINE,
      { id: 'r', title: 'Working', status: 'running' },
    ]);
    expect(layout.rows.map(canRewindByDefault)).toEqual([true, true, true, true, false]);
    const settled = layoutCheckpointTrail(LINE);
    expect(settled.rows.map(canRewindByDefault)).toEqual([true, true, true, false]);
  });

  it('builds checkpoints from the rewind points of a conversation', () => {
    const messages: ChatMessage[] = [
      {
        id: 'u1',
        role: 'user',
        createdAt: '2026-12-05T10:00:00Z',
        parts: [{ type: 'text', text: 'Ship the pricing page' }],
      },
      { id: 'a1', role: 'assistant', parts: [] },
      { id: 'u2', role: 'user', createdAt: '2026-12-05T10:01:05Z', parts: [] },
    ];
    expect(checkpointsFromRewindPoints(buildRewindPoints(messages))).toEqual([
      { id: 'u1', title: 'Ship the pricing page', at: 0 },
      { id: 'u2', title: 'Message without text', at: 65_000 },
    ]);
    expect(checkpointsFromRewindPoints(buildRewindPoints(messages), 'Sans texte')[1]?.title).toBe(
      'Sans texte'
    );
  });
});
