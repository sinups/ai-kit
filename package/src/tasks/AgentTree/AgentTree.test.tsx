import React, { useState } from 'react';
import { within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { createTaskFixtures } from '../fixtures';
import type { BackgroundTask } from '../types';
import { AgentTree } from './AgentTree';

const NOW = new Date('2026-09-17T12:00:00Z').getTime();
const tree = createTaskFixtures(NOW).slice(0, 1);

const mixed: BackgroundTask[] = [
  {
    id: 'lead',
    kind: 'agent',
    title: 'Ship the pricing page',
    status: 'running',
    startedAt: NOW - 60_000,
    children: [
      {
        id: 'copy',
        kind: 'agent',
        title: 'Write the copy for the three plans and every footnote under them',
        status: 'queued',
      },
      {
        id: 'build',
        kind: 'shell',
        title: 'yarn build',
        status: 'failed',
        error: 'Exit code 1: Cannot find module ./plans',
        startedAt: NOW - 30_000,
        endedAt: NOW - 10_000,
      },
      { id: 'deploy', kind: 'remote', title: 'Deploy preview', status: 'cancelled' },
    ],
  },
];

function item(id: string) {
  return screen.getAllByRole('treeitem').find((node) => node.dataset.value === id)!;
}

function row(id: string) {
  return item(id).firstElementChild as HTMLElement;
}

describe('tasks/AgentTree', () => {
  it('renders nested agents expanded with status and last activity', () => {
    render(<AgentTree tasks={tree} selectedId="tests-agent" />);

    expect(screen.getAllByRole('treeitem')).toHaveLength(4);
    expect(screen.getByText('yarn jest src/billing')).toBeInTheDocument();
    expect(screen.getByText('No secrets or injection risks found')).toBeInTheDocument();
    expect(within(row('security-agent')).getAllByText('Completed').length).toBeGreaterThan(0);
    const selected = screen
      .getAllByRole('treeitem')
      .find((node) => node.getAttribute('aria-selected') === 'true');
    expect(selected).toHaveAttribute('data-value', 'tests-agent');
  });

  it('declares the expanded state and the name of every node', async () => {
    render(<AgentTree tasks={tree} />);

    expect(item('review-agent')).toHaveAttribute('aria-expanded', 'true');
    expect(item('security-agent')).not.toHaveAttribute('aria-expanded');
    expect(item('security-agent')).toHaveAccessibleName('Security scan');
    expect(item('security-agent')).toHaveAccessibleDescription(/Completed/);
    expect(item('review-agent')).toHaveAttribute('aria-level', '1');
    expect(item('security-agent')).toHaveAttribute('aria-level', '2');

    const [rootToggle] = screen.getAllByRole('button', { name: 'Collapse' });
    expect(rootToggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(rootToggle);
    expect(item('review-agent')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Expand' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('keeps every count whole so a narrow card drops a count instead of cutting it', () => {
    render(<AgentTree tasks={tree} />);

    const counts = Array.from(row('review-agent').querySelectorAll('span'))
      .filter((span) => span.children.length === 0)
      .map((span) => span.textContent);
    expect(counts).toEqual(expect.arrayContaining(['48.2k tokens', '37 tool uses']));
  });

  it('collapses and expands a node without selecting it', async () => {
    const onSelect = jest.fn();
    render(<AgentTree tasks={tree} onSelect={onSelect} />);

    const [rootToggle] = screen.getAllByRole('button', { name: 'Collapse' });
    expect(rootToggle).toHaveTextContent('2');
    await userEvent.click(rootToggle);
    expect(screen.getAllByRole('treeitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Expand' })).toHaveTextContent('+3');
    expect(onSelect).not.toHaveBeenCalled();
    expect(item(tree[0].id)).toHaveFocus();

    await userEvent.click(screen.getAllByRole('button', { name: 'Expand' })[0]);
    expect(screen.getAllByRole('treeitem')).toHaveLength(4);
    expect(row('tests-agent')).toHaveAttribute('data-enter');
  });

  it('selects on click and with Enter', async () => {
    const onSelect = jest.fn();
    render(<AgentTree tasks={tree} onSelect={onSelect} />);

    await userEvent.click(screen.getByText('Security scan'));
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'security-agent' }));

    const root = screen.getAllByRole('treeitem')[0];
    root.focus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'review-agent' }));
  });

  it('moves with the arrow keys, Home and End, and folds with Left, Right and Space', async () => {
    const onSelect = jest.fn();
    render(<AgentTree tasks={tree} onSelect={onSelect} />);

    item('review-agent').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(item('tests-agent')).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getAllByRole('treeitem')).toHaveLength(4);

    await userEvent.keyboard('{End}');
    expect(item('security-agent')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(item('review-agent')).toHaveFocus();

    await userEvent.keyboard(' ');
    expect(screen.getAllByRole('treeitem')).toHaveLength(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('starts with the nodes of defaultCollapsedIds collapsed', () => {
    render(<AgentTree tasks={tree} defaultCollapsedIds={['tests-agent']} />);

    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
    expect(screen.queryByText('yarn jest src/billing')).not.toBeInTheDocument();
    expect(item('tests-agent')).toHaveAttribute('aria-expanded', 'false');
  });

  it('follows collapsedIds and reports a change without applying it', async () => {
    const onCollapsedChange = jest.fn();
    const { rerender } = render(
      <AgentTree tasks={tree} collapsedIds={[]} onCollapsedChange={onCollapsedChange} />
    );

    await userEvent.click(screen.getAllByRole('button', { name: 'Collapse' })[1]);
    expect(onCollapsedChange).toHaveBeenLastCalledWith(['tests-agent']);
    expect(screen.getAllByRole('treeitem')).toHaveLength(4);

    rerender(
      <AgentTree
        tasks={tree}
        collapsedIds={['tests-agent']}
        onCollapsedChange={onCollapsedChange}
      />
    );
    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
  });

  it('keeps a node collapsed when the tasks change', async () => {
    function Live() {
      const [tasks, setTasks] = useState(tree);
      return (
        <>
          <button
            type="button"
            onClick={() => setTasks(createTaskFixtures(NOW + 5_000).slice(0, 1))}
          >
            tick
          </button>
          <AgentTree tasks={tasks} defaultCollapsedIds={['tests-agent']} />
        </>
      );
    }
    render(<Live />);

    await userEvent.click(screen.getByRole('button', { name: 'tick' }));
    expect(screen.getAllByRole('treeitem')).toHaveLength(3);
  });

  it('shows the failure of a node and marks queued and cancelled nodes as inactive', () => {
    render(<AgentTree tasks={mixed} />);

    expect(screen.getByText('Exit code 1: Cannot find module ./plans')).toBeInTheDocument();
    expect(item('build')).toHaveAccessibleDescription(/Failed.*Exit code 1/);
    expect(row('build')).toHaveAttribute('data-status', 'failed');
    expect(row('copy')).toHaveAttribute('data-inactive');
    expect(row('deploy')).toHaveAttribute('data-inactive');
    expect(row('lead')).not.toHaveAttribute('data-inactive');
    expect(within(row('copy')).getAllByText('Queued').length).toBeGreaterThan(0);
    expect(within(row('deploy')).getAllByText('Cancelled').length).toBeGreaterThan(0);
  });

  it('marks a collapsed node that hides a failed task', () => {
    render(<AgentTree tasks={mixed} defaultCollapsedIds={['lead']} />);

    expect(screen.getByRole('button', { name: 'Expand' })).toHaveAttribute('data-alert');
    expect(screen.getByRole('button', { name: 'Expand' })).toHaveTextContent('+3');
  });

  it('gives a long title a tooltip with the full text', () => {
    render(<AgentTree tasks={mixed} />);

    const title = 'Write the copy for the three plans and every footnote under them';
    expect(screen.getByText(title)).toHaveAttribute('title', title);
  });

  it('says that there are no tasks instead of an empty tree', () => {
    render(<AgentTree tasks={[]} labels={{ emptyTitle: 'Nothing runs' }} />);

    expect(screen.getByText('Nothing runs')).toBeInTheDocument();
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
  });

  it('selects nothing with selectedId={null}', () => {
    render(<AgentTree tasks={tree} selectedId={null} />);

    expect(
      screen
        .getAllByRole('treeitem')
        .filter((node) => node.getAttribute('aria-selected') === 'true')
    ).toHaveLength(0);
  });

  it('takes its words from labels', () => {
    render(
      <AgentTree
        tasks={tree}
        labels={{ subtasks: 'Agents', collapse: 'Fold', statusRunning: 'Working' }}
      />
    );

    expect(screen.getByRole('tree', { name: 'Agents' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Fold' })).toHaveLength(2);
    expect(within(row('review-agent')).getAllByText('Working').length).toBeGreaterThan(0);
  });

  it('shows a task that waits for a person and counts it in the totals', () => {
    render(
      <AgentTree tasks={mixed} title="Agents" needsAttention={(task) => task.id === 'lead'} />
    );

    expect(row('lead')).toHaveAttribute('data-status', 'attention');
    expect(within(row('lead')).getAllByText('Needs you').length).toBeGreaterThan(0);
    const totals = screen.getByRole('status');
    expect(totals).toHaveTextContent('4 tasks');
    expect(totals).toHaveTextContent('1 need you');
    expect(totals).toHaveTextContent('1 failed');
    expect(totals).not.toHaveTextContent('running');
  });

  it('announces the totals to screen readers when there is no heading', () => {
    render(<AgentTree tasks={mixed} />);

    expect(screen.getByRole('status')).toHaveTextContent('1 running, 1 failed');
  });

  it('adds the text of renderMeta after the counts and nothing when it returns undefined', () => {
    const tasks: BackgroundTask[] = [
      {
        id: 'priced',
        kind: 'agent',
        title: 'Priced',
        status: 'running',
        tokens: 1200,
        toolUses: 3,
      },
      { id: 'quiet', kind: 'agent', title: 'Quiet', status: 'queued' },
    ];
    const { unmount } = render(<AgentTree tasks={tasks} />);
    const quietWithout = row('quiet').textContent;
    unmount();

    render(
      <AgentTree
        tasks={tasks}
        renderMeta={(task) => (task.id === 'priced' ? '$0.42' : undefined)}
      />
    );

    const priced = row('priced').textContent ?? '';
    expect(priced).toContain('$0.42');
    expect(priced.indexOf('$0.42')).toBeGreaterThan(priced.indexOf('3 '));
    expect(row('quiet').textContent).toBe(quietWithout);
  });
});

describe('tasks/AgentTree icons and summary meta', () => {
  it('draws the icon from renderIcon and keeps the kind icon where it returns undefined', () => {
    render(
      <AgentTree
        tasks={mixed}
        renderIcon={(task) =>
          task.id === 'lead' ? <span data-testid="model-logo">A</span> : undefined
        }
      />
    );
    expect(screen.getAllByTestId('model-logo')).toHaveLength(1);
    const build = screen.getByRole('treeitem', { name: /yarn build/ });
    expect(build.querySelector('svg')).not.toBeNull();
  });

  it('adds summaryMeta at the end of the summary next to the title', () => {
    render(<AgentTree title="Agents" tasks={mixed} summaryMeta="$0.90" />);
    const summary = screen.getByRole('status');
    expect(within(summary).getByText('$0.90')).toHaveAttribute('data-kind', 'meta');
  });

  it('shows no meta without summaryMeta', () => {
    render(<AgentTree title="Agents" tasks={mixed} />);
    expect(screen.getByRole('status').querySelector('[data-kind="meta"]')).toBeNull();
  });
});

describe('tasks/AgentTree meta position and activity icons', () => {
  const priced: BackgroundTask[] = [
    {
      id: 'priced',
      kind: 'agent',
      title: 'Priced',
      status: 'running',
      startedAt: NOW - 25_000,
      tokens: 1200,
      lastActivity: 'Compare the pricing',
    },
    { id: 'queued', kind: 'agent', title: 'Queued', status: 'queued', lastActivity: 'Waits' },
  ];

  it('puts the text of renderMeta before the elapsed time with metaPosition start', () => {
    render(<AgentTree tasks={priced} metaPosition="start" renderMeta={() => '$0.15'} />);

    const text = row('priced').textContent ?? '';
    expect(text.indexOf('$0.15')).toBeGreaterThan(-1);
    expect(text.indexOf('$0.15')).toBeLessThan(text.indexOf('1.2k'));
    expect(row('priced').querySelectorAll('[data-after]').length).toBeGreaterThan(0);
  });

  it('shows the meta of a task that has not started without a separator before it', () => {
    render(<AgentTree tasks={priced} metaPosition="start" renderMeta={() => '<$0.01'} />);

    const queued = row('queued');
    expect(queued.textContent).toContain('<$0.01');
    expect(queued.querySelector('[data-after]')).toBeNull();
  });

  it('keeps the meta after the counts by default', () => {
    render(<AgentTree tasks={priced} renderMeta={() => '$0.15'} />);

    const text = row('priced').textContent ?? '';
    expect(text.indexOf('$0.15')).toBeGreaterThan(text.indexOf('1.2k'));
  });

  it('draws the activity icons in front of the last activity and nothing for an empty list', () => {
    render(
      <AgentTree
        tasks={priced}
        renderActivityIcons={(task) =>
          task.id === 'priced' ? [<span key="n" data-testid="source-icon" />] : []
        }
      />
    );

    const icon = screen.getByTestId('source-icon');
    const activity = within(row('priced')).getByText('Compare the pricing');
    expect(activity).toContainElement(icon);
    expect(activity.firstElementChild).toContainElement(icon);
    expect(within(row('queued')).getByText('Waits').children).toHaveLength(0);
  });

  it('does not call renderActivityIcons for a task without last activity', () => {
    const renderActivityIcons = jest.fn(() => <span />);
    render(
      <AgentTree
        tasks={[{ id: 'bare', kind: 'agent', title: 'Bare', status: 'running' }]}
        renderActivityIcons={renderActivityIcons}
      />
    );

    expect(renderActivityIcons).not.toHaveBeenCalled();
  });
});

describe('tasks/AgentTree token meter', () => {
  const crew: BackgroundTask[] = [
    {
      id: 'lead',
      kind: 'agent',
      title: 'Lead',
      status: 'running',
      owner: { name: 'Opus', color: 'blue' },
      tokens: 44_000,
      toolUses: 3,
      children: [
        { id: 'coder', kind: 'agent', title: 'Coder', status: 'queued', tokens: 12_000 },
        { id: 'linter', kind: 'agent', title: 'Linter', status: 'queued', tokens: 40_000 },
        { id: 'docs', kind: 'agent', title: 'Docs', status: 'queued' },
      ],
    },
  ];

  function meterOf(id: string) {
    return row(id).querySelector('[role=progressbar]');
  }

  it('shows tokens against the limit instead of the token count', () => {
    render(<AgentTree tasks={crew} tokenLimit={200_000} />);

    expect(row('lead').textContent).toContain('44k / 200k');
    expect(row('lead').textContent).not.toContain('44k tokens');
    expect(row('lead').textContent).toContain('3 tool uses');
    expect(meterOf('lead')).toHaveAttribute('aria-valuenow', '22');
  });

  it('takes the limit of each node from a function and skips nodes without one', () => {
    render(
      <AgentTree
        tasks={crew}
        tokenLimit={(task) =>
          task.id === 'linter' ? 32_000 : task.id === 'coder' ? undefined : 200_000
        }
      />
    );

    expect(meterOf('coder')).toBeNull();
    expect(row('coder').textContent).toContain('12k tokens');
    expect(meterOf('docs')).toBeNull();
    expect(meterOf('linter')).toHaveAttribute('aria-valuenow', '100');
    expect(row('linter').querySelector('[data-full]')).not.toBeNull();
    expect(row('lead').querySelector('[data-full]')).toBeNull();
  });

  it('ignores a limit of zero or less', () => {
    render(<AgentTree tasks={crew} tokenLimit={0} />);

    expect(meterOf('lead')).toBeNull();
    expect(row('lead').textContent).toContain('44k tokens');
  });

  it('describes a node with its meter and keeps no meter without tokenLimit', () => {
    const { unmount } = render(<AgentTree tasks={crew} tokenLimit={200_000} />);
    const described = item('lead').getAttribute('aria-describedby') ?? '';
    const meter = described
      .split(' ')
      .map((id) => document.getElementById(id))
      .find((element) => element?.textContent?.includes('44k / 200k'));
    expect(meter?.textContent).toContain('tokens');
    unmount();

    render(<AgentTree tasks={crew} />);
    expect(screen.queryAllByRole('progressbar', { hidden: true })).toHaveLength(0);
  });
  it('fills the meter of a node without an owner color in the color of its nearest parent', () => {
    const nested: BackgroundTask[] = [
      {
        ...crew[0],
        children: [
          {
            id: 'reviewer',
            kind: 'agent',
            title: 'Reviewer',
            status: 'queued',
            owner: { name: 'Sonnet', color: 'teal' },
            tokens: 6_000,
            children: [
              {
                id: 'writer',
                kind: 'agent',
                title: 'Docs writer',
                status: 'queued',
                tokens: 6_000,
              },
            ],
          },
        ],
      },
    ];
    render(<AgentTree tasks={nested} tokenLimit={128_000} />);
    const fill = (id: string) =>
      row(id).querySelector('[role=progressbar]')?.getAttribute('style') ?? '';

    expect(fill('writer')).toContain('teal');
    expect(fill('reviewer')).toContain('teal');
    expect(fill('lead')).toContain('blue');
  });

  it('passes the meter color to a command under an agent unless the command has its own', () => {
    const nested: BackgroundTask[] = [
      {
        ...crew[0],
        children: [
          { id: 'build', kind: 'shell', title: 'yarn build', status: 'running', tokens: 2_000 },
          {
            id: 'deploy',
            kind: 'remote',
            title: 'Deploy',
            status: 'queued',
            owner: { name: 'CI', color: 'grape' },
            tokens: 1_000,
          },
        ],
      },
    ];
    render(
      <AgentTree tasks={nested} tokenLimit={(task) => (task.id === 'lead' ? 200_000 : 8_000)} />
    );
    const fill = (id: string) =>
      row(id).querySelector('[role=progressbar]')?.getAttribute('style') ?? '';

    expect(fill('build')).toContain('blue');
    expect(fill('deploy')).toContain('grape');
  });

  it('keeps an idle agent that already worked active and dims only one that never started', () => {
    render(<AgentTree tasks={crew} tokenLimit={200_000} />);

    expect(row('coder')).not.toHaveAttribute('data-inactive');
    expect(row('linter')).not.toHaveAttribute('data-inactive');
    expect(row('docs')).toHaveAttribute('data-inactive');
    expect(within(row('coder')).getAllByText('Queued').length).toBeGreaterThan(0);
  });
});
