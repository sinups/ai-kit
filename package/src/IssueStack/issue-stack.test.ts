import {
  DEFAULT_ISSUE_STACK_LABELS,
  ISSUE_STACK_INTERVAL,
  clampIssueStackInterval,
  formatIssueCount,
  getIssueOffset,
  wrapIssueIndex,
} from './issue-stack';

describe('issue-stack helpers', () => {
  it('keeps the interval at 3200ms by default and never under 1200ms', () => {
    expect(clampIssueStackInterval(undefined)).toBe(ISSUE_STACK_INTERVAL);
    expect(clampIssueStackInterval(Number.NaN)).toBe(ISSUE_STACK_INTERVAL);
    expect(clampIssueStackInterval(400)).toBe(1200);
    expect(clampIssueStackInterval(5000)).toBe(5000);
  });

  it('wraps indexes around both ends', () => {
    expect(wrapIssueIndex(-1, 6)).toBe(5);
    expect(wrapIssueIndex(6, 6)).toBe(0);
    expect(wrapIssueIndex(3, 0)).toBe(0);
  });

  it('counts the offset of a card from the one in front', () => {
    expect(getIssueOffset(2, 2, 6)).toBe(0);
    expect(getIssueOffset(3, 2, 6)).toBe(1);
    expect(getIssueOffset(1, 2, 6)).toBe(5);
  });

  it('shortens big counts', () => {
    expect(formatIssueCount(78)).toBe('78');
    expect(formatIssueCount(12_400)).toBe('12.4K');
    expect(formatIssueCount(1_250_000)).toBe('1.3M');
  });

  it('spells out the full wording of every mark', () => {
    const labels = DEFAULT_ISSUE_STACK_LABELS;
    expect(labels.slide(2, 6, 'Add CSV export')).toBe('2 of 6: Add CSV export');
    expect(labels.users(1)).toBe('1 user affected');
    expect(labels.users(2400)).toBe('2,400 users affected');
    expect(labels.diff(214, 12)).toBe('214 lines added, 12 removed');
    expect(labels.ref('merged', 'docs#405')).toBe('Merged docs#405');
    expect(labels.working('Triage')).toBe('Triage is on it');
  });
});
