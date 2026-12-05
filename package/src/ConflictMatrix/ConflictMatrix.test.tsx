import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { ConflictAgent, ConflictFile } from './conflict-matrix';
import { ConflictMatrix } from './ConflictMatrix';

const AGENTS: ConflictAgent[] = [
  { id: 'checkout', name: 'Checkout', branch: 'fix/flaky-checkout', status: 'done' },
  { id: 'stripe', name: 'Stripe v2', model: { id: 'gpt', name: 'GPT-5' }, status: 'running' },
  { id: 'retries', name: 'Retries', status: 'done' },
];
const DONE = AGENTS.map((agent) => ({ ...agent, status: 'done' as const }));

const FILES: ConflictFile[] = [
  {
    path: 'src/checkout/payment.ts',
    edits: [
      {
        agentId: 'checkout',
        startLine: 40,
        endLine: 64,
        conflict: true,
        approach: 'Waits for the charge',
      },
      {
        agentId: 'stripe',
        startLine: 52,
        endLine: 80,
        conflict: true,
        approach: 'Moves to PaymentIntents',
      },
      {
        agentId: 'retries',
        startLine: 44,
        endLine: 70,
        conflict: true,
        approach: 'Wraps the charge in retries',
      },
    ],
  },
  {
    path: 'src/checkout/receipt.tsx',
    edits: [{ agentId: 'checkout', startLine: 12, endLine: 30 }, { agentId: 'retries' }],
  },
  {
    path: 'tests/checkout.spec.ts',
    edits: [
      { agentId: 'checkout', conflict: true, approach: 'Waits for the payment' },
      { agentId: 'retries', conflict: true },
    ],
  },
];

describe('ConflictMatrix', () => {
  it('shows a row per file and a column per agent', () => {
    render(<ConflictMatrix agents={AGENTS} files={FILES} />);
    expect(screen.getByRole('table', { name: 'Files changed by each agent' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(4);
    expect(
      screen.getByRole('columnheader', { name: /^Stripe v2\s*, Working$/ })
    ).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: /receipt\.tsx/ })).toBeInTheDocument();
  });

  it('describes every cell for screen readers', () => {
    render(<ConflictMatrix agents={AGENTS} files={FILES} />);
    expect(
      screen.getAllByText('Conflict, Lines 52–80 · overlaps Checkout, Retries')[0]
    ).toBeInTheDocument();
    expect(screen.getByText('Changed, Lines 12–30')).toBeInTheDocument();
    expect(screen.getAllByText('Not changed').length).toBeGreaterThan(0);
  });

  it('announces the open conflicts and shows the ways of the first one', () => {
    render(<ConflictMatrix agents={AGENTS} files={FILES} />);
    expect(screen.getByRole('status')).toHaveTextContent('2 conflicts to settle');
    const ways = screen.getByRole('radiogroup', { name: 'Pick a way' });
    expect(ways).toHaveAccessibleDescription('payment.ts · lines 40–80');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByText('Moves to PaymentIntents')).toBeInTheDocument();
  });

  it('opens another conflict from its row button', async () => {
    const onActiveFileChange = jest.fn();
    render(
      <ConflictMatrix agents={AGENTS} files={FILES} onActiveFileChange={onActiveFileChange} />
    );
    const button = screen.getByRole('button', {
      name: 'Show the ways to settle tests/checkout.spec.ts',
    });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(onActiveFileChange).toHaveBeenCalledWith('tests/checkout.spec.ts');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByText('No summary of this change')).toBeInTheDocument();
  });

  it('keeps a way uncontrolled and stays on the settled file', async () => {
    const onResolve = jest.fn();
    render(<ConflictMatrix agents={AGENTS} files={FILES} onResolve={onResolve} />);
    await userEvent.click(screen.getByRole('radio', { name: /Stripe v2/ }));
    expect(onResolve).toHaveBeenCalledWith('src/checkout/payment.ts', 'stripe', {
      'src/checkout/payment.ts': 'stripe',
    });
    expect(screen.getByRole('radiogroup', { name: 'Settled' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Stripe v2/ })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(screen.getByRole('radio', { name: /Stripe v2/ })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('1 conflict to settle');
  });

  it('drops the conflict link once a way is kept', async () => {
    const { container } = render(<ConflictMatrix agents={AGENTS} files={FILES} />);
    const row = () => container.querySelector('tr[data-active]') as HTMLElement;
    expect(row().querySelectorAll('td[data-link]')).toHaveLength(3);
    await userEvent.click(screen.getByRole('radio', { name: /Stripe v2/ }));
    expect(row()).toHaveAttribute('data-state', 'settled');
    expect(row().querySelectorAll('td[data-link]')).toHaveLength(0);
  });

  it('inks the Kept badge darker than its tint', () => {
    render(
      <ConflictMatrix
        agents={AGENTS}
        files={FILES}
        defaultResolutions={{ 'src/checkout/payment.ts': 'stripe' }}
        defaultActiveFile="src/checkout/payment.ts"
      />
    );
    const badge = screen
      .getAllByText('Kept')
      .map((node) => node.closest('[style*="--badge-color"]'))
      .find(Boolean);
    expect(badge).toHaveStyle({
      '--badge-color': 'color-mix(in srgb, var(--ae-success) 72%, var(--ae-fg))',
    });
  });

  it('follows controlled resolutions', async () => {
    const onResolve = jest.fn();
    render(
      <ConflictMatrix
        agents={AGENTS}
        files={FILES}
        resolutions={{ 'src/checkout/payment.ts': 'retries' }}
        activeFile="src/checkout/payment.ts"
        onResolve={onResolve}
      />
    );
    expect(screen.getByRole('radio', { name: /Retries/ })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('radio', { name: /Checkout/ }));
    expect(onResolve).toHaveBeenCalledWith('src/checkout/payment.ts', 'checkout', {
      'src/checkout/payment.ts': 'checkout',
    });
    expect(screen.getByRole('radio', { name: /Retries/ })).toHaveAttribute('aria-checked', 'true');
  });

  it('does not pick in read-only mode', async () => {
    const onResolve = jest.fn();
    render(<ConflictMatrix agents={AGENTS} files={FILES} readOnly onResolve={onResolve} />);
    await userEvent.click(screen.getByRole('radio', { name: /Retries/ }));
    expect(onResolve).not.toHaveBeenCalled();
  });

  it('waits for running agents before Merge', () => {
    render(
      <ConflictMatrix
        agents={AGENTS}
        files={FILES}
        defaultResolutions={{
          'src/checkout/payment.ts': 'stripe',
          'tests/checkout.spec.ts': 'retries',
        }}
        onMerge={jest.fn()}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent('Waiting for 1 agent');
    expect(screen.queryByRole('button', { name: /Merge/ })).not.toBeInTheDocument();
  });

  it('merges with the kept agent of every conflict', async () => {
    const onMerge = jest.fn();
    render(
      <ConflictMatrix
        agents={DONE}
        files={FILES}
        defaultResolutions={{
          'src/checkout/payment.ts': 'stripe',
          'tests/checkout.spec.ts': 'retries',
          'src/checkout/receipt.tsx': 'checkout',
        }}
        onMerge={onMerge}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Merge 3 branches' }));
    expect(onMerge).toHaveBeenCalledWith({
      'src/checkout/payment.ts': 'stripe',
      'tests/checkout.spec.ts': 'retries',
    });
  });

  it('keeps Merge busy while merging', () => {
    render(<ConflictMatrix agents={DONE} files={[FILES[1]]} onMerge={jest.fn()} merging />);
    expect(screen.getByRole('button', { name: /Merge 3 branches/ })).toHaveAttribute(
      'data-loading',
      'true'
    );
  });

  it('says it is watching while there is nothing to settle', () => {
    render(<ConflictMatrix agents={AGENTS} files={[FILES[1]]} />);
    expect(screen.getByText('Watching 3 agents for overlaps')).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('marks a failed agent and leaves it out of the merge', () => {
    render(
      <ConflictMatrix
        agents={[DONE[0], { ...DONE[1], status: 'failed' }]}
        files={[FILES[1]]}
        onMerge={jest.fn()}
      />
    );
    expect(
      screen.getByRole('columnheader', { name: /^Stripe v2\s*, Failed$/ })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Merge 1 branch' })).toBeInTheDocument();
  });

  it('does not keep the way of a failed agent in the merge', async () => {
    const onMerge = jest.fn();
    render(
      <ConflictMatrix
        agents={[DONE[0], DONE[1], { ...DONE[2], status: 'failed' }]}
        files={FILES}
        defaultResolutions={{ [FILES[2].path]: 'retries' }}
        onMerge={onMerge}
      />
    );
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    await userEvent.click(screen.getByRole('radio', { name: /Stripe v2/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Merge 2 branches' }));
    expect(onMerge).toHaveBeenCalledWith({ [FILES[0].path]: 'stripe' });
  });

  it('opens the agent card from the column head by keyboard', async () => {
    render(<ConflictMatrix agents={AGENTS} files={FILES} />);
    const head = screen.getByRole('button', { name: 'Stripe v2' });
    head.focus();
    await userEvent.keyboard('{Enter}');
    expect(head).toHaveAttribute('aria-expanded', 'true');
    expect(await screen.findByText('GPT-5')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(head).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ConflictMatrix agents={AGENTS} files={[]} loading />);
    expect(
      screen.getByRole('status', { name: 'Loading the files of the agents' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    rerender(<ConflictMatrix agents={AGENTS} files={[]} />);
    expect(screen.getByText('No changes yet')).toBeInTheDocument();

    rerender(
      <ConflictMatrix
        agents={AGENTS}
        files={[]}
        error="Could not read the branches"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Could not read the branches')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels and a title', () => {
    render(
      <ConflictMatrix
        agents={AGENTS}
        files={FILES}
        title="Release branches"
        labels={{ pickWay: 'Choose', toSettle: (open) => `${open} left` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Release branches' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Choose' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 left');
  });
});
