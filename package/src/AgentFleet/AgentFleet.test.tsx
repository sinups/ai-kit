import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { AgentFleetAgent } from './agent-fleet';
import { AgentFleet } from './AgentFleet';

const FLEET: AgentFleetAgent[] = [
  {
    id: 'launch',
    kind: 'agent',
    title: 'Launch lead',
    model: 'Opus 5.5',
    description: 'Launch the new pricing page by Friday',
    status: 'running',
    cost: 0.4,
    children: [
      {
        id: 'researcher',
        kind: 'agent',
        title: 'Researcher',
        model: 'Sonnet 5.5',
        description: 'Compare five competitors',
        status: 'completed',
        cost: 0.31,
      },
      {
        id: 'writer',
        kind: 'agent',
        title: 'Writer',
        model: 'Sonnet 5.5',
        description: 'Write the copy',
        status: 'running',
        cost: 0.18,
      },
    ],
  },
  {
    id: 'support',
    kind: 'agent',
    title: 'Support lead',
    model: 'Sonnet 5.5',
    description: 'Answer the open tickets',
    status: 'running',
    cost: 0.2,
    children: [
      {
        id: 'triage',
        kind: 'agent',
        title: 'Triage',
        description: 'Sort the tickets',
        status: 'running',
      },
      {
        id: 'billing',
        kind: 'agent',
        title: 'Billing',
        description: 'Reply about invoices',
        status: 'failed',
        error: 'Mailbox locked',
      },
    ],
  },
  {
    id: 'market',
    kind: 'agent',
    title: 'Market analyst',
    description: 'Write the weekly report',
    status: 'completed',
    children: [],
  },
];

const needsAttention = (task: { id: string }) => task.id === 'writer';

describe('AgentFleet', () => {
  it('renders a card per lead agent and opens the first tree by default', () => {
    render(<AgentFleet agents={FLEET} needsAttention={needsAttention} />);
    const cards = screen
      .getAllByRole('button', { expanded: false })
      .concat(screen.getAllByRole('button', { expanded: true }));
    expect(cards.filter((card) => card.hasAttribute('data-agent-fleet-card'))).toHaveLength(3);
    expect(screen.getByRole('region', { name: 'Sub-agents of Launch lead' })).toBeInTheDocument();
    expect(screen.getByRole('tree', { name: 'Sub-agents of Launch lead' })).toBeInTheDocument();
    expect(screen.getByText('Researcher')).toBeInTheDocument();
  });

  it('shows the most urgent phrase, the branch cost and the fleet totals', () => {
    render(<AgentFleet agents={FLEET} needsAttention={needsAttention} />);
    expect(screen.getAllByText('1 needs you').length).toBeGreaterThan(0);
    expect(screen.getByText('1 failed')).toBeInTheDocument();
    expect(screen.getByText('No sub-agents')).toBeInTheDocument();
    expect(screen.getByText('$0.89')).toBeInTheDocument();
    expect(screen.getByText('3 agents / 4 sub-agents')).toBeInTheDocument();
    expect(screen.getByText('3 running')).toBeInTheDocument();
    expect(screen.getByText('$1.09')).toBeInTheDocument();
  });

  it('keeps the status word on a lead card that steps back', () => {
    render(<AgentFleet agents={FLEET} needsAttention={needsAttention} />);
    const support = screen.getByRole('button', { name: /Support lead/ });
    expect(support).toHaveAttribute('data-dimmed');
    expect(support).toHaveTextContent('Running');
  });

  it('opens another agent on click and folds it on a second click', async () => {
    const onOpenChange = jest.fn();
    render(<AgentFleet agents={FLEET} onOpenChange={onOpenChange} />);
    const support = screen.getByRole('button', { name: /Support lead/ });
    await userEvent.click(support);
    expect(onOpenChange).toHaveBeenLastCalledWith('support');
    expect(support).toHaveAttribute('aria-expanded', 'true');
    expect(support).toHaveAttribute('aria-controls');
    expect(screen.getByRole('tree', { name: 'Sub-agents of Support lead' })).toBeInTheDocument();
    await userEvent.click(support);
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
  });

  it('follows a controlled open id', () => {
    const { rerender } = render(<AgentFleet agents={FLEET} openId={null} />);
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
    rerender(<AgentFleet agents={FLEET} openId="support" />);
    expect(screen.getByRole('tree', { name: 'Sub-agents of Support lead' })).toBeInTheDocument();
  });

  it('moves between cards with arrows, Home and End and toggles with Enter and Space', async () => {
    const onOpenChange = jest.fn();
    render(<AgentFleet agents={FLEET} defaultOpenId={null} onOpenChange={onOpenChange} />);
    const launch = screen.getByRole('button', { name: /Launch lead/ });
    launch.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /Support lead/ })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: /Market analyst/ })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(launch).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onOpenChange).toHaveBeenLastCalledWith('launch');
    await userEvent.keyboard(' ');
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
  });

  it('reports the sub-agent chosen in the tree with its lead', async () => {
    const onSelect = jest.fn();
    render(<AgentFleet agents={FLEET} onSelect={onSelect} />);
    await userEvent.click(screen.getByText('Researcher'));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'researcher', model: 'Sonnet 5.5' }),
      expect.objectContaining({ id: 'launch' })
    );
  });

  it('marks a lead agent that needs a person', () => {
    render(<AgentFleet agents={FLEET} needsAttention={(task) => task.id === 'support'} />);
    const support = screen.getByRole('button', { name: /Support lead/ });
    expect(support).toHaveAttribute('data-status', 'attention');
    expect(support).toHaveTextContent('Needs you');
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<AgentFleet agents={[]} loading />);
    expect(screen.getByRole('group', { name: 'Loading agents' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    rerender(<AgentFleet agents={[]} />);
    expect(screen.getByText('No agents running')).toBeInTheDocument();
    rerender(<AgentFleet agents={[]} error="Could not load the fleet" onRetry={onRetry} />);
    expect(screen.getByText('Could not load the fleet')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes custom labels, title and cost format', () => {
    render(
      <AgentFleet
        agents={FLEET}
        title="Launch week"
        formatCost={(amount) => `${Math.round(amount * 100)} cr`}
        labels={{ subAgentsOf: (name) => `Helpers of ${name}` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Launch week' })).toBeInTheDocument();
    expect(screen.getByRole('tree', { name: 'Helpers of Launch lead' })).toBeInTheDocument();
    expect(screen.getByText('109 cr')).toBeInTheDocument();
  });
});
