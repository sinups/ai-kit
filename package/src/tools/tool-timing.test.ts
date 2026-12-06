import type { ToolPart } from '../types';
import { getToolPartDuration, toTimestamp } from './tool-timing';
import { getReportedStart } from './use-elapsed';

function part(extra: Partial<ToolPart>): ToolPart {
  return { type: 'tool-search_web', toolCallId: 't1', state: 'output-available', ...extra };
}

describe('tools/tool timing', () => {
  it('reads numbers and valid dates as timestamps', () => {
    expect(toTimestamp(1_000)).toBe(1_000);
    expect(toTimestamp(new Date(2_000))).toBe(2_000);
    expect(toTimestamp(new Date('nope'))).toBe(undefined);
    expect(toTimestamp(Number.NaN)).toBe(undefined);
    expect(toTimestamp('1000')).toBe(undefined);
  });

  it('prefers durationMs, then finishedAt minus startedAt', () => {
    expect(getToolPartDuration(part({ durationMs: 1_500, startedAt: 0, finishedAt: 9_000 }))).toBe(
      1_500
    );
    expect(getToolPartDuration(part({ startedAt: 1_000, finishedAt: 2_500 }))).toBe(1_500);
    expect(
      getToolPartDuration(part({ startedAt: new Date(1_000), finishedAt: new Date(1_700) }))
    ).toBe(700);
    expect(getToolPartDuration(part({ startedAt: 1_000, finishedAt: new Date(3_000) }))).toBe(
      2_000
    );
  });

  it('falls back to the duration the output reports', () => {
    expect(getToolPartDuration(part({ output: { duration_ms: 2_000 } }))).toBe(2_000);
    expect(getToolPartDuration(part({ durationMs: -5, output: { duration: 300 } }))).toBe(300);
  });

  it('returns undefined without timing or with an end before the start', () => {
    expect(getToolPartDuration(part({}))).toBe(undefined);
    expect(getToolPartDuration(part({ startedAt: 5_000, finishedAt: 1_000 }))).toBe(undefined);
    expect(getToolPartDuration(part({ startedAt: 5_000 }))).toBe(undefined);
  });

  it('reads a Date start for the running timer', () => {
    expect(getReportedStart(part({ startedAt: new Date(4_000) }))).toBe(4_000);
  });
});
