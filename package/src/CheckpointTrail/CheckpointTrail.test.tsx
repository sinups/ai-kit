import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { Checkpoint } from './checkpoint-trail';
import { CheckpointTrail } from './CheckpointTrail';

const CHECKPOINTS: Checkpoint[] = [
  { id: 'a', title: 'Read the brief', at: 9_000, cost: 0.02 },
  { id: 'b', title: 'Scaffolded the pricing page', at: 30_000, files: 4, cost: 0.1 },
  { id: 'c', title: 'Wrote the plan copy', at: 47_000, files: 1, cost: 0.04 },
  { id: 'd', title: 'Tests failing', at: 88_000, status: 'stopped' },
  { id: 'e', title: 'Switched to Stripe Elements', parentId: 'b', at: 126_000, files: 3 },
  { id: 'f', title: 'Opened the pull request', at: 141_000, status: 'failed', cost: 0.08 },
];

function rowsOf() {
  return screen.getAllByRole('listitem');
}

function spoken(element: HTMLElement) {
  const copy = element.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove());
  return copy.textContent ?? '';
}

describe('CheckpointTrail', () => {
  it('renders the header with the task and the summary', () => {
    render(<CheckpointTrail checkpoints={CHECKPOINTS} task="Ship the pricing page" />);
    expect(screen.getByRole('region', { name: 'Checkpoints' })).toBeInTheDocument();
    expect(screen.getByText('Ship the pricing page')).toBeInTheDocument();
    const summary = screen.getByText(/6 checkpoints/);
    expect(summary).toHaveAttribute('aria-live', 'polite');
    expect(summary).toHaveTextContent('6 checkpoints · , 2 attempts · , total cost $0.24');
  });

  it('reads every row from text inside it, not from aria-label', () => {
    render(<CheckpointTrail checkpoints={CHECKPOINTS} onRewind={() => undefined} />);
    for (const row of rowsOf()) {
      expect(row).not.toHaveAttribute('aria-label');
    }
    expect(spoken(rowsOf()[1])).toBe(
      'Scaffolded the pricing page, 4 files, 0:30 – press Enter to rewind here'
    );
    expect(spoken(rowsOf()[5])).toBe('Opened the pull request, Attempt 2, Failed, current, 2:21');
  });

  it('marks the head, the attempt left behind and the statuses', () => {
    render(<CheckpointTrail checkpoints={CHECKPOINTS} />);
    const rows = rowsOf();
    expect(rows).toHaveLength(6);
    expect(rows[5]).toHaveAttribute('aria-current', 'step');
    expect(rows[5]).toHaveAttribute('data-head');
    expect(rows[2]).not.toHaveAttribute('data-live');
    expect(spoken(rows[2])).toMatch(/left behind/);
    expect(spoken(rows[3])).toMatch(/Tests failing, Stopped, left behind/);
    expect(spoken(rows[4])).toMatch(/Switched to Stripe Elements, Attempt 2/);
    expect(spoken(rows[5])).toMatch(/Failed, current/);
    expect(screen.getByText('Attempt 2')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('Stopped')).toBeInTheDocument();
    expect(screen.getByText('4 files')).toBeInTheDocument();
    expect(screen.getByText('0:09')).toBeInTheDocument();
  });

  it('is read-only without onRewind', () => {
    render(<CheckpointTrail checkpoints={CHECKPOINTS} />);
    expect(screen.queryByText('Rewind')).not.toBeInTheDocument();
    expect(rowsOf()[0]).not.toHaveAttribute('tabindex');
  });

  it('rewinds from the button and never offers it on the head', async () => {
    const onRewind = jest.fn();
    render(<CheckpointTrail checkpoints={CHECKPOINTS} onRewind={onRewind} />);
    expect(screen.getAllByText('Rewind')).toHaveLength(5);
    const button = screen.getAllByText('Rewind')[1].closest('button')!;
    await userEvent.click(button);
    expect(onRewind).toHaveBeenCalledWith(CHECKPOINTS[1]);
    expect(button).not.toHaveFocus();
    expect(document.activeElement).toBe(button.closest('li'));
    expect(button.closest('li')).toHaveAttribute('tabindex', '0');
  });

  it('moves with the arrow keys from one tab stop and rewinds with Enter', async () => {
    const onRewind = jest.fn();
    render(<CheckpointTrail checkpoints={CHECKPOINTS} onRewind={onRewind} />);
    const rows = rowsOf();
    expect(rows.filter((row) => row.getAttribute('tabindex') === '0')).toEqual([rows[5]]);
    await userEvent.tab();
    expect(rows[5]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onRewind).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowUp}');
    expect(rows[4]).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(rows[0]).toHaveFocus();
    expect(rows[0]).toHaveAttribute('tabindex', '0');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onRewind).toHaveBeenCalledWith(CHECKPOINTS[1]);
    await userEvent.keyboard('{End} ');
    expect(rows[5]).toHaveFocus();
    expect(onRewind).toHaveBeenCalledTimes(1);
  });

  it('respects canRewind', () => {
    render(
      <CheckpointTrail
        checkpoints={CHECKPOINTS}
        onRewind={() => undefined}
        canRewind={(checkpoint) => checkpoint.id === 'a'}
      />
    );
    expect(screen.getAllByText('Rewind')).toHaveLength(1);
    expect(spoken(rowsOf()[1])).not.toMatch(/press Enter/);
  });

  it('shimmers the title of the checkpoint in progress', () => {
    render(
      <CheckpointTrail
        checkpoints={[
          ...CHECKPOINTS.slice(0, 2),
          { id: 'r', title: 'Writing tests', status: 'running' },
        ]}
        onRewind={() => undefined}
      />
    );
    const running = rowsOf()[2];
    expect(running).toHaveAttribute('data-status', 'running');
    expect(spoken(running)).toMatch(/Writing tests, in progress, current/);
    expect(screen.getAllByText('Rewind')).toHaveLength(2);
  });

  it('marks checkpoints added after the first render as new', async () => {
    function Growing() {
      const [count, setCount] = React.useState(2);
      return (
        <>
          <button type="button" onClick={() => setCount(3)}>
            Add
          </button>
          <CheckpointTrail checkpoints={CHECKPOINTS.slice(0, count)} />
        </>
      );
    }
    render(<Growing />);
    expect(rowsOf()[1]).not.toHaveAttribute('data-new');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(rowsOf()[1]).not.toHaveAttribute('data-new');
    expect(rowsOf()[2]).toHaveAttribute('data-new');
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<CheckpointTrail checkpoints={[]} loading />);
    expect(screen.getByRole('list', { name: 'Loading checkpoints' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    rerender(<CheckpointTrail checkpoints={[]} />);
    expect(screen.getByText('No checkpoints yet')).toBeInTheDocument();
    expect(screen.queryByText(/checkpoints ·/)).not.toBeInTheDocument();
    rerender(<CheckpointTrail checkpoints={[]} error="Could not load the run" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the run')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels, a title and formatters', () => {
    render(
      <CheckpointTrail
        checkpoints={CHECKPOINTS.slice(0, 2)}
        title="Run history"
        formatTime={(ms) => `${ms / 1000}s`}
        formatCost={(amount) => `€${amount}`}
        labels={{ checkpoints: (count) => `${count} points`, files: (count) => `${count} f` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Run history' })).toBeInTheDocument();
    expect(screen.getByText(/2 points/)).toHaveTextContent('€0.12');
    expect(screen.getByText('4 f')).toBeInTheDocument();
    expect(screen.getByText('30s')).toBeInTheDocument();
  });
});
