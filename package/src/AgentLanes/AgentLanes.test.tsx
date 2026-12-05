import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, waitFor, within } from '@testing-library/react';
import type { AgentLane, AgentLaneTask } from './agent-lanes';
import { AgentLanes } from './AgentLanes';

const MIN = 60_000;
const NOW = 1_000 * MIN;

const AGENTS: AgentLane[] = [
  { id: 'r', name: 'Researcher', model: 'Opus 5.5' },
  { id: 'w', name: 'Writer', model: 'Sonnet 5.5' },
  { id: 'v', name: 'Reviewer', model: 'GPT-6 Sol' },
  { id: 'o', name: 'Ops', model: 'Gemini 3.8 Flash' },
];

const TASKS: AgentLaneTask[] = [
  {
    id: 'r1',
    agentId: 'r',
    title: 'Competitor pricing',
    status: 'done',
    start: NOW - 27 * MIN,
    end: NOW - 16 * MIN,
    summary: ['Checked 6 competitors', 'Collected plans and prices'],
    handoffTo: 'w1',
  },
  { id: 'w1', agentId: 'w', title: 'Draft pricing page', status: 'running', start: NOW - 15 * MIN },
  {
    id: 'v1',
    agentId: 'v',
    title: 'PR #482 billing',
    status: 'done',
    start: NOW - 31 * MIN,
    end: NOW - 20 * MIN,
  },
  {
    id: 'o1',
    agentId: 'o',
    title: 'Sync CRM',
    status: 'failed',
    start: NOW - 27 * MIN,
    end: NOW - 20 * MIN,
  },
  {
    id: 'o2',
    agentId: 'o',
    title: 'Rotate API keys',
    status: 'waiting',
    start: NOW - 13 * MIN,
    ask: 'Rotate the production keys? Jobs reconnect in ~30 s.',
  },
];

function lanes(props: Partial<React.ComponentProps<typeof AgentLanes>> = {}) {
  return render(<AgentLanes agents={AGENTS} tasks={TASKS} now={NOW} {...props} />);
}

describe('AgentLanes', () => {
  it('renders a section named by the title with the summary and the window', () => {
    lanes();
    expect(screen.getByRole('region', { name: 'Agents' })).toBeInTheDocument();
    expect(screen.getByText('1 running')).toBeInTheDocument();
    expect(screen.getByText('1 needs you')).toBeInTheDocument();
    expect(screen.getByText('Last 30m')).toBeInTheDocument();
    expect(screen.getByText('−25m')).toBeInTheDocument();
    expect(screen.getByText('now')).toBeInTheDocument();
  });

  it('sizes tiles and avatars of agents with a valid CSS length', () => {
    const { container } = render(
      <AgentLanes agents={[AGENTS[0], { ...AGENTS[1], icon: <svg /> }]} tasks={TASKS} now={NOW} />
    );
    const sizes = Array.from(container.querySelectorAll<HTMLElement>('[style*="size"]')).map(
      (node) =>
        node.style.getPropertyValue('--avatar-size') || node.style.getPropertyValue('--ti-size')
    );
    expect(sizes).toEqual(expect.arrayContaining(['var(--ae-agent-lanes-avatar-size, 1.5rem)']));
    expect(
      sizes.filter((size) => size === 'var(--ae-agent-lanes-avatar-size, 1.5rem)')
    ).toHaveLength(2);
  });

  it('gives every agent a named lane with its model and state', () => {
    lanes();
    expect(
      screen.getByRole('list', { name: 'Tasks of Researcher, Opus 5.5, Idle' })
    ).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Tasks of Writer, Sonnet 5.5' })).toBeInTheDocument();
    expect(
      screen.getByRole('list', { name: 'Tasks of Ops, Gemini 3.8 Flash, Needs you' })
    ).toBeInTheDocument();
  });

  it('names each block by agent, task, status and time', () => {
    lanes();
    const ops = screen.getByRole('list', { name: /^Tasks of Ops/ });
    expect(within(ops).getByRole('button', { name: 'Ops: Sync CRM – Failed, 7m' })).toHaveAttribute(
      'data-status',
      'failed'
    );
    expect(
      screen.getByRole('button', { name: 'Writer: Draft pricing page – Running, 15m' })
    ).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('places blocks on the window and clips a task that started before it', () => {
    const { container } = lanes();
    const done = screen.getByRole('button', { name: /Competitor pricing/ })
      .parentElement as HTMLElement;
    expect(Number(done.style.getPropertyValue('--lane-s'))).toBeCloseTo(0.1);
    expect(Number(done.style.getPropertyValue('--lane-w'))).toBeCloseTo(11 / 30);
    expect(screen.getByRole('button', { name: /PR #482/ })).toHaveAttribute('data-clipped', 'true');
    expect(container.querySelectorAll('svg path[d^="M "]').length).toBeGreaterThan(0);
  });

  it('opens the details of a block with what got done and the hand-off', async () => {
    lanes();
    const block = screen.getByRole('button', { name: /Competitor pricing/ });
    await userEvent.click(block);
    expect(block).toHaveAttribute('aria-expanded', 'true');
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Researcher');
    expect(dialog).toHaveTextContent('Done · 11m');
    expect(within(dialog).getByText('Checked 6 competitors')).toBeInTheDocument();
    expect(within(dialog).getByText('Hands over to Writer')).toBeInTheDocument();
    fireEvent.keyDown(block, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(block).toHaveFocus();
  });

  it('adds Open to the details when onOpenTask is set', async () => {
    const onOpenTask = jest.fn();
    lanes({ onOpenTask });
    await userEvent.click(screen.getByRole('button', { name: /Competitor pricing/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Open' }));
    expect(onOpenTask).toHaveBeenCalledWith(expect.objectContaining({ id: 'r1' }));
  });

  it('approves a waiting task on the block and turns it running at once', async () => {
    const onApprove = jest.fn();
    lanes({ onApprove });
    const block = screen.getByRole('button', { name: /Rotate API keys – Needs you/ });
    await userEvent.click(block);
    const dialog = await screen.findByRole('dialog', { name: 'Decide: Rotate API keys' });
    expect(dialog).toHaveAccessibleDescription(
      'Rotate the production keys? Jobs reconnect in ~30 s.'
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ id: 'o2' }));
    expect(screen.getByRole('button', { name: /Rotate API keys – Running/ })).toHaveFocus();
    expect(screen.getByText('2 running')).toBeInTheDocument();
    expect(screen.queryByText('1 needs you')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No task needs you');
  });

  it('forgets a local answer once the task left waiting, so a new wait shows again', async () => {
    function Rounds() {
      const [tasks, setTasks] = useState(TASKS);
      const setKeys = (status: AgentLaneTask['status']) =>
        setTasks((current) =>
          current.map((task) => (task.id === 'o2' ? { ...task, status } : task))
        );
      return (
        <>
          <AgentLanes
            agents={AGENTS}
            tasks={tasks}
            now={NOW}
            onApprove={() => setKeys('running')}
          />
          <button type="button" onClick={() => setKeys('waiting')}>
            ask again
          </button>
        </>
      );
    }
    render(<Rounds />);
    await userEvent.click(screen.getByRole('button', { name: /Rotate API keys/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Approve' }));
    expect(screen.getByRole('button', { name: /Rotate API keys – Running/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'ask again' }));
    expect(screen.getByRole('button', { name: /Rotate API keys – Needs you/ })).toBeInTheDocument();
  });

  it('rejects a waiting task and marks it cancelled', async () => {
    const onReject = jest.fn();
    lanes({ onReject });
    await userEvent.click(screen.getByRole('button', { name: /Rotate API keys/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Reject' }));
    expect(onReject).toHaveBeenCalledWith(expect.objectContaining({ id: 'o2' }));
    expect(
      screen.getByRole('button', { name: 'Ops: Rotate API keys – Cancelled, 13m' })
    ).toBeInTheDocument();
    expect(screen.getByRole('list', { name: /^Tasks of Ops/ })).toHaveAccessibleName(
      'Tasks of Ops, Gemini 3.8 Flash, Idle'
    );
  });

  it('opens a task when controlled and reports changes', async () => {
    function Controlled() {
      const [openId, setOpenId] = useState<string | null>('w1');
      return (
        <>
          <AgentLanes
            agents={AGENTS}
            tasks={TASKS}
            now={NOW}
            openTaskId={openId}
            onOpenTaskChange={setOpenId}
          />
          <output>{openId ?? 'none'}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(await screen.findByRole('dialog')).toHaveTextContent('Draft pricing page');
    await userEvent.click(screen.getByRole('button', { name: /Competitor pricing/ }));
    expect(screen.getByText('r1', { selector: 'output' })).toBeInTheDocument();
  });

  it('follows a new clock and grows a running block into now', () => {
    const { rerender } = lanes();
    rerender(<AgentLanes agents={AGENTS} tasks={TASKS} now={NOW + 5 * MIN} />);
    expect(
      screen.getByRole('button', { name: /Draft pricing page – Running, 20m/ })
    ).toBeInTheDocument();
  });

  it('marks a task that arrives later so it can enter', async () => {
    function Growing() {
      const [tasks, setTasks] = useState(TASKS);
      return (
        <>
          <AgentLanes agents={AGENTS} tasks={tasks} now={NOW} />
          <button
            type="button"
            onClick={() =>
              setTasks([
                ...TASKS,
                { id: 'v2', agentId: 'v', title: 'PR #490', status: 'running', start: NOW - MIN },
              ])
            }
          >
            add
          </button>
        </>
      );
    }
    render(<Growing />);
    await userEvent.click(screen.getByRole('button', { name: 'add' }));
    expect(screen.getByRole('button', { name: /PR #490/ })).toHaveAttribute('data-enter', 'true');
    expect(screen.getByRole('button', { name: /Competitor pricing/ })).not.toHaveAttribute(
      'data-enter'
    );
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<AgentLanes agents={[]} tasks={[]} loading />);
    expect(screen.getByRole('status', { name: 'Loading agents' })).toBeInTheDocument();
    rerender(<AgentLanes agents={[]} tasks={[]} />);
    expect(screen.getByText('No agents yet')).toBeInTheDocument();
    rerender(
      <AgentLanes
        agents={AGENTS}
        tasks={TASKS}
        error="Could not load the agents"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Could not load the agents')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels and a custom duration format', () => {
    lanes({
      labels: { title: 'Team', status: { failed: 'Broke' }, window: (range) => `Past ${range}` },
      formatDuration: (ms) => `${Math.round(ms / MIN)} min`,
    });
    expect(screen.getByRole('region', { name: 'Team' })).toBeInTheDocument();
    expect(screen.getByText('Past 30 min')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Ops: Sync CRM – Broke, 7 min' })
    ).toBeInTheDocument();
  });
});
