import {
  countBySeverity,
  DEFAULT_FINDINGS_FEED_LABELS,
  findingLocation,
  formatFindingAge,
  getAgentChecks,
  getAgentProgress,
  getAgentStatus,
  sortFindings,
  sumChecks,
} from './findings-feed';
import { FINDINGS, FINDINGS_AGENTS, FINDINGS_NOW } from './fixtures';

describe('findings-feed', () => {
  it('sorts findings newest first, keeps the order of equal times and puts bad dates last', () => {
    const sorted = sortFindings([
      ...FINDINGS,
      { id: 'bad', severity: 'note', title: 'x', agentId: 'gas', at: 'not a date' },
      { id: 'twin', severity: 'note', title: 'y', agentId: 'gas', at: FINDINGS_NOW - 1_000 },
    ]);
    expect(sorted.map((finding) => finding.id)).toEqual([
      'twin',
      'transfer',
      'reentrancy',
      'immutable',
      'bad',
    ]);
  });

  it('counts findings by severity, for all agents or for one', () => {
    expect(countBySeverity(FINDINGS)).toEqual({ critical: 1, warning: 1, note: 1 });
    expect(countBySeverity(FINDINGS, 'auditor')).toEqual({ critical: 1, warning: 0, note: 0 });
  });

  it('derives the status and progress of an agent and clamps broken counts', () => {
    expect(getAgentStatus(FINDINGS_AGENTS[0])).toBe('running');
    expect(getAgentStatus(FINDINGS_AGENTS[3])).toBe('success');
    expect(getAgentStatus({ ...FINDINGS_AGENTS[0], status: 'error' })).toBe('error');
    expect(getAgentStatus({ id: 'x', name: 'x', done: 0, total: 0 })).toBe('running');
    expect(getAgentChecks({ id: 'x', name: 'x', done: 30, total: 12.7 })).toEqual({
      done: 12,
      total: 12,
    });
    expect(getAgentChecks({ id: 'x', name: 'x', done: Number.NaN, total: -3 })).toEqual({
      done: 0,
      total: 0,
    });
    expect(getAgentProgress(FINDINGS_AGENTS[3])).toBe(100);
    expect(getAgentProgress({ id: 'x', name: 'x', done: 1, total: 0 })).toBe(0);
    expect(sumChecks(FINDINGS_AGENTS)).toEqual({ done: 21, total: 64 });
  });

  it('shows the last part of the path with the line', () => {
    expect(findingLocation({ path: 'contracts/Vault.sol', line: 142 })).toBe('Vault.sol:142');
    expect(findingLocation({ path: 'C:\\src\\Pool.sol' })).toBe('Pool.sol');
    expect(findingLocation({ line: 3 })).toBe(':3');
    expect(findingLocation({})).toBeUndefined();
  });

  it('formats the age compactly', () => {
    const age = (seconds: number) => formatFindingAge(FINDINGS_NOW - seconds * 1000, FINDINGS_NOW);
    expect(age(2)).toBe('now');
    expect(age(-30)).toBe('now');
    expect(age(45)).toBe('45s');
    expect(age(130)).toBe('2m');
    expect(age(7200)).toBe('2h');
    expect(age(3 * 86400)).toBe('3d');
    expect(formatFindingAge('nope', FINDINGS_NOW)).toBe('');
  });

  it('keeps every age boundary and the labels of the age', () => {
    const age = (seconds: number) => formatFindingAge(FINDINGS_NOW - seconds * 1000, FINDINGS_NOW);
    const table: [number, string][] = [
      [4.999, 'now'],
      [5, '5s'],
      [59.9, '59s'],
      [60, '1m'],
      [3599, '59m'],
      [3600, '1h'],
      [86399, '23h'],
      [86400, '1d'],
      [400 * 86400, '400d'],
    ];
    expect(table.map(([seconds]) => age(seconds))).toEqual(table.map(([, text]) => text));
    const labels = { now: 'сейчас', age: (value: number, unit: string) => `${value} ${unit}.` };
    expect(formatFindingAge(FINDINGS_NOW - 1000, FINDINGS_NOW, labels)).toBe('сейчас');
    expect(formatFindingAge(FINDINGS_NOW - 7200_000, FINDINGS_NOW, labels)).toBe('2 h.');
  });

  it('writes counts and the agent summary in English', () => {
    const { count, checks, agentSummary } = DEFAULT_FINDINGS_FEED_LABELS;
    expect(count(1, 'critical')).toBe('1 critical');
    expect(count(3, 'warning')).toBe('3 warnings');
    expect(count(1, 'note')).toBe('1 note');
    expect(checks(1, 1)).toBe('1 of 1 check');
    expect(
      agentSummary({
        name: 'Auditor',
        step: 'Tracing',
        status: 'running',
        statusLabel: 'Running',
        done: 5,
        total: 24,
        critical: 1,
        warning: 0,
      })
    ).toBe('Auditor, Tracing, 5 of 24 checks, 1 critical, 0 warnings');
    expect(
      agentSummary({
        name: 'Gas',
        status: 'success',
        statusLabel: 'Done',
        done: 10,
        total: 10,
        critical: 0,
        warning: 1,
      })
    ).toBe('Gas, Done, 10 of 10 checks, 0 critical, 1 warning');
  });
});
