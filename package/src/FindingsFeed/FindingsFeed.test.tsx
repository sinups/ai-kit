import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, within } from '@testing-library/react';
import type { Finding } from './findings-feed';
import { FindingsFeed } from './FindingsFeed';
import { FINDINGS, FINDINGS_AGENTS, FINDINGS_NOW } from './fixtures';

function feedItems() {
  return within(screen.getByRole('list', { name: 'Latest findings' })).getAllByRole('listitem', {
    hidden: true,
  });
}

function visibleTitles() {
  return feedItems()
    .filter((item) => !item.hasAttribute('data-out'))
    .map((item) => item.querySelector('[title]')?.getAttribute('title'));
}

describe('FindingsFeed', () => {
  it('sums the checks and the severities in the header', () => {
    render(<FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} now={FINDINGS_NOW} />);
    const section = screen.getByRole('region', { name: 'Verification' });
    expect(section).toHaveTextContent('21 of 64 checks');
    expect(section).toHaveTextContent('1 critical');
    expect(section).toHaveTextContent('1 warning');
  });

  it('shows one row per agent with its name, step and counts', () => {
    render(<FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} now={FINDINGS_NOW} />);
    const agents = within(screen.getByRole('list', { name: 'Agents' })).getAllByRole('button');
    expect(agents).toHaveLength(4);
    expect(agents[0]).toHaveAccessibleName(
      'Auditor, Tracing calls in Vault.withdraw, 5 of 24 checks, 1 critical, 0 warnings'
    );
    expect(agents[3]).toHaveAccessibleName(
      'Gas review, All checks done, Done, 10 of 10 checks, 0 critical, 0 warnings'
    );
    expect(agents[3]).toHaveAttribute('data-status', 'success');
    expect(agents[0]).toHaveTextContent('5/24');
  });

  it('lists the findings newest first with severity, agent, location and age', () => {
    render(<FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} now={FINDINGS_NOW} />);
    expect(visibleTitles()).toEqual([
      'Return value of transfer not checked',
      'Reentrancy in withdraw()',
      'Constant could be immutable',
    ]);
    const first = feedItems()[0];
    expect(first).toHaveTextContent('Warning: Return value of transfer not checked');
    expect(first).toHaveTextContent('Fuzzer');
    expect(first).toHaveTextContent('Token.sol:88');
    expect(first).toHaveTextContent('now');
    expect(feedItems()[2]).toHaveTextContent('45s');
  });

  it('keeps at most `rows` findings visible and hides the one that slid out', () => {
    render(
      <FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} now={FINDINGS_NOW} rows={2} />
    );
    const items = feedItems();
    expect(items).toHaveLength(3);
    expect(items[2]).toHaveAttribute('data-out');
    expect(items[2]).toHaveAttribute('aria-hidden', 'true');
    expect(visibleTitles()).toHaveLength(2);
  });

  it('filters the feed by an agent and clears it again, returning focus to the agent', async () => {
    const onFilterChange = jest.fn();
    render(
      <FindingsFeed
        agents={FINDINGS_AGENTS}
        findings={FINDINGS}
        now={FINDINGS_NOW}
        onFilterChange={onFilterChange}
      />
    );
    const auditor = screen.getAllByRole('button', { name: /^Auditor/ })[0];
    await userEvent.click(auditor);
    expect(onFilterChange).toHaveBeenLastCalledWith('auditor');
    expect(auditor).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('button', { name: /^Fuzzer/ })[0]).toHaveAttribute('data-dim');
    expect(visibleTitles()).toEqual(['Reentrancy in withdraw()']);

    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 0;
    });
    await userEvent.click(
      screen.getByRole('button', { name: 'Show findings of all agents instead of Auditor' })
    );
    expect(onFilterChange).toHaveBeenLastCalledWith(null);
    expect(auditor).toHaveAttribute('aria-pressed', 'false');
    expect(auditor).toHaveFocus();
    expect(visibleTitles()).toHaveLength(3);
    jest.restoreAllMocks();
  });

  it('toggles the filter off on a second press and works controlled', async () => {
    const onFilterChange = jest.fn();
    const { rerender } = render(
      <FindingsFeed
        agents={FINDINGS_AGENTS}
        findings={FINDINGS}
        now={FINDINGS_NOW}
        filter="prover"
        onFilterChange={onFilterChange}
      />
    );
    expect(screen.getByText('No findings from Prover')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: /^Prover/ })[0]);
    expect(onFilterChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('No findings from Prover')).toBeInTheDocument();
    rerender(
      <FindingsFeed
        agents={FINDINGS_AGENTS}
        findings={FINDINGS}
        now={FINDINGS_NOW}
        filter="missing"
      />
    );
    expect(visibleTitles()).toHaveLength(3);
  });

  it('opens a finding when onOpen is given', async () => {
    const onOpen = jest.fn();
    render(
      <FindingsFeed
        agents={FINDINGS_AGENTS}
        findings={FINDINGS}
        now={FINDINGS_NOW}
        onOpen={onOpen}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Critical: Reentrancy/ }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 'reentrancy' }));
  });

  it('marks and announces a finding that arrives after the first render', () => {
    const { rerender } = render(
      <FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} now={FINDINGS_NOW} />
    );
    expect(feedItems()[0]).not.toHaveAttribute('data-fresh');
    const fresh: Finding = {
      id: 'oracle',
      severity: 'warning',
      title: 'Price used without a staleness check',
      agentId: 'fuzzer',
      path: 'Oracle.sol',
      line: 57,
      at: FINDINGS_NOW,
    };
    rerender(
      <>
        <FindingsFeed agents={FINDINGS_AGENTS} findings={[...FINDINGS, fresh]} now={FINDINGS_NOW} />
      </>
    );
    expect(feedItems()[0]).toHaveAttribute('data-fresh');
    expect(
      screen.getByText('Warning: Price used without a staleness check, found by Fuzzer')
    ).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('region', { name: 'Verification' })).toHaveTextContent('2 warnings');
  });

  it('refreshes the ages without `now`', () => {
    jest.useFakeTimers();
    jest.setSystemTime(FINDINGS_NOW);
    render(<FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} />);
    expect(feedItems()[0]).toHaveTextContent('now');
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    expect(feedItems()[0]).toHaveTextContent('11s');
    jest.useRealTimers();
  });

  it('shows the empty feed, the empty block, loading and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(
      <FindingsFeed agents={FINDINGS_AGENTS} findings={[]} now={FINDINGS_NOW} />
    );
    expect(screen.getByText('No findings yet')).toBeInTheDocument();

    rerender(<FindingsFeed agents={[]} findings={[]} now={FINDINGS_NOW} />);
    expect(screen.getByText('No checks yet')).toBeInTheDocument();
    expect(screen.queryByText(/of 0 checks/)).not.toBeInTheDocument();

    rerender(<FindingsFeed agents={[]} findings={[]} loading />);
    expect(screen.getByRole('list', { name: 'Loading the checks' })).toHaveAttribute(
      'aria-busy',
      'true'
    );

    rerender(
      <FindingsFeed agents={[]} findings={[]} error="Could not load the checks" onRetry={onRetry} />
    );
    expect(screen.getByText('Could not load the checks')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels, a title and a time format', () => {
    render(
      <FindingsFeed
        agents={FINDINGS_AGENTS}
        findings={FINDINGS}
        now={FINDINGS_NOW}
        title="Audit"
        formatTime={() => 'just now'}
        labels={{ latest: 'Neueste Funde', checks: (done, total) => `${done}/${total} Prüfungen` }}
      />
    );
    const section = screen.getByRole('region', { name: 'Audit' });
    expect(section).toHaveTextContent('21/64 Prüfungen');
    expect(screen.getByRole('list', { name: 'Neueste Funde' })).toHaveTextContent('just now');
  });
  it('never hands a bad date to formatTime', () => {
    const formatTime = jest.fn(() => 'formatted');
    const broken: Finding = { ...FINDINGS[0], id: 'broken', at: 'not a date' };
    render(
      <FindingsFeed
        agents={FINDINGS_AGENTS}
        findings={[broken]}
        now={FINDINGS_NOW}
        formatTime={formatTime}
      />
    );
    expect(formatTime).not.toHaveBeenCalled();
    expect(screen.getByRole('list', { name: 'Latest findings' })).not.toHaveTextContent(
      'formatted'
    );
  });

  it('keeps the short totals for narrow cards away from screen readers', () => {
    const { container } = render(
      <FindingsFeed agents={FINDINGS_AGENTS} findings={FINDINGS} now={FINDINGS_NOW} />
    );
    const short = container.querySelector('[aria-hidden] [data-severity="critical"]');
    expect(short).toHaveTextContent(/^1$/);
  });

  it('stops refreshing the ages once now is passed', () => {
    jest.useFakeTimers();
    try {
      const live = { agents: FINDINGS_AGENTS, findings: FINDINGS };
      const { rerender } = render(<FindingsFeed {...live} />);
      rerender(<FindingsFeed {...live} now={FINDINGS_NOW} />);
      const before = visibleTitles();
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      expect(jest.getTimerCount()).toBe(0);
      expect(visibleTitles()).toEqual(before);
    } finally {
      jest.useRealTimers();
    }
  });
});
