import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { within } from '@testing-library/react';
import type { Handoff, HandoffAgent } from './handoff-trail';
import { HandoffTrail } from './HandoffTrail';

const AGENTS: HandoffAgent[] = [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Opus 5.5',
    cost: 1.27,
    status: 'working',
    description: 'Finds the sources and decides the angle.',
    task: { title: 'Reply to churned team', note: 'Reading sources' },
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'GPT-5',
    cost: 0.57,
    queue: [{ title: 'Changelog v2' }, { title: 'Pricing FAQ' }, { title: 'Onboarding email' }],
  },
  { id: 'reviewer', name: 'Reviewer', model: 'Gemini Pro' },
];

const HANDOFFS: Handoff[] = [
  {
    id: 'macro',
    from: 'researcher',
    to: 'writer',
    title: 'Support macro for refunds',
    note: 'Looks good',
    items: [
      { id: 'replies', label: '50 good replies', kind: 'source' },
      { id: 'policy', label: 'refund-policy.md', kind: 'file' },
      {
        id: 'edge',
        label: '2 edge cases',
        kind: 'fact',
        lost: true,
        reason: 'Over the context budget',
      },
    ],
  },
  {
    id: 'notes',
    from: 'writer',
    to: 'reviewer',
    title: 'API release notes',
    status: 'running',
    items: [{ id: 'draft', label: 'Draft v2', kind: 'note' }],
  },
];

describe('HandoffTrail', () => {
  it('renders the agents in order with model, cost, status and what they hold', () => {
    render(<HandoffTrail agents={AGENTS} handoffs={HANDOFFS} />);
    const cards = screen.getAllByRole('article');
    expect(
      cards.map(
        (card) =>
          card.getAttribute('aria-labelledby') &&
          within(card).getAllByText(/Researcher|Writer|Reviewer/)[0].textContent
      )
    ).toEqual(['Researcher', 'Writer', 'Reviewer']);
    expect(within(cards[0]).getByText('Opus 5.5')).toBeInTheDocument();
    expect(within(cards[0]).getByText('$1.27')).toBeInTheDocument();
    expect(within(cards[0]).getByText('Working')).toBeInTheDocument();
    expect(within(cards[0]).getByText('Reading sources')).toBeInTheDocument();
    expect(within(cards[1]).getByText('Up next')).toBeInTheDocument();
    expect(within(cards[1]).getByText('Changelog v2')).toBeInTheDocument();
    expect(within(cards[1]).getByText('+2')).toBeInTheDocument();
    expect(within(cards[1]).getByText('Idle')).toBeInTheDocument();
    expect(within(cards[2]).getByText('Ready for a task')).toBeInTheDocument();
  });

  it('puts each handoff in the column between its agents and shows what went along', () => {
    render(<HandoffTrail agents={AGENTS} handoffs={HANDOFFS} />);
    const first = screen.getByRole('region', { name: 'Handed from Researcher to Writer' });
    const second = screen.getByRole('region', { name: 'Handed from Writer to Reviewer' });
    expect(within(first).getByText('Support macro for refunds')).toBeInTheDocument();
    expect(within(first).getByText('50 good replies, refund-policy.md')).toBeInTheDocument();
    expect(within(first).getByText('Looks good')).toBeInTheDocument();
    expect(within(first).getByText('1 dropped')).toBeInTheDocument();
    expect(within(second).getByText('With Reviewer')).toBeInTheDocument();
  });

  it('announces a summary politely', () => {
    render(<HandoffTrail agents={AGENTS} handoffs={HANDOFFS} />);
    expect(screen.getByRole('status')).toHaveTextContent('3 agents, 2 handoffs, 1 item dropped');
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('opens a card to list the context and the reason of a lost item', async () => {
    const onExpandedChange = jest.fn();
    const onRestore = jest.fn();
    render(
      <HandoffTrail
        agents={AGENTS}
        handoffs={HANDOFFS}
        onExpandedChange={onExpandedChange}
        onRestore={onRestore}
      />
    );
    const card = screen.getByRole('button', {
      name: 'Support macro for refunds, Looks good, 3 items, 1 dropped',
    });
    expect(card).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(card);
    expect(card).toHaveAttribute('aria-expanded', 'true');
    expect(onExpandedChange).toHaveBeenLastCalledWith(['macro']);

    const list = screen.getByRole('list', { name: 'Context passed' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    const lost = within(list).getByRole('button', { name: '2 edge cases, dropped' });
    expect(lost).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(lost);
    expect(lost).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Over the context budget')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add back' }));
    expect(onRestore).toHaveBeenCalledWith(HANDOFFS[0], HANDOFFS[0].items[2]);
  });

  it('toggles with the keyboard and follows controlled ids', async () => {
    function Controlled() {
      const [ids, setIds] = React.useState<string[]>(['notes']);
      return (
        <>
          <button type="button" onClick={() => setIds(['macro'])}>
            Open macro
          </button>
          <HandoffTrail agents={AGENTS} handoffs={HANDOFFS} expandedIds={ids} />
        </>
      );
    }
    render(<Controlled />);
    const notes = screen.getByRole('button', { name: /API release notes/ });
    expect(notes).toHaveAttribute('aria-expanded', 'true');
    const macro = screen.getByRole('button', { name: /Support macro/ });
    macro.focus();
    await userEvent.keyboard('{Enter}');
    expect(macro).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Open macro' }));
    expect(macro).toHaveAttribute('aria-expanded', 'true');
    expect(notes).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the reason closed and Add back out without onRestore', async () => {
    render(<HandoffTrail agents={AGENTS} handoffs={HANDOFFS} defaultExpandedIds={['macro']} />);
    await userEvent.click(screen.getByRole('button', { name: '2 edge cases, dropped' }));
    expect(screen.queryByRole('button', { name: 'Add back' })).not.toBeInTheDocument();
  });

  it('marks a column without handoffs and a handoff without context', () => {
    render(
      <HandoffTrail
        agents={AGENTS}
        handoffs={[{ id: 'bare', from: 'researcher', to: 'writer', title: 'Bare task', items: [] }]}
      />
    );
    expect(screen.getByText('Nothing handed over yet')).toBeInTheDocument();
    expect(screen.getAllByText('No context passed').length).toBeGreaterThan(0);
    expect(screen.getByText('Received')).toBeInTheDocument();
  });

  it('marks handoffs that arrive after mount as new', async () => {
    const next: Handoff = {
      id: 'faq',
      from: 'researcher',
      to: 'writer',
      title: 'Pricing FAQ',
      items: [],
    };
    function Growing() {
      const [list, setList] = React.useState(HANDOFFS);
      return (
        <>
          <button type="button" onClick={() => setList([next, ...HANDOFFS])}>
            Hand on
          </button>
          <HandoffTrail agents={AGENTS} handoffs={list} />
        </>
      );
    }
    render(<Growing />);
    await userEvent.click(screen.getByRole('button', { name: 'Hand on' }));
    expect(screen.getByText('Pricing FAQ').closest('li')).toHaveAttribute('data-new');
    expect(screen.getByText('Support macro for refunds').closest('li')).not.toHaveAttribute(
      'data-new'
    );
  });

  it('keeps the handoffs that come with the end of loading still', () => {
    const { rerender } = render(<HandoffTrail agents={AGENTS} loading />);
    rerender(<HandoffTrail agents={AGENTS} handoffs={HANDOFFS} />);
    expect(screen.getByText('Support macro for refunds').closest('li')).not.toHaveAttribute(
      'data-new'
    );
  });

  it('moves focus to the card once Add back restores the item', async () => {
    function Restoring() {
      const [list, setList] = React.useState(HANDOFFS);
      return (
        <HandoffTrail
          agents={AGENTS}
          handoffs={list}
          defaultExpandedIds={['macro']}
          onRestore={(handoff, item) =>
            setList((current) =>
              current.map((entry) =>
                entry.id === handoff.id
                  ? {
                      ...entry,
                      items: entry.items.map((it) =>
                        it.id === item.id ? { ...it, lost: false } : it
                      ),
                    }
                  : entry
              )
            )
          }
        />
      );
    }
    render(<Restoring />);
    await userEvent.click(screen.getByRole('button', { name: '2 edge cases, dropped' }));
    const addBack = screen.getByRole('button', { name: 'Add back' });
    addBack.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('button', { name: 'Add back' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Support macro for refunds/ })).toHaveFocus();
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<HandoffTrail agents={[]} loading />);
    expect(screen.getByRole('group', { name: 'Loading the relay' })).toHaveAttribute('aria-busy');
    rerender(<HandoffTrail agents={[]} />);
    expect(screen.getByText('No agents in this relay')).toBeInTheDocument();
    rerender(<HandoffTrail agents={AGENTS} error="Could not load the relay." onRetry={onRetry} />);
    expect(screen.getByText('Could not load the relay.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels and a cost format', () => {
    render(
      <HandoffTrail
        agents={AGENTS}
        handoffs={HANDOFFS}
        formatCost={(amount) => `${amount.toFixed(1)} €`}
        labels={{ statusWorking: 'Arbeitet', handedFrom: (from, to) => `${from} an ${to}` }}
      />
    );
    expect(screen.getByText('Arbeitet')).toBeInTheDocument();
    expect(screen.getByText('1.3 €')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Researcher an Writer' })).toBeInTheDocument();
  });
});
