import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { ContextCompaction } from './ContextCompaction';
import type { ContextCompactionEntry } from './context-compaction';

const ENTRIES: ContextCompactionEntry[] = [
  { id: 'system', kind: 'system', label: 'System prompt', tokens: 3_200 },
  { id: 'tools', kind: 'tools', label: '14 tools', tokens: 9_800 },
  { id: 'u1', kind: 'user', label: 'The cart total is off by a cent', tokens: 400 },
  { id: 'a1', kind: 'assistant', label: 'Looking at how the cart adds up', tokens: 600 },
  { id: 't1', kind: 'tool', label: 'search_code · cart total', tokens: 6_200 },
  { id: 'f1', kind: 'file', label: 'src/cart/cart.ts', tokens: 18_400 },
];

const FOLDED = Array.from({ length: 10 }, (_, index) => ({
  id: `old-${index}`,
  kind: 'tool' as const,
  label: `read_file · part-${index}.ts`,
  tokens: 10_000,
}));

const WITH_SUMMARY: ContextCompactionEntry[] = [
  ENTRIES[0],
  ENTRIES[1],
  {
    id: 's1',
    kind: 'summary',
    label: 'Summary – bug found and fixed',
    tokens: 3_600,
    folded: FOLDED,
  },
  { id: 't9', kind: 'tool', label: 'run_tests · 48 passed', tokens: 27_400 },
];

function Stepper({ steps }: { steps: React.ComponentProps<typeof ContextCompaction>[] }) {
  const [step, setStep] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setStep((value) => value + 1)}>
        next
      </button>
      <ContextCompaction {...steps[Math.min(step, steps.length - 1)]} />
    </>
  );
}

describe('ContextCompaction', () => {
  it('shows the usage, the threshold and every entry', () => {
    render(
      <ContextCompaction
        entries={ENTRIES}
        limit={200_000}
        title="Fix the cart total"
        model="Claude Sonnet"
      />
    );

    expect(screen.getByRole('region', { name: 'Fix the cart total' })).toBeInTheDocument();
    expect(screen.getByText('Claude Sonnet')).toBeInTheDocument();
    expect(screen.getByText('19%')).toBeInTheDocument();
    const meter = screen.getByRole('meter', { name: 'Context window' });
    expect(meter).toHaveAttribute('aria-valuenow', '38600');
    expect(meter).toHaveAttribute('aria-valuemax', '200000');
    expect(meter).toHaveAttribute('aria-valuetext', '38.6k of 200k tokens');
    expect(screen.getByText('161k left · compacts at 160k')).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Entries in the context' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    expect(
      screen.getByRole('listitem', { name: 'Files, src/cart/cart.ts, 18.4k tokens' })
    ).toBeInTheDocument();
    expect(screen.queryByText('Near the limit')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Compact now' })).not.toBeInTheDocument();
  });

  it('turns amber and says so from the threshold on', () => {
    render(<ContextCompaction entries={ENTRIES} limit={200_000} used={165_000} />);
    expect(screen.getByText('Near the limit')).toBeInTheDocument();
    expect(screen.getByText('83%')).toHaveAttribute('data-over');
  });

  it('marks entries being compacted and keeps Compact now focusable but inert', async () => {
    const user = userEvent.setup({ delay: null });
    const onCompact = jest.fn();
    render(
      <Stepper
        steps={[
          { entries: ENTRIES, limit: 200_000, onCompact },
          { entries: ENTRIES, limit: 200_000, onCompact, compacting: ['u1', 'a1'] },
        ]}
      />
    );
    await user.click(screen.getByRole('button', { name: 'next' }));

    expect(screen.getByText('Compacting 2')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Compacting 2 entries');
    const row = screen.getByRole('listitem', { name: /Looking at how the cart adds up/ });
    expect(row).toHaveAttribute('data-compacting');
    expect(row).toHaveAccessibleName(/being compacted/);
    const button = screen.getByRole('button', { name: 'Compact now' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.click(button);
    expect(onCompact).not.toHaveBeenCalled();
  });

  it('keeps the button busy while onCompact is pending', async () => {
    const user = userEvent.setup({ delay: null });
    let resolve = () => {};
    const onCompact = jest.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        })
    );
    render(<ContextCompaction entries={ENTRIES} limit={200_000} onCompact={onCompact} />);

    const button = screen.getByRole('button', { name: 'Compact now' });
    await user.click(button);
    await user.click(button);
    expect(onCompact).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute('data-loading');
    await act(async () => resolve());
    expect(button).not.toHaveAttribute('data-loading');
  });

  it('shows the legend, or the error in its place', () => {
    const { rerender } = render(
      <ContextCompaction entries={ENTRIES} limit={200_000} onCompact={() => {}} />
    );
    expect(screen.getByText('Agent')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    rerender(
      <ContextCompaction
        entries={ENTRIES}
        limit={200_000}
        onCompact={() => {}}
        error="Compaction failed: the model timed out"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Compaction failed');
    expect(screen.queryByText('Agent')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Compact now' })).toBeEnabled();
  });

  it('is one tab stop that moves with the arrows, Home and End', async () => {
    const user = userEvent.setup({ delay: null });
    render(<ContextCompaction entries={ENTRIES} limit={200_000} />);

    await user.tab();
    const rows = screen.getAllByRole('listitem');
    expect(rows[5]).toHaveFocus();
    expect(rows.filter((row) => row.tabIndex === 0)).toHaveLength(1);

    await user.keyboard('{ArrowUp}');
    expect(rows[4]).toHaveFocus();
    expect(rows[4]).toHaveAttribute('data-active');
    await user.keyboard('{Home}');
    expect(rows[0]).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(rows[0]).toHaveFocus();
    await user.keyboard('{End}');
    expect(rows[5]).toHaveFocus();
    expect(rows[5]).toHaveAttribute('tabindex', '0');
  });

  it('opens the card of a summary on focus and pins it with Enter', async () => {
    const user = userEvent.setup({ delay: null });
    render(<ContextCompaction entries={WITH_SUMMARY} limit={200_000} />);

    const summary = screen.getByRole('listitem', { name: /^Summary, Summary – bug found/ });
    expect(summary).toHaveAccessibleName(/was 100k, 10 entries/);
    expect(screen.queryByText('10 entries in one summary')).not.toBeInTheDocument();

    await user.tab();
    await user.keyboard('{ArrowUp}');
    expect(summary).toHaveFocus();
    expect(await screen.findByText('10 entries in one summary')).toBeInTheDocument();
    expect(screen.getByText('100k → 3.6k')).toBeInTheDocument();
    expect(screen.getByText('read_file · part-7.ts')).toBeInTheDocument();
    expect(screen.queryByText('read_file · part-8.ts')).not.toBeInTheDocument();
    expect(screen.getByText('and 2 more')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByText('10 entries in one summary')).not.toBeInTheDocument();

    await user.keyboard('{Enter}');
    expect(await screen.findByText('10 entries in one summary')).toBeInTheDocument();
  });

  it('closes the card of a summary on a second click while the row keeps focus', async () => {
    const user = userEvent.setup({ delay: null });
    render(<ContextCompaction entries={WITH_SUMMARY} limit={200_000} />);

    const summary = screen.getByRole('listitem', { name: /^Summary, Summary – bug found/ });
    await user.click(summary);
    expect(await screen.findByText('10 entries in one summary')).toBeInTheDocument();

    await user.click(summary);
    await user.unhover(summary);
    expect(summary).toHaveFocus();
    expect(screen.queryByText('10 entries in one summary')).not.toBeInTheDocument();

    await user.hover(summary);
    expect(await screen.findByText('10 entries in one summary')).toBeInTheDocument();
    await user.unhover(summary);
    expect(screen.queryByText('10 entries in one summary')).not.toBeInTheDocument();

    await user.keyboard('{ArrowDown}{ArrowUp}');
    expect(await screen.findByText('10 entries in one summary')).toBeInTheDocument();
  });

  it('keeps a card closed with Enter closed when the pointer passes over the focused row', async () => {
    const user = userEvent.setup({ delay: null });
    render(<ContextCompaction entries={WITH_SUMMARY} limit={200_000} />);

    const summary = screen.getByRole('listitem', { name: /^Summary, Summary – bug found/ });
    await user.tab();
    await user.keyboard('{ArrowUp}');
    expect(await screen.findByText('10 entries in one summary')).toBeInTheDocument();

    await user.keyboard('{Enter}{Enter}');
    expect(screen.queryByText('10 entries in one summary')).not.toBeInTheDocument();

    fireEvent.pointerEnter(summary, { pointerType: 'mouse' });
    fireEvent.pointerLeave(summary, { pointerType: 'mouse' });
    expect(summary).toHaveFocus();
    expect(screen.queryByText('10 entries in one summary')).not.toBeInTheDocument();
  });

  it('does not repeat the kind when the label already names it', () => {
    render(<ContextCompaction entries={ENTRIES} limit={200_000} />);

    expect(
      screen.getByRole('listitem', { name: 'System prompt, 3.2k tokens' })
    ).toBeInTheDocument();
  });

  it('folds entries into a new summary and announces it', () => {
    jest.useFakeTimers();
    const before: ContextCompactionEntry[] = [
      ENTRIES[0],
      ...FOLDED.slice(0, 3).map((entry) => ({ ...entry })),
      ENTRIES[4],
    ];
    const after: ContextCompactionEntry[] = [
      ENTRIES[0],
      {
        id: 's2',
        kind: 'summary',
        label: 'Summary – read three files',
        tokens: 1_200,
        folded: FOLDED.slice(0, 3),
      },
      ENTRIES[4],
    ];
    const { container } = render(
      <Stepper
        steps={[
          { entries: before, limit: 200_000 },
          { entries: after, limit: 200_000 },
        ]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'next' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      '3 entries folded into a summary, 30k → 1.2k'
    );
    expect(container.querySelectorAll('[data-ghost][aria-hidden]')).toHaveLength(3);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    const summary = screen.getByRole('listitem', { name: /^Summary, Summary – read three files/ });
    expect(summary).toHaveAttribute('data-enter');

    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(container.querySelectorAll('[data-ghost]')).toHaveLength(0);
    jest.useRealTimers();
  });

  it('shows the empty and the loading states', () => {
    const { rerender } = render(<ContextCompaction entries={[]} limit={200_000} />);
    expect(screen.getByText('Nothing in the context yet')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();

    rerender(<ContextCompaction entries={ENTRIES} limit={200_000} loading />);
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading the context')).toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Entries in the context' })).not.toBeInTheDocument();
  });

  it('links a hovered row to its slice of the bar', () => {
    const { container } = render(<ContextCompaction entries={ENTRIES} limit={200_000} />);
    const row = screen.getByRole('listitem', { name: /search_code/ });
    fireEvent.pointerEnter(row, { pointerType: 'mouse' });
    expect(screen.getByRole('meter')).toHaveAttribute('data-linked');
    const active = container.querySelectorAll('[data-kind="tool"][data-active]');
    expect(active.length).toBe(2);
    fireEvent.pointerLeave(row, { pointerType: 'mouse' });
    expect(screen.getByRole('meter')).not.toHaveAttribute('data-linked');
  });

  it('takes labels and can drop its card', () => {
    render(
      <ContextCompaction
        entries={ENTRIES}
        limit={200_000}
        withCard={false}
        onCompact={() => {}}
        labels={{ title: 'Kontext', compactNow: 'Jetzt verdichten', left: '{tokens} frei' }}
      />
    );
    expect(screen.getByRole('region', { name: 'Kontext' })).not.toHaveAttribute('data-with-card');
    expect(screen.getByRole('button', { name: 'Jetzt verdichten' })).toBeInTheDocument();
    expect(screen.getByText(/161k frei/)).toBeInTheDocument();
  });

  it('describes what a summary folded for screen readers', () => {
    render(<ContextCompaction entries={WITH_SUMMARY} limit={200_000} />);
    const summary = screen.getByRole('listitem', { name: /^Summary, Summary – bug found/ });
    expect(summary).toHaveAccessibleDescription(/^Tools, read_file · part-0\.ts, 10k tokens; /);
    expect(summary).toHaveAccessibleDescription(/read_file · part-9\.ts, 10k tokens$/);
    expect(summary).not.toHaveAttribute('aria-selected');
  });

  it('does not animate the entries that arrive after loading', () => {
    const { container, rerender } = render(
      <ContextCompaction entries={[]} limit={200_000} loading />
    );
    rerender(<ContextCompaction entries={ENTRIES} limit={200_000} />);
    expect(container.querySelectorAll('[data-enter]')).toHaveLength(0);
    rerender(<ContextCompaction entries={[...ENTRIES, WITH_SUMMARY[3]]} limit={200_000} />);
    expect(container.querySelectorAll('[data-enter]')).toHaveLength(2);
  });
});
