import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, waitFor } from '@testing-library/react';
import type { ChangeLedgerEntry } from './change-ledger';
import { ChangeLedger } from './ChangeLedger';

const NOW = new Date('2026-12-04T12:00:00Z').getTime();

const ENTRIES: ChangeLedgerEntry[] = [
  {
    id: 'merge',
    action: 'Merged PR 482',
    target: 'Pricing page v2',
    system: 'GitHub',
    at: NOW - 180_000,
    change: ['pricing-v2', 'main'],
  },
  {
    id: 'deploy',
    action: 'Deployed',
    target: 'affectui.com',
    system: 'Vercel',
    at: NOW - 120_000,
    change: ['build 481', 'build 483 in production'],
    dependsOn: ['merge'],
  },
  {
    id: 'coupon',
    action: 'Created coupon',
    target: 'LAUNCH20',
    system: 'Stripe',
    at: NOW - 60_000,
    detail: '20% off the first year',
  },
  {
    id: 'email',
    action: 'Sent email',
    target: '3,812 customers',
    system: 'HubSpot',
    at: NOW - 10_000,
    reversible: false,
    dependsOn: ['coupon'],
  },
];

function rows() {
  return screen.getAllByRole('listitem');
}

function row(id: string) {
  const index = ['email', 'coupon', 'deploy', 'merge'].indexOf(id);
  return rows()[index];
}

describe('ChangeLedger', () => {
  it('lists the changes newest first under a labelled heading with a summary', () => {
    render(<ChangeLedger entries={ENTRIES} now={NOW} agent="Launch agent" />);
    const list = screen.getByRole('list', { name: 'Ledger' });
    expect(list).toBeInTheDocument();
    expect(rows().map((item) => item.querySelector('[title]')?.getAttribute('title'))).toEqual([
      'Sent email 3,812 customers',
      'Created coupon LAUNCH20',
      'Deployed affectui.com',
      'Merged PR 482 Pricing page v2',
    ]);
    expect(screen.getByText('Launch agent')).toBeInTheDocument();
    expect(screen.getByText('changes', { exact: false })).toHaveTextContent('4 changes');
    expect(row('deploy')).toHaveTextContent('build 481 to build 483 in production');
    expect(row('deploy')).toHaveTextContent('2m ago · Vercel');
  });

  it('offers Undo only when onUndo is passed and never on a change that cannot be undone', () => {
    const { rerender } = render(<ChangeLedger entries={ENTRIES} now={NOW} />);
    expect(screen.queryByRole('button', { name: /Undo/ })).not.toBeInTheDocument();

    rerender(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={jest.fn()} />);
    expect(screen.getAllByRole('button', { name: /^Undo/ })).toHaveLength(3);
    expect(row('email').querySelector('button')).toBeNull();
    expect(
      screen.getByRole('button', {
        name: 'Undo: Merged PR 482 Pricing page v2, and 1 change that builds on it',
      })
    ).toBeInTheDocument();
  });

  it('pointing at Undo marks what goes with it and what cannot be undone', async () => {
    render(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={jest.fn()} />);
    const undoMerge = screen.getByRole('button', { name: /^Undo: Merged PR/ });

    await userEvent.hover(undoMerge);
    expect(row('merge')).toHaveAttribute('data-preview');
    expect(row('deploy')).toHaveAttribute('data-chain', 'also');
    expect(row('deploy')).toHaveTextContent('Also undone');

    await userEvent.unhover(undoMerge);
    expect(row('deploy')).not.toHaveAttribute('data-chain');

    fireEvent.focus(screen.getByRole('button', { name: /^Undo: Created coupon/ }));
    expect(row('email')).toHaveAttribute('data-chain', 'kept');
    expect(row('email')).toHaveTextContent("Can't undo");
  });

  it('lights up a chain from pointAt for a walkthrough', () => {
    render(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={jest.fn()} pointAt="merge" />);
    expect(row('merge')).toHaveAttribute('data-preview');
    expect(row('deploy')).toHaveAttribute('data-chain', 'also');
  });

  it('undoes the change with its dependents, then redoes it, keeping focus on the button', async () => {
    const onUndo = jest.fn();
    const onRedo = jest.fn();
    const onUndoneChange = jest.fn();
    render(
      <ChangeLedger
        entries={ENTRIES}
        now={NOW}
        onUndo={onUndo}
        onRedo={onRedo}
        onUndoneChange={onUndoneChange}
      />
    );

    const button = screen.getByRole('button', { name: /^Undo: Merged PR/ });
    await userEvent.click(button);
    expect(onUndo).toHaveBeenCalledWith(['merge', 'deploy']);
    await waitFor(() => expect(row('merge')).toHaveAttribute('data-undone'));
    expect(row('deploy')).toHaveAttribute('data-undone');
    expect(row('deploy')).toHaveTextContent('Undone');
    expect(onUndoneChange).toHaveBeenLastCalledWith(['merge', 'deploy']);
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent('4 changes, 2 undone');
    expect(button).toHaveAccessibleName('Redo: Merged PR 482 Pricing page v2');
    expect(button).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Redo: Deployed affectui.com' }));
    expect(onRedo).toHaveBeenCalledWith(['merge', 'deploy']);
    await waitFor(() => expect(row('merge')).not.toHaveAttribute('data-undone'));
    expect(onUndoneChange).toHaveBeenLastCalledWith([]);
  });

  it('keeps the pending button enabled and busy so focus stays on it', async () => {
    let finish: () => void = () => undefined;
    const onUndo = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    render(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={onUndo} onRedo={jest.fn()} />);
    const button = screen.getByRole('button', { name: /^Undo: Created coupon/ });

    await userEvent.click(button);
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onUndo).toHaveBeenCalledTimes(1);

    await act(async () => finish());
    await waitFor(() => expect(row('coupon')).toHaveAttribute('data-undone'));
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button).toHaveFocus();
  });

  it('follows the controlled undone ids and does not change them by itself', async () => {
    const onUndo = jest.fn();
    render(
      <ChangeLedger
        entries={ENTRIES}
        now={NOW}
        undone={['coupon']}
        onUndo={onUndo}
        onRedo={jest.fn()}
      />
    );
    expect(row('coupon')).toHaveAttribute('data-undone');

    await userEvent.click(screen.getByRole('button', { name: /^Undo: Deployed/ }));
    expect(onUndo).toHaveBeenCalledWith(['deploy']);
    expect(row('deploy')).not.toHaveAttribute('data-undone');
  });

  it('reads the summary with the separator from labels', () => {
    render(
      <ChangeLedger
        entries={ENTRIES}
        now={NOW}
        defaultUndone={['coupon']}
        labels={{
          changes: (count) => `${count}件の変更`,
          undoneCount: (count) => `${count}件を取り消し`,
          summarySeparator: '、',
        }}
      />
    );
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent(
      '4件の変更、1件を取り消し'
    );
  });

  it('keeps the row and shows the error when undo fails', async () => {
    const onUndo = jest.fn().mockRejectedValue(new Error('Stripe is not reachable'));
    render(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={onUndo} />);

    await userEvent.click(screen.getByRole('button', { name: /^Undo: Created coupon/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Stripe is not reachable');
    expect(row('coupon')).not.toHaveAttribute('data-undone');
    expect(row('email')).not.toHaveAttribute('data-chain');
  });

  it('marks the chain only for a mouse pointer, not for a tap', async () => {
    render(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={jest.fn()} />);
    const undoMerge = screen.getByRole('button', { name: /^Undo: Merged PR/ });

    await userEvent.pointer({ keys: '[TouchA>]', target: undoMerge });
    expect(row('deploy')).not.toHaveAttribute('data-chain');
    await userEvent.pointer({ keys: '[/TouchA]', target: undoMerge });

    await userEvent.hover(undoMerge);
    expect(row('deploy')).toHaveAttribute('data-chain', 'also');
  });

  it('fits the strike cascade of a long chain into 140ms', async () => {
    const chain: ChangeLedgerEntry[] = Array.from({ length: 6 }, (_, index) => ({
      id: `c${index}`,
      action: `Step ${index}`,
      system: 'GitHub',
      at: NOW - (6 - index) * 1000,
      dependsOn: index > 0 ? [`c${index - 1}`] : undefined,
    }));
    render(<ChangeLedger entries={chain} now={NOW} onUndo={jest.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /^Undo: Step 0/ }));
    await waitFor(() => expect(rows()[0]).toHaveAttribute('data-undone'));
    const delays = rows().map((item) =>
      parseFloat(item.style.getPropertyValue('--change-ledger-delay'))
    );
    expect(Math.max(...delays)).toBeLessThanOrEqual(140);
    expect(Math.min(...delays)).toBe(0);
  });

  it('moves focus to the row when an undone change has no Redo', async () => {
    render(<ChangeLedger entries={ENTRIES} now={NOW} onUndo={jest.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /^Undo: Created coupon/ }));
    await waitFor(() => expect(row('coupon')).toHaveFocus());
    expect(row('coupon').querySelector('button')).toBeNull();
  });

  it('marks the rows of the first render and animates only the ones that arrive later', () => {
    const { rerender } = render(<ChangeLedger entries={ENTRIES.slice(0, 2)} now={NOW} />);
    expect(rows().every((item) => item.hasAttribute('data-initial'))).toBe(true);

    rerender(
      <>
        <ChangeLedger entries={ENTRIES} now={NOW} />
      </>
    );
    expect(row('email')).not.toHaveAttribute('data-initial');
    expect(row('merge')).toHaveAttribute('data-initial');
  });

  it('shows loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ChangeLedger entries={[]} loading />);
    expect(screen.getByRole('list', { name: 'Loading changes' })).toHaveAttribute(
      'aria-busy',
      'true'
    );

    rerender(<ChangeLedger entries={[]} error="Could not load the ledger" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the ledger')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<ChangeLedger entries={[]} />);
    expect(screen.getByText('No changes yet')).toBeInTheDocument();
  });

  it('formats the time with formatTime and translates the labels', () => {
    render(
      <ChangeLedger
        entries={ENTRIES.slice(2, 3)}
        now={NOW}
        formatTime={(at, now) => `${Math.round((now.getTime() - at.getTime()) / 1000)}s`}
        labels={{ title: 'Journal', changes: (count) => `${count} modifications` }}
      />
    );
    expect(screen.getByRole('list', { name: 'Journal' })).toBeInTheDocument();
    expect(screen.getByText('modifications', { exact: false })).toHaveTextContent(
      '1 modifications'
    );
    expect(rows()[0]).toHaveTextContent('60s');
  });

  it('never hands a bad date to formatTime', () => {
    const formatTime = jest.fn(() => 'formatted');
    render(
      <ChangeLedger
        entries={[{ ...ENTRIES[2], at: 'not a date' }]}
        now={NOW}
        formatTime={formatTime}
      />
    );
    expect(formatTime).not.toHaveBeenCalled();
    expect(rows()[0]).not.toHaveTextContent('formatted');
  });

  it('refreshes relative times without a now prop', () => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
    try {
      render(<ChangeLedger entries={ENTRIES.slice(2, 3)} />);
      expect(rows()[0]).toHaveTextContent('1m ago');
      act(() => {
        jest.setSystemTime(NOW + 60_000);
        jest.advanceTimersByTime(30_000);
      });
      expect(rows()[0]).toHaveTextContent('2m ago');
    } finally {
      jest.useRealTimers();
    }
  });
});
