import React from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { DelegateAgent, DelegateTask } from './delegate-board';
import { DelegateBoard } from './DelegateBoard';

const MIN = 60_000;
const NOW = new Date(2026, 11, 5, 23, 30).getTime();

const AGENTS: DelegateAgent[] = [
  {
    id: 'research',
    name: 'Researcher',
    model: { id: 'opus', name: 'Opus', version: '5.5' },
    rate: 0.08,
    remaining: 12 * MIN,
  },
  { id: 'coder', name: 'Coder', model: { id: 'gpt', name: 'GPT-6 Sol' }, rate: 0.06 },
  { id: 'ops', name: 'Ops', rate: 0.01 },
  { id: 'away', name: 'Away', available: false },
];

const TASKS: DelegateTask[] = [
  { id: 'scan', title: 'Competitor scan', estimate: 30 * MIN, agentId: 'research' },
  { id: 'auth', title: 'Refactor auth', estimate: 10 * MIN, agentId: 'coder' },
  { id: 'stripe', title: 'Upgrade Stripe SDK', estimate: 15 * MIN, agentId: 'coder' },
  { id: 'flaky', title: 'Fix flaky checkout test', estimate: 20 * MIN },
  { id: 'churn', title: 'Summarize churn calls', estimate: 15 * MIN },
];

const queueOf = (agent: string) => screen.getByRole('list', { name: `${agent}'s queue` });

describe('DelegateBoard', () => {
  it('shows the pile, each agent with its model, rate and Busy until time', () => {
    render(<DelegateBoard agents={AGENTS} tasks={TASKS} now={NOW} />);
    expect(screen.getByRole('region', { name: 'Delegate' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Fix flaky checkout test/ })).toBeInTheDocument();
    expect(screen.getByText('Opus 5.5')).toBeInTheDocument();
    expect(screen.getByText('$0.08/min')).toBeInTheDocument();
    expect(screen.getByText('Busy until 23:42')).toBeInTheDocument();
    expect(screen.getByText('Busy until 23:55')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByText('$2.46 in queues')).toBeInTheDocument();
    expect(queueOf('Coder')).toHaveTextContent('Refactor auth');
    expect(screen.getAllByText('Running', { exact: false })).toHaveLength(2);
  });

  it('picks a task with Enter, previews the agent and hands it over with Enter', async () => {
    const onAssign = jest.fn();
    render(<DelegateBoard agents={AGENTS} tasks={TASKS} now={NOW} onAssign={onAssign} />);
    const task = screen.getByRole('button', { name: /Fix flaky checkout test/ });
    task.focus();
    await userEvent.keyboard('{Enter}');
    expect(task).toHaveAttribute('aria-pressed', 'true');
    const ops = screen.getByRole('button', {
      name: 'Hand Fix flaky checkout test to Ops, +20m until 23:50, +$0.20',
    });
    expect(ops).toHaveFocus();
    expect(screen.getByText('+20m until 23:50')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowUp}');
    expect(
      screen.getByRole('button', {
        name: 'Hand Fix flaky checkout test to Coder, +20m until Sun 00:15, +$1.20',
      })
    ).toHaveFocus();
    expect(screen.getByText('+$1.20')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(onAssign).toHaveBeenCalledWith('flaky', 'coder', TASKS[3]);
  });

  it('puts a picked task back with Escape and returns the focus', async () => {
    const onAssign = jest.fn();
    render(<DelegateBoard agents={AGENTS} tasks={TASKS} now={NOW} onAssign={onAssign} />);
    const task = screen.getByRole('button', { name: /Summarize churn calls/ });
    await userEvent.click(task);
    await userEvent.keyboard('{Escape}');
    expect(task).toHaveFocus();
    expect(task).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: /^Hand / })).not.toBeInTheDocument();
    expect(onAssign).not.toHaveBeenCalled();
  });

  it('hands a task over at once with a number key and skips offline agents', async () => {
    const onAssign = jest.fn();
    render(<DelegateBoard agents={AGENTS} tasks={TASKS} now={NOW} onAssign={onAssign} />);
    screen.getByRole('button', { name: /Fix flaky checkout test/ }).focus();
    await userEvent.keyboard('4');
    expect(onAssign).not.toHaveBeenCalled();
    await userEvent.keyboard('3');
    expect(onAssign).toHaveBeenCalledWith('flaky', 'ops', TASKS[3]);
  });

  it('moves defaultTasks itself, keeps the moves on re-render and reports them', async () => {
    const onAssign = jest.fn();
    function Host() {
      const [, setTick] = React.useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick((tick) => tick + 1)}>
            Re-render
          </button>
          <DelegateBoard agents={AGENTS} defaultTasks={[...TASKS]} now={NOW} onAssign={onAssign} />
        </>
      );
    }
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: /Fix flaky checkout test/ }));
    await userEvent.click(
      screen.getByRole('button', { name: /Hand Fix flaky checkout test to Ops/ })
    );
    expect(queueOf('Ops')).toHaveTextContent('Fix flaky checkout test');
    expect(screen.getByText('Fix flaky checkout test → Ops')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Summarize churn calls/ })).toHaveFocus();
    expect(onAssign).toHaveBeenCalledWith('flaky', 'ops', TASKS[3]);
    await userEvent.click(screen.getByRole('button', { name: 'Re-render' }));
    expect(queueOf('Ops')).toHaveTextContent('Fix flaky checkout test');
  });

  it('moves a queued chip to another agent or back to Unassigned', async () => {
    render(<DelegateBoard agents={AGENTS} defaultTasks={TASKS} now={NOW} />);
    expect(screen.queryByRole('button', { name: /Refactor auth/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Upgrade Stripe SDK/ }));
    await userEvent.click(
      screen.getByRole('button', { name: 'Put Upgrade Stripe SDK back to Unassigned' })
    );
    expect(queueOf('Coder')).not.toHaveTextContent('Upgrade Stripe SDK');
    expect(screen.getByRole('region', { name: /Unassigned/ })).toHaveAccessibleName('Unassigned 3');
  });

  it('hands tasks out one by one in Auto mode to whoever is free first', () => {
    jest.useFakeTimers();
    const onModeChange = jest.fn();
    render(
      <DelegateBoard
        agents={AGENTS}
        defaultTasks={TASKS}
        now={NOW}
        defaultMode="auto"
        onModeChange={onModeChange}
        autoInterval={500}
      />
    );
    expect(screen.getByText('New tasks go to whoever is free first')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(queueOf('Ops')).toHaveTextContent('Fix flaky checkout test');
    act(() => {
      jest.advanceTimersByTime(500);
    });
    expect(queueOf('Researcher')).toHaveTextContent('Summarize churn calls');
    expect(screen.getByText('Everything is handed out')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: 'Auto' }));
    expect(onModeChange).toHaveBeenCalledWith('manual');
    jest.useRealTimers();
  });

  it('lights the suggested agent with its preview', () => {
    render(
      <DelegateBoard
        agents={AGENTS}
        tasks={TASKS}
        now={NOW}
        suggestion={{ taskId: 'churn', agentId: 'research' }}
      />
    );
    expect(screen.getByText('+15m until 23:57')).toBeInTheDocument();
    expect(screen.getByText('+$1.20')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Summarize churn calls/ })).toHaveAttribute(
      'data-suggested'
    );
  });

  it('hands a task over by native drag and drop', () => {
    const onAssign = jest.fn();
    render(<DelegateBoard agents={AGENTS} tasks={TASKS} now={NOW} onAssign={onAssign} />);
    const task = screen.getByRole('button', { name: /Fix flaky checkout test/ });
    const row = queueOf('Coder').closest('li') as HTMLElement;
    fireEvent.dragStart(task);
    expect(screen.getByRole('region', { name: /Unassigned/ })).not.toHaveAttribute('data-accepts');
    expect(row).toHaveAttribute('data-accepts');
    fireEvent.dragOver(row);
    expect(row).toHaveAttribute('data-target');
    fireEvent.drop(row);
    expect(onAssign).toHaveBeenCalledWith('flaky', 'coder', TASKS[3]);
  });

  it('folds a long queue into +N', () => {
    const many: DelegateTask[] = [
      ...TASKS,
      { id: 'a', title: 'Task A', estimate: MIN, agentId: 'coder' },
      { id: 'b', title: 'Task B', estimate: MIN, agentId: 'coder' },
      { id: 'c', title: 'Task C', estimate: MIN, agentId: 'coder' },
    ];
    render(<DelegateBoard agents={AGENTS} tasks={many} now={NOW} />);
    expect(screen.getByLabelText('+2: Task B, Task C')).toBeInTheDocument();
  });

  it('shows loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<DelegateBoard agents={[]} tasks={[]} loading />);
    expect(screen.getByRole('status', { name: 'Loading the board' })).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    rerender(
      <DelegateBoard agents={[]} tasks={[]} error="Could not load agents" onRetry={onRetry} />
    );
    expect(screen.getByText('Could not load agents')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<DelegateBoard agents={[]} tasks={TASKS.slice(3)} />);
    expect(screen.getByText('No agents to hand work to')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Fix flaky checkout test/ })).toBeInTheDocument()
    );
  });

  it('takes every text from labels', () => {
    render(
      <DelegateBoard
        agents={AGENTS.slice(2, 3)}
        tasks={[]}
        now={NOW}
        labels={{ title: 'Verteilen', free: 'Frei', cost: (amount) => `${amount.toFixed(2)} €` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Verteilen' })).toBeInTheDocument();
    expect(screen.getByText('Frei')).toBeInTheDocument();
    expect(screen.getByText('0.01 €/min')).toBeInTheDocument();
  });
});
