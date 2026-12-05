import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, waitFor, within } from '@testing-library/react';
import type { ToolCallLogAgent, ToolCallLogCall } from './tool-call-log';
import { ToolCallLog } from './ToolCallLog';

const AGENTS: ToolCallLogAgent[] = [
  { id: 'planner', name: 'planner', displayName: 'Planner', color: 'blue' },
  { id: 'runner', name: 'test-runner', displayName: 'Test Runner', color: 'orange' },
];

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
    phases: { queued: 200, waiting: 1200 },
    request: { model: 'claude-opus-5.5', max_tokens: 4096 },
    response: '{"stop_reason":"end_turn"}',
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
    code: 200,
    request: { page: 'Release checklist' },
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
    error: '2 of 312 tests failed',
    response: { exit_code: 1 },
    retries: [{ start: 8000, duration: 400, code: 503, error: 'Runner was busy' }],
  },
];

function rows() {
  return within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row');
}

describe('ToolCallLog', () => {
  it('renders a grid with one row per call and a readable line for each', () => {
    render(<ToolCallLog calls={CALLS} agents={AGENTS} />);
    expect(screen.getByRole('grid', { name: 'Calls' })).toBeInTheDocument();
    expect(rows()).toHaveLength(3);
    expect(rows()[2]).toHaveAccessibleName(
      'shell.run npm test -- billing, Tool call by Test Runner, Failed exit 1, Retried once, 9.8s'
    );
    expect(screen.getByText('6.1k')).toBeInTheDocument();
    expect(screen.getByText('3 calls')).toBeInTheDocument();
    expect(screen.getByText('1 failed')).toBeInTheDocument();
    expect(screen.getByText('6.1k tokens')).toBeInTheDocument();
  });

  it('keeps one row in the tab order', () => {
    render(<ToolCallLog calls={CALLS} agents={AGENTS} />);
    expect(rows().map((row) => row.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
  });

  it('filters by chip and shows the counts', async () => {
    const onFilterChange = jest.fn();
    render(<ToolCallLog calls={CALLS} agents={AGENTS} onFilterChange={onFilterChange} />);
    await userEvent.click(screen.getByRole('radio', { name: /Errors/ }));
    expect(onFilterChange).toHaveBeenCalledWith('error');
    expect(rows()).toHaveLength(1);
    expect(screen.getByText('1/3 calls')).toBeInTheDocument();
    expect(screen.queryByText(/tokens$/)).not.toBeInTheDocument();
  });

  it('searches and offers to clear filters when nothing matches', async () => {
    render(<ToolCallLog calls={CALLS} agents={AGENTS} />);
    const search = screen.getByRole('textbox', { name: 'Filter calls' });
    await userEvent.type(search, 'zzz');
    expect(screen.getByText('No calls match')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(search).toHaveValue('');
    expect(rows()).toHaveLength(3);
  });

  it('sorts by a column head with aria-sort', async () => {
    render(<ToolCallLog calls={CALLS} agents={AGENTS} />);
    const timeHead = screen.getByRole('columnheader', { name: 'Time' });
    expect(timeHead).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(timeHead).getByRole('button'));
    expect(timeHead).toHaveAttribute('aria-sort', 'descending');
    expect(rows()[0]).toHaveAccessibleName(/^shell\.run/);
  });

  it('opens the details of a row and closes them with Escape, focus back on the row', async () => {
    const onOpenChange = jest.fn();
    render(<ToolCallLog calls={CALLS} agents={AGENTS} onOpenChange={onOpenChange} />);
    await userEvent.click(rows()[2]);
    expect(onOpenChange).toHaveBeenCalledWith('test', CALLS[2]);
    expect(rows()[2]).toHaveAttribute('aria-selected', 'true');
    const details = screen.getByRole('region', { name: /shell\.run/ });
    expect(
      within(details).getByText('Tool call · Test Runner · exit 1 · 9.8s')
    ).toBeInTheDocument();
    await userEvent.click(within(details).getByRole('tab', { name: 'Response' }));
    expect(within(details).getByText('2 of 312 tests failed')).toBeInTheDocument();
    await userEvent.click(within(details).getByRole('tab', { name: 'Retries' }));
    expect(within(details).getByText('Runner was busy')).toBeInTheDocument();
    fireEvent.keyDown(within(details).getByRole('tab', { name: 'Retries' }), { key: 'Escape' });
    expect(screen.queryByRole('region', { name: /shell\.run/ })).not.toBeInTheDocument();
    await waitFor(() => expect(rows()[2]).toHaveFocus());
  });

  it('moves with the arrows, opens with Enter and follows with the details open', () => {
    render(<ToolCallLog calls={CALLS} agents={AGENTS} />);
    const first = rows()[0];
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(rows()[1]).toHaveFocus();
    fireEvent.keyDown(rows()[1], { key: 'Enter' });
    expect(screen.getByRole('region', { name: /notion\.fetch_page/ })).toBeInTheDocument();
    fireEvent.keyDown(rows()[1], { key: 'End' });
    expect(rows()[2]).toHaveFocus();
    expect(screen.getByRole('region', { name: /shell\.run/ })).toBeInTheDocument();
    fireEvent.keyDown(rows()[2], { key: 'Home' });
    expect(rows()[0]).toHaveFocus();
  });

  it('shows timing phases of an LLM call', async () => {
    render(<ToolCallLog calls={CALLS} agents={AGENTS} defaultOpenId="plan" />);
    const details = screen.getByRole('region', { name: /claude-opus-5\.5/ });
    await userEvent.click(within(details).getByRole('tab', { name: 'Timing' }));
    expect(within(details).getByText('Started at +0ms into the run')).toBeInTheDocument();
    expect(within(details).getByText('Waiting')).toBeInTheDocument();
    expect(within(details).getByText('Streaming')).toBeInTheDocument();
    expect(within(details).getByText('6.0s')).toBeInTheDocument();
  });

  it('works controlled', async () => {
    const onOpenChange = jest.fn();
    render(
      <ToolCallLog
        calls={CALLS}
        agents={AGENTS}
        openId="fetch"
        onOpenChange={onOpenChange}
        filter="tool"
      />
    );
    expect(rows()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Close details' }));
    expect(onOpenChange).toHaveBeenCalledWith(null, undefined);
    expect(screen.getByRole('region', { name: /notion\.fetch_page/ })).toBeInTheDocument();
    await waitFor(() => expect(rows()[0]).toHaveFocus());
  });

  it('shows Live while a call runs and grows it to now', () => {
    render(
      <ToolCallLog
        calls={[
          ...CALLS,
          { id: 'live', name: 'gpt-5.5-mini', kind: 'llm', status: 'running', start: 19_000 },
        ]}
        now={21_500}
      />
    );
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(rows()[3]).toHaveAccessibleName(/Running, 2\.5s$/);
  });

  it('renders loading, empty and error states', () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ToolCallLog calls={[]} loading />);
    expect(screen.getByText('Loading calls')).toBeInTheDocument();
    rerender(<ToolCallLog calls={[]} />);
    expect(screen.getByText('No calls yet')).toBeInTheDocument();
    rerender(<ToolCallLog calls={[]} error="Could not load the run" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the run')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('announces counts and failures without the ticking duration', () => {
    const { rerender } = render(
      <ToolCallLog
        calls={[
          ...CALLS,
          { id: 'live', name: 'gpt', kind: 'llm', status: 'running', start: 19_000 },
        ]}
        now={20_000}
      />
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('4 calls, 1 failed');
    rerender(
      <ToolCallLog
        calls={[
          ...CALLS,
          { id: 'live', name: 'gpt', kind: 'llm', status: 'running', start: 19_000 },
        ]}
        now={21_000}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent('4 calls, 1 failed');
    expect(document.querySelectorAll('[aria-live]:not([role=status])')).toHaveLength(0);
  });

  it('keeps the details title out of the document outline', async () => {
    render(<ToolCallLog calls={CALLS} defaultOpenId="test" />);
    expect(screen.queryAllByRole('heading')).toHaveLength(0);
    expect(screen.getByRole('region', { name: /shell\.run/ })).toBeInTheDocument();
  });

  it('draws no more placeholder rows than rows and hides the chip counts while loading', () => {
    const { container } = render(<ToolCallLog calls={CALLS} loading rows={4} />);
    expect(container.querySelectorAll('.skeletonRow')).toHaveLength(4);
    expect(screen.getByRole('radio', { name: 'All' })).toBeInTheDocument();
  });

  it('takes labels', () => {
    render(
      <ToolCallLog
        calls={CALLS}
        title="Run 42"
        labels={{ all: 'Alle', calls: (shown, total) => `${shown} von ${total}` }}
      />
    );
    expect(screen.getByRole('grid', { name: 'Run 42' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Alle/ })).toBeInTheDocument();
    expect(screen.getByText('3 von 3')).toBeInTheDocument();
  });
});
