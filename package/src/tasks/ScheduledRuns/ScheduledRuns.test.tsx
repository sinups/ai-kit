import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, waitFor, within } from '@testing-library/react';
import type { ScheduledTask } from './scheduled-runs';
import { ScheduledRuns } from './ScheduledRuns';

const DAYS = [
  { name: 'Tue', date: 27 },
  { name: 'Wed', date: 28 },
  { name: 'Thu', date: 29 },
];

const TASKS: ScheduledTask[] = [
  {
    id: 'react',
    title: 'Upgrade to React 19',
    usage: 30,
    agent: 'Claude Code',
    at: { day: 0, session: 0 },
  },
  {
    id: 'q4',
    title: 'Q4 metrics report',
    usage: 40,
    agent: 'Claude Code',
    description: 'Signups and churn',
    stats: [{ label: 'Sheets', value: 6 }],
    at: { day: 0, session: 1 },
  },
  { id: 'oauth', title: 'Migrate auth to OAuth 2.1', usage: 140, agent: 'Claude Code' },
  { id: 'api', title: 'Public API reference', usage: 45, agent: 'Codex' },
];

function week(props: Partial<React.ComponentProps<typeof ScheduledRuns>> = {}) {
  return render(
    <ScheduledRuns tasks={TASKS} days={DAYS} now={{ day: 0, session: 1 }} {...props} />
  );
}

const card = (name: RegExp) => screen.getByRole('button', { name });

describe('ScheduledRuns', () => {
  it('renders the week as a table with day and session heads', () => {
    week();
    expect(screen.getByRole('region', { name: 'This week' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'This week' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
    expect(within(table).getByRole('columnheader', { name: 'Session' })).toBeInTheDocument();
    expect(within(table).getByRole('rowheader', { name: '12:00' })).toBeInTheDocument();
    expect(screen.getByText('4 tasks')).toBeInTheDocument();
  });

  it('sorts the stack in when Auto and splits a task over the limit', () => {
    week();
    expect(screen.getByText("Everything's scheduled")).toBeInTheDocument();
    expect(card(/^Migrate auth to OAuth 2.1, 1\/2, 60% of a session/)).toBeInTheDocument();
    expect(card(/^Migrate auth to OAuth 2.1, 2\/2, 80% of a session/)).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Tue 27, 12:00 · 100% booked' })).toBeInTheDocument();
  });

  it('leaves the stack alone in Manual and switches mode', async () => {
    const onModeChange = jest.fn();
    week({ defaultMode: 'manual', onModeChange });
    const stack = screen.getByRole('region', { name: 'To schedule' });
    expect(within(stack).getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('radiogroup', { name: 'Scheduling' })).toHaveAttribute(
      'data-variant',
      'tray'
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Auto' }));
    expect(onModeChange).toHaveBeenCalledWith('auto');
    expect(screen.getByText("Everything's scheduled")).toBeInTheDocument();
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent('Sorted in 2 tasks');
  });

  it('calls onPlanChange with the plan', () => {
    const onPlanChange = jest.fn();
    week({ onPlanChange });
    expect(onPlanChange).toHaveBeenCalledTimes(1);
    const [parts, unscheduled] = onPlanChange.mock.calls[0];
    expect(parts.map((part: { task: ScheduledTask }) => part.task.id)).toEqual([
      'react',
      'q4',
      'oauth',
      'oauth',
      'api',
    ]);
    expect(unscheduled).toEqual([]);
  });

  it('opens the details of a card with Enter and closes them with Escape', async () => {
    week();
    const q4 = card(/^Q4 metrics report/);
    q4.focus();
    fireEvent.keyDown(q4, { key: 'Enter' });
    const dialog = await screen.findByRole('dialog', { name: /^Q4 metrics report/ });
    expect(within(dialog).getByText('Signups and churn')).toBeInTheDocument();
    expect(within(dialog).getByText('Tue 27, 12:00')).toBeInTheDocument();
    expect(within(dialog).getByText('Sheets')).toBeInTheDocument();
    expect(within(dialog).getByText('40% of a session')).toBeInTheDocument();
    fireEvent.keyDown(q4, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('moves a card by keyboard: Space picks it up, arrows aim, Space drops', async () => {
    const onPlace = jest.fn();
    const onPlacementsChange = jest.fn();
    week({ defaultMode: 'manual', onPlace, onPlacementsChange });
    const api = card(/^Public API reference/);
    api.focus();
    fireEvent.keyDown(api, { key: ' ' });
    const live = () => document.querySelector('[aria-live="polite"]');
    expect(live()).toHaveTextContent('Picked up Public API reference');
    fireEvent.keyDown(api, { key: 'ArrowRight' });
    expect(live()).toHaveTextContent('Wed 28, 12:00 – room to drop');
    fireEvent.keyDown(api, { key: ' ' });
    expect(onPlacementsChange).toHaveBeenCalledWith({ api: { day: 1, session: 1 } });
    expect(onPlace).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'api' }),
      { day: 1, session: 1 },
      [expect.objectContaining({ day: 1, session: 1, usage: 45, source: 'placed' })]
    );
    expect(live()).toHaveTextContent('Moved Public API reference to Wed 28, 12:00');
    await waitFor(() => expect(card(/^Public API reference/)).toHaveFocus());
    expect(screen.getByRole('list', { name: 'Wed 28, 12:00 · 45% booked' })).toContainElement(
      card(/^Public API reference/)
    );
  });

  it('refuses a past session and puts the card back with Escape', async () => {
    week({ defaultMode: 'manual' });
    const api = card(/^Public API reference/);
    api.focus();
    fireEvent.keyDown(api, { key: ' ' });
    fireEvent.keyDown(api, { key: 'ArrowUp' });
    const live = document.querySelector('[aria-live="polite"]');
    expect(live).toHaveTextContent('Tue 27, 07:00 – already over');
    expect(screen.getByText('Over')).toBeInTheDocument();
    fireEvent.keyDown(api, { key: ' ' });
    expect(live).toHaveTextContent('already over');
    fireEvent.keyDown(api, { key: 'Escape' });
    expect(live).toHaveTextContent('Public API reference put back');
    await waitFor(() => expect(card(/^Public API reference/)).toHaveFocus());
  });

  it('moves a card with the Move button and a session button', async () => {
    const onPlace = jest.fn();
    week({ defaultMode: 'manual', onPlace });
    await userEvent.click(card(/^Public API reference/));
    const dialog = await screen.findByRole('dialog', { name: /^Public API reference/ });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Move' }));
    const target = screen.getByRole('button', { name: 'Move here: Thu 29, 17:00' });
    expect(
      screen.queryByRole('button', { name: 'Move here: Tue 27, 07:00' })
    ).not.toBeInTheDocument();
    await userEvent.click(target);
    expect(onPlace).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'api' }),
      { day: 2, session: 2 },
      expect.any(Array)
    );
    expect(screen.queryByRole('button', { name: /^Move here/ })).not.toBeInTheDocument();
  });

  it('moves a card by mouse drag onto a session that takes it', () => {
    const onPlace = jest.fn();
    week({ defaultMode: 'manual', onPlace });
    const dataTransfer = { setData: jest.fn(), effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(card(/^Public API reference/), { dataTransfer });
    const target = screen.getByRole('button', { name: 'Move here: Thu 29, 17:00' });
    fireEvent.dragOver(target, { dataTransfer });
    expect(target.closest('[role="cell"]')).toHaveAttribute('data-target');
    fireEvent.drop(target, { dataTransfer });
    expect(onPlace).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'api' }),
      { day: 2, session: 2 },
      expect.any(Array)
    );
  });

  it('says why a card past its session cannot move', () => {
    week();
    expect(card(/^Upgrade to React 19/)).toHaveAccessibleDescription(
      'Enter shows details; past sessions can’t move'
    );
    expect(card(/^Q4 metrics report/)).toHaveAccessibleDescription(
      'Enter shows details, Space picks it up to move'
    );
  });

  it('fades the tasks of other agents when one agent is picked', async () => {
    week();
    const codex = screen.getByRole('button', { name: 'Codex', pressed: false });
    await userEvent.click(codex);
    expect(codex).toHaveAttribute('aria-pressed', 'true');
    expect(card(/^Q4 metrics report/)).toHaveAttribute('data-dim');
    expect(card(/^Public API reference/)).not.toHaveAttribute('data-dim');
  });

  it('takes a controlled agent filter', async () => {
    const onActiveAgentChange = jest.fn();
    week({ activeAgent: 'Codex', onActiveAgentChange });
    expect(card(/^Q4 metrics report/)).toHaveAttribute('data-dim');
    await userEvent.click(screen.getByRole('button', { name: 'Codex', pressed: true }));
    expect(onActiveAgentChange).toHaveBeenCalledWith(null);
    expect(card(/^Q4 metrics report/)).toHaveAttribute('data-dim');
  });

  it('marks tasks that do not fit and tasks without a usage', () => {
    render(
      <ScheduledRuns
        tasks={[
          { id: 'huge', title: 'Huge', usage: 9000 },
          { id: 'nan', title: 'Broken', usage: Number.NaN },
        ]}
      />
    );
    expect(card(/^Huge.*No room this week/)).toBeInTheDocument();
    expect(card(/^Broken.*Can't be scheduled/)).toHaveAccessibleDescription(
      'Enter shows details; past sessions can’t move'
    );
  });

  it('keeps the label and the full value of a card stat in its title', () => {
    render(
      <ScheduledRuns
        tasks={[
          {
            id: 'copy',
            title: 'Copy invoice rows',
            usage: 40,
            stats: [{ label: 'Files', value: 48_000_000 }],
          },
        ]}
      />
    );
    expect(within(card(/^Copy invoice rows/)).getByTitle('Files: 48000000')).toHaveTextContent(
      '48000000'
    );
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ScheduledRuns tasks={[]} loading />);
    expect(screen.getByRole('status', { name: 'Loading the week' })).toBeInTheDocument();
    rerender(<ScheduledRuns tasks={[]} />);
    expect(screen.getByText('Nothing planned yet')).toBeInTheDocument();
    rerender(<ScheduledRuns tasks={[]} error="Could not load the plan" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the plan')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels, a title and a note', () => {
    week({
      title: 'Next week',
      note: '5-hour sessions',
      labels: { stack: 'Backlog', auto: 'Automatic' },
    });
    expect(screen.getByRole('region', { name: 'Next week' })).toBeInTheDocument();
    expect(screen.getByText('5-hour sessions')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Backlog' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Automatic' })).toBeInTheDocument();
  });
});
