import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, waitFor } from '@testing-library/react';
import { createTaskFixtures } from '../fixtures';
import type { BackgroundTask } from '../types';
import { TaskDetail } from './TaskDetail';

const NOW = new Date('2026-09-17T12:00:00Z').getTime();
const fixtures = createTaskFixtures(NOW);
const byId = (id: string) => fixtures.find((task) => task.id === id)!;

describe('tasks/TaskDetail', () => {
  it('renders the header with stats and the failure', async () => {
    const onRetryTask = jest.fn();
    render(<TaskDetail task={byId('migration')} onRetryTask={onRetryTask} onStop={jest.fn()} />);

    expect(screen.getByText('Backfill invoice totals')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('3m')).toBeInTheDocument();
    expect(screen.getByText('14 of 40 batches')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Connection to the staging database');
    expect(screen.queryByRole('button', { name: 'Stop' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetryTask).toHaveBeenCalledWith(expect.objectContaining({ id: 'migration' }));
  });

  it('shows tokens and tool uses and a pending stop', async () => {
    let resolve: () => void = () => {};
    const onStop = jest.fn(() => new Promise<void>((done) => (resolve = done)));
    render(<TaskDetail task={byId('review-agent')} onStop={onStop} />);

    expect(screen.getByText(/48\.2k tokens/)).toBeInTheDocument();
    expect(screen.getByText(/37 tool uses/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveAttribute('data-loading', 'true');
    await act(async () => resolve());
    expect(screen.getByRole('button', { name: 'Stop' })).not.toHaveAttribute('data-loading');
  });

  it('does not carry a pending stop over to another task', async () => {
    const onStop = jest.fn(() => new Promise<void>(() => {}));
    const { rerender } = render(<TaskDetail task={byId('review-agent')} onStop={onStop} />);

    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveAttribute('data-loading', 'true');

    rerender(<TaskDetail task={{ ...byId('review-agent'), id: 'other-agent' }} onStop={onStop} />);
    expect(screen.getByRole('button', { name: 'Stop' })).not.toHaveAttribute('data-loading');
  });

  it('shows the output with ANSI colors, a live state and exit code', () => {
    const { container, rerender } = render(
      <TaskDetail
        task={{ ...byId('dev-server'), output: '\x1b[32mready\x1b[0m on http://localhost:3000' }}
      />
    );
    expect(container.querySelector('[data-ansi-fg="green"]')).toHaveTextContent('ready');
    expect(screen.getByRole('link', { name: 'http://localhost:3000' })).toBeInTheDocument();
    expect(screen.getAllByText('Running').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Copy output' })).toBeInTheDocument();

    rerender(<TaskDetail task={{ ...byId('lint'), exitCode: 0 }} />);
    expect(screen.getByText('exit 0')).toBeInTheDocument();
  });

  it('translates the output labels that take a number', () => {
    render(
      <TaskDetail
        task={{ ...byId('lint'), exitCode: 2 }}
        labels={{ copy: 'Copier la sortie' }}
        outputLabels={{ exitCode: (code) => `code ${code}`, copy: 'ignored' }}
      />
    );
    expect(screen.getByText('code 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copier la sortie' })).toBeInTheDocument();
  });

  it('sends an instruction to a running agent and keeps the text when it fails', async () => {
    const onSteer = jest
      .fn()
      .mockRejectedValueOnce(new Error('Agent is busy'))
      .mockResolvedValueOnce(undefined);
    render(<TaskDetail task={byId('review-agent')} onSteer={onSteer} />);

    const field = screen.getByRole('textbox', { name: 'Send instruction to this agent' });
    await userEvent.type(field, 'Skip the legacy folder{Enter}');
    expect(onSteer).toHaveBeenCalledWith('review-agent', 'Skip the legacy folder');
    expect(await screen.findByText('Agent is busy')).toBeInTheDocument();
    expect(field).toHaveValue('Skip the legacy folder');

    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSteer).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(field).toHaveValue(''));
  });

  it('hides the instruction field for shell and finished tasks', () => {
    const { rerender } = render(<TaskDetail task={byId('dev-server')} onSteer={jest.fn()} />);
    expect(screen.queryByRole('textbox', { name: 'Send instruction to this agent' })).toBeNull();
    rerender(<TaskDetail task={byId('docs-agent')} onSteer={jest.fn()} />);
    expect(screen.queryByRole('textbox', { name: 'Send instruction to this agent' })).toBeNull();
  });

  it('shows messages between agents', async () => {
    const task = {
      ...byId('review-agent'),
      messages: [
        {
          id: 'm1',
          from: { name: 'tests', color: 'teal' },
          to: { name: 'reviewer', color: 'grape' },
          summary: '2 tests fail in invoice.test.ts',
          content: 'Expected total 129.6, received 132',
        },
      ],
    };
    render(<TaskDetail task={task} />);
    await userEvent.click(screen.getByRole('tab', { name: /Messages/ }));
    expect(screen.getByText('2 tests fail in invoice.test.ts')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show message' }));
    expect(screen.getByRole('button', { name: 'Hide message' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByText('Expected total 129.6, received 132')).toBeInTheDocument();
  });

  it('shows subtasks in a tree and reports the chosen one', async () => {
    const onSelectSubtask = jest.fn();
    render(<TaskDetail task={byId('review-agent')} onSelectSubtask={onSelectSubtask} />);

    await userEvent.click(screen.getByRole('tab', { name: /Subtasks/ }));
    expect(screen.getByRole('tree')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Security scan'));
    expect(onSelectSubtask).toHaveBeenCalledWith(expect.objectContaining({ id: 'security-agent' }));
  });

  it('hides the subtasks tab and shows a placeholder without output', () => {
    const task: BackgroundTask = { id: 'x', kind: 'workflow', title: 'Deploy', status: 'queued' };
    render(<TaskDetail task={task} />);
    expect(screen.queryByRole('tab', { name: /Subtasks/ })).not.toBeInTheDocument();
    expect(screen.getByText('No output yet')).toBeInTheDocument();
  });

  it('names unfinished blockers of a queued task', () => {
    const all = createTaskFixtures(NOW);
    render(<TaskDetail task={all.find((task) => task.id === 'deploy')!} allTasks={all} />);
    expect(screen.getByText('Blocked by Review pull request #482')).toBeInTheDocument();
  });

  it('is a region named by its title heading', () => {
    render(<TaskDetail task={byId('review-agent')} />);
    const region = screen.getByRole('region', { name: 'Review pull request #482' });
    expect(region).toHaveAttribute('data-status', 'running');
    expect(
      screen.getByRole('heading', { level: 3, name: 'Review pull request #482' })
    ).toBeInTheDocument();
  });

  it('moves focus to Retry when a stopped task can be retried', async () => {
    const task = byId('review-agent');
    const { rerender } = render(
      <TaskDetail task={task} onStop={jest.fn()} onRetryTask={jest.fn()} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveFocus();

    rerender(
      <>
        <TaskDetail
          task={{ ...task, status: 'cancelled' }}
          onStop={jest.fn()}
          onRetryTask={jest.fn()}
        />
      </>
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
  });

  it('keeps focus in the detail when Retry goes away without a next action', async () => {
    const task = byId('migration');
    const { rerender } = render(<TaskDetail task={task} onRetryTask={jest.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    rerender(
      <>
        <TaskDetail
          task={{ ...task, status: 'running', error: undefined }}
          onRetryTask={jest.fn()}
        />
      </>
    );
    expect(screen.getByRole('region', { name: 'Backfill invoice totals' })).toHaveFocus();
  });

  it('keeps focus in the detail while Stop is pending and returns it to Stop after', async () => {
    let resolve: () => void = () => {};
    const onStop = jest.fn(() => new Promise<void>((done) => (resolve = done)));
    render(<TaskDetail task={byId('review-agent')} onStop={onStop} />);

    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(screen.getByRole('region', { name: 'Review pull request #482' })).toHaveFocus();
    await act(async () => resolve());
    expect(screen.getByRole('button', { name: 'Stop' })).toHaveFocus();
  });

  it('animates the activity and the actions only when they change', () => {
    const task = byId('review-agent');
    let show: (next: BackgroundTask) => void = () => {};
    function Harness() {
      const [shown, setShown] = React.useState<BackgroundTask>({
        ...task,
        lastActivity: 'Reading a.ts',
      });
      show = setShown;
      return <TaskDetail task={shown} onStop={jest.fn()} onRetryTask={jest.fn()} />;
    }
    const { container } = render(<Harness />);
    expect(container.querySelector('[data-swap]')).toBeNull();

    act(() => show({ ...task, lastActivity: 'Reading b.ts' }));
    expect(screen.getByText('Reading b.ts')).toHaveAttribute('data-swap', 'true');
    expect(screen.getByRole('button', { name: 'Stop' })).not.toHaveAttribute('data-swap');

    act(() => show({ ...task, status: 'cancelled' }));
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveAttribute('data-swap', 'true');

    act(() => show({ ...task, id: 'other-agent', lastActivity: 'Reading c.ts' }));
    expect(container.querySelector('[data-swap]')).toBeNull();
  });

  it('does not take focus when the actions change while focus is elsewhere', () => {
    const task = byId('review-agent');
    const { rerender } = render(
      <>
        <button type="button">Outside</button>
        <TaskDetail task={task} onStop={jest.fn()} onRetryTask={jest.fn()} />
      </>
    );
    screen.getByRole('button', { name: 'Outside' }).focus();
    rerender(
      <>
        <button type="button">Outside</button>
        <TaskDetail
          task={{ ...task, status: 'cancelled' }}
          onStop={jest.fn()}
          onRetryTask={jest.fn()}
        />
      </>
    );
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus();
  });

  it('announces a status change but not the first status', () => {
    const task = byId('review-agent');
    const { rerender } = render(<TaskDetail task={task} />);
    expect(screen.getByRole('status')).toHaveTextContent('');
    rerender(
      <>
        <TaskDetail task={{ ...task, status: 'completed' }} />
      </>
    );
    expect(screen.getByRole('status')).toHaveTextContent('Review pull request #482: Completed');
    rerender(
      <>
        <TaskDetail task={{ ...byId('lint') }} />
      </>
    );
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('opens the default tab and falls back to Output when a tab has no content', () => {
    const task = byId('review-agent');
    const { rerender } = render(<TaskDetail task={task} defaultTab="subtasks" />);
    expect(screen.getByRole('tab', { name: /Subtasks/ })).toHaveAttribute('aria-selected', 'true');
    rerender(
      <>
        <TaskDetail task={{ ...task, children: [] }} defaultTab="subtasks" />
      </>
    );
    expect(screen.getByRole('tab', { name: 'Output' })).toHaveAttribute('aria-selected', 'true');
  });

  it('supports a controlled tab', async () => {
    const onTabChange = jest.fn();
    render(<TaskDetail task={byId('review-agent')} tab="output" onTabChange={onTabChange} />);
    await userEvent.click(screen.getByRole('tab', { name: /Subtasks/ }));
    expect(onTabChange).toHaveBeenCalledWith('subtasks');
    expect(screen.getByRole('tab', { name: 'Output' })).toHaveAttribute('aria-selected', 'true');
  });

  it('resets the tab and the instruction draft when another task is shown', async () => {
    const task = byId('review-agent');
    const { rerender } = render(<TaskDetail task={task} onSteer={jest.fn()} />);
    await userEvent.click(screen.getByRole('tab', { name: /Subtasks/ }));
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Send instruction to this agent' }),
      'Draft'
    );

    rerender(
      <>
        <TaskDetail task={{ ...task, id: 'other-agent' }} onSteer={jest.fn()} />
      </>
    );
    expect(screen.getByRole('tab', { name: 'Output' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('textbox', { name: 'Send instruction to this agent' })).toHaveValue('');
  });

  it('adds a line with Shift+Enter instead of sending', async () => {
    const onSteer = jest.fn();
    render(<TaskDetail task={byId('review-agent')} onSteer={onSteer} />);
    const field = screen.getByRole('textbox', { name: 'Send instruction to this agent' });
    await userEvent.type(field, 'One{Shift>}{Enter}{/Shift}Two');
    expect(onSteer).not.toHaveBeenCalled();
    expect(field).toHaveValue('One\nTwo');
  });

  it('dismisses the error of a failed action', async () => {
    const onRetryTask = jest.fn().mockRejectedValue(new Error('Runner offline'));
    render(<TaskDetail task={byId('migration')} onRetryTask={onRetryTask} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Runner offline')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('Runner offline')).not.toBeInTheDocument();
  });

  it('shows the last activity only while running and the blockers of a queued task', () => {
    const { rerender } = render(<TaskDetail task={byId('dev-server')} />);
    expect(screen.getByText('GET /api/invoices 200 in 38ms')).toBeInTheDocument();
    rerender(
      <>
        <TaskDetail task={byId('lint')} />
      </>
    );
    expect(screen.queryByText('Fixed 4 problems in 3 files')).not.toBeInTheDocument();
    rerender(
      <>
        <TaskDetail task={byId('deploy')} />
      </>
    );
    expect(screen.queryByText('Waiting for the review to finish')).not.toBeInTheDocument();
  });

  it('shows Retry for a cancelled task and no action for a completed one', () => {
    const { rerender } = render(
      <TaskDetail task={byId('docs-agent')} onStop={jest.fn()} onRetryTask={jest.fn()} />
    );
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    rerender(
      <>
        <TaskDetail task={byId('lint')} onStop={jest.fn()} onRetryTask={jest.fn()} />
      </>
    );
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Stop|Retry/ })).not.toBeInTheDocument();
  });

  it('uses custom labels', () => {
    render(
      <TaskDetail
        task={byId('review-agent')}
        onStop={jest.fn()}
        labels={{ stop: 'Halt', output: 'Log', statusRunning: 'Working' }}
      />
    );
    expect(screen.getByRole('button', { name: 'Halt' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Log' })).toBeInTheDocument();
    expect(screen.getByText('Working')).toBeInTheDocument();
  });

  it('shows the running state once: no live indicator above the log and a still progress bar', () => {
    const { container } = render(<TaskDetail task={byId('review-agent')} />);
    expect(screen.getAllByText('Running')).toHaveLength(1);
    expect(container.querySelector('[data-animated]')).toBeNull();
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-label',
      'Review pull request #482'
    );
  });

  it('passes the output limits to the log', async () => {
    const output = Array.from({ length: 6 }, (_, index) => `line ${index + 1}`).join('\n');
    render(<TaskDetail task={{ ...byId('lint'), output }} outputLines={2} />);
    expect(screen.queryByText('line 1')).not.toBeInTheDocument();
    expect(screen.getByText('line 6')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show all 6 lines' }));
    expect(screen.getByText('line 1')).toBeInTheDocument();
  });
});
