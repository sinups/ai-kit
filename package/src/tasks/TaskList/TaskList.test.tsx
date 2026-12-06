import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, within } from '@testing-library/react';
import { createTaskFixtures } from '../fixtures';
import { TaskList } from './TaskList';

const NOW = new Date('2026-09-17T12:00:00Z').getTime();

describe('tasks/TaskList', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('keeps one listbox of lanes in the board layout, moving down from one lane into the next', async () => {
    const { container } = render(<TaskList tasks={createTaskFixtures(NOW)} layout="board" />);
    expect(container.querySelector('[data-layout="board"]')).not.toBeNull();
    expect(screen.getAllByRole('listbox')).toHaveLength(1);
    const groups = screen.getAllByRole('group');
    expect(groups).toHaveLength(3);
    const lastRunning = within(groups[0]).getAllByRole('option').at(-1)!;
    const firstQueued = within(groups[1]).getAllByRole('option')[0];
    act(() => lastRunning.focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(firstQueued).toHaveFocus();
  });

  it('draws renderIcon in place of the kind icon and keeps the kind icon when it returns undefined', () => {
    const tasks = createTaskFixtures(NOW);
    const { container } = render(
      <TaskList
        tasks={tasks}
        renderIcon={(task) =>
          task.id === tasks[0].id ? <svg data-testid={`mark-${task.id}`} /> : undefined
        }
      />
    );
    const marks = screen.getAllByTestId(`mark-${tasks[0].id}`);
    expect(marks).toHaveLength(2);
    expect(marks.some((mark) => mark.closest('[data-part="kind"]'))).toBe(true);
    const kindSlots = container.querySelectorAll('[data-part="kind"]');
    expect(kindSlots.length).toBeGreaterThan(1);
    expect(
      Array.from(kindSlots).filter((slot) => slot.querySelector('[data-testid]') === null)
    ).toHaveLength(kindSlots.length - 1);
  });

  it('shows no icon at all for a task whose renderIcon returns null', () => {
    const tasks = createTaskFixtures(NOW);
    render(
      <TaskList tasks={tasks} renderIcon={(task) => (task.id === tasks[0].id ? null : undefined)} />
    );
    const [first, second] = screen.getAllByRole('option');
    expect(first.querySelector('[data-part="kind"]')).toBeNull();
    expect(first.querySelector('.mantine-ThemeIcon-root')).toBeNull();
    expect(second.querySelector('[data-part="kind"]')).not.toBeNull();
    expect(second.querySelector('.mantine-ThemeIcon-root')).not.toBeNull();
  });

  it('lays out as a list by default', () => {
    const { container } = render(<TaskList tasks={createTaskFixtures(NOW)} />);
    expect(container.querySelector('[data-layout="list"]')).not.toBeNull();
  });

  it('groups tasks into Running, Queued and Finished', () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} />);

    const groups = screen.getAllByRole('group');
    expect(
      groups.map((group) => document.getElementById(group.getAttribute('aria-labelledby')!))
    ).toEqual([
      screen.getByText('Running', { selector: '[id]' }),
      screen.getByText('Queued', { selector: '[id]' }),
      screen.getByText('Finished', { selector: '[id]' }),
    ]);
    expect(
      groups.map((group) => group.querySelector('[data-part="group-count"]')?.textContent)
    ).toEqual(['2', '1', '4']);
    expect(within(groups[0]).getAllByRole('option')).toHaveLength(2);
    expect(within(groups[2]).getAllByRole('option')).toHaveLength(4);
    expect(screen.getByLabelText('2 Subtasks')).toBeInTheDocument();
    expect(screen.getByText('Failed', { selector: '.mantine-Badge-label' })).toBeInTheDocument();
    expect(
      screen.queryByText('Running', { selector: '.mantine-Badge-label' })
    ).not.toBeInTheDocument();
    expect(screen.getByText('Batch 14 of 40 failed')).toBeInTheDocument();
  });

  it('filters by search query and selects a task', async () => {
    const onSelect = jest.fn();
    render(<TaskList tasks={createTaskFixtures(NOW)} onSelect={onSelect} />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Search tasks' }), 'backfill');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    await userEvent.click(options[0]);
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'migration' }));

    await userEvent.clear(screen.getByRole('textbox', { name: 'Search tasks' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Search tasks' }), 'nothing like it');
    expect(screen.getByText('No matching tasks', { selector: 'p' })).toBeInTheDocument();
  });

  it('shows stop for running tasks and retry for failed ones', async () => {
    const onStop = jest.fn();
    const onRetryTask = jest.fn();
    const tasks = createTaskFixtures(NOW).filter((task) =>
      ['dev-server', 'migration'].includes(task.id)
    );
    render(
      <TaskList tasks={tasks} onStop={onStop} onRetryTask={onRetryTask} onRemove={jest.fn()} />
    );

    const [running, failed] = screen.getAllByRole('button', { name: 'Task actions' });
    await userEvent.click(running);
    expect(screen.queryByRole('menuitem', { name: 'Retry' })).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Stop' }));
    expect(onStop).toHaveBeenCalledWith(expect.objectContaining({ id: 'dev-server' }));

    await userEvent.click(failed);
    expect(await screen.findByRole('menuitem', { name: 'Remove' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Retry' }));
    expect(onRetryTask).toHaveBeenCalledWith(expect.objectContaining({ id: 'migration' }));
  });

  it('shows a rejected action in an alert', async () => {
    const onStop = jest.fn().mockRejectedValue(new Error('Process already exited'));
    const tasks = createTaskFixtures(NOW).filter((task) => task.id === 'dev-server');
    render(<TaskList tasks={tasks} onStop={onStop} />);

    await userEvent.click(screen.getByRole('button', { name: 'Task actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Stop' }));
    expect(await screen.findByText('Process already exited')).toBeInTheDocument();
  });

  it('renders the empty, loading and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<TaskList tasks={[]} />);
    expect(screen.getByText('No background tasks')).toBeInTheDocument();

    rerender(<TaskList tasks={[]} loading />);
    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<TaskList tasks={[]} error="Could not load tasks" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('shows blockers, owners and highlights recently completed tasks', () => {
    render(<TaskList tasks={createTaskFixtures(Date.now())} />);

    expect(
      screen.getByText('Blocked by Review pull request #482', { exact: false })
    ).toBeInTheDocument();
    expect(document.querySelector('[data-owner="reviewer"]')).toHaveTextContent('reviewer');
    expect(document.querySelector('[data-owner="docs"]')).toBeInTheDocument();
    const recent = document.querySelectorAll('.recent');
    expect(recent).toHaveLength(1);
    expect(recent[0]).toHaveTextContent('yarn prettier --write');
  });

  it('limits visible tasks and summarizes the rest', async () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} maxVisible={2} />);

    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(screen.getByText('+1 pending, 4 done')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(screen.getAllByRole('option')).toHaveLength(7);
    await userEvent.click(screen.getByRole('button', { name: 'Show fewer' }));
    expect(screen.getAllByRole('option')).toHaveLength(2);

    await userEvent.type(screen.getByRole('textbox', { name: 'Search tasks' }), 'yarn');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });
  it('drops the kind filter when no task of that kind is left', async () => {
    const tasks = createTaskFixtures(NOW);
    const { rerender } = render(<TaskList tasks={tasks} />);

    await userEvent.click(screen.getByRole('combobox', { name: 'Task kind' }));
    await userEvent.click(screen.getByRole('option', { name: /Shell/ }));
    const list = screen.getByRole('listbox', { name: 'Background tasks' });
    expect(within(list).getAllByRole('option')).toHaveLength(
      tasks.filter((task) => task.kind === 'shell').length
    );

    const agents = tasks.filter((task) => task.kind === 'agent');
    rerender(<TaskList tasks={agents} />);
    expect(screen.queryByRole('combobox', { name: 'Task kind' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(agents.length);
  });

  it('ends every row with a status line of mark, word, time and counters', () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} />);

    const row = (name: RegExp) =>
      within(screen.getByRole('option', { name })).getByText(
        (_, element) => element?.getAttribute('data-part') === 'status-row'
      );
    const words = screen
      .getAllByRole('option')
      .map((option) => option.querySelector('[data-part="status-word"]')?.textContent);
    expect(words).toEqual([
      'Running',
      'Running',
      'Queued',
      'Failed',
      'Completed',
      'Completed',
      'Cancelled',
    ]);

    const review = row(/^Review pull request/);
    expect(review.querySelector('[data-status]')).toHaveAttribute('data-status', 'running');
    expect(review.querySelector('[data-part="subtasks"]')).toHaveTextContent('2Subtasks');
    expect(review.querySelector('[data-part="tool-uses"]')).toHaveTextContent('37tool uses');
    expect(within(review).getByRole('progressbar', { name: '5 of 8 files' })).toHaveAttribute(
      'aria-valuenow',
      '62.5'
    );

    const queued = row(/^Deploy preview/);
    expect(queued.querySelector('[data-status]')).toHaveAttribute('data-status', 'queued');
    expect(queued).toHaveTextContent(/^Queued$/);
    expect(row(/^Backfill invoice totals/).querySelector('[data-status]')).toHaveAttribute(
      'data-status',
      'error'
    );
  });

  it('spins the mark of the first running task only', () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} />);

    const running = screen
      .getAllByRole('option')
      .map((option) => option.querySelector('[data-part="status-row"] [data-status="running"]'))
      .filter((mark): mark is Element => mark !== null);
    expect(running).toHaveLength(2);
    expect(running[0].querySelector('[data-still]')).not.toBeInTheDocument();
    expect(running[1].querySelector('[data-still]')).toBeInTheDocument();
  });

  it('marks the row with the status and keeps the full title on the title line', () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} />);

    const option = screen.getByRole('option', { name: /^Backfill invoice totals/ });
    expect(option.querySelector('[data-part="row"]')).toHaveAttribute('data-status', 'failed');
    expect(screen.getByTitle('Backfill invoice totals')).toBeInTheDocument();
    expect(option.querySelector('[data-part="kind"]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('announces the counts politely and follows their changes', () => {
    const tasks = createTaskFixtures(NOW);
    const { rerender } = render(<TaskList tasks={tasks} />);

    const summary = () => document.querySelector('[data-part="summary"]');
    expect(summary()).toHaveAttribute('aria-live', 'polite');
    expect(summary()).toHaveTextContent('2 running, 1 queued, 1 failed');

    rerender(
      <TaskList
        tasks={tasks.map((task) =>
          task.id === 'dev-server' ? { ...task, status: 'failed' as const } : task
        )}
      />
    );
    expect(summary()).toHaveTextContent('1 running, 1 queued, 2 failed');

    rerender(<TaskList tasks={tasks} announceChanges={false} />);
    expect(summary()).not.toBeInTheDocument();
  });

  it('drops the recent highlight when the window passes, without waiting for a redraw', () => {
    jest.useFakeTimers();
    try {
      const now = Date.now();
      render(<TaskList tasks={createTaskFixtures(now)} recentWindowMs={10_000} />);
      expect(document.querySelectorAll('.recent')).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(2_500);
      });
      expect(document.querySelectorAll('.recent')).toHaveLength(0);
    } finally {
      jest.useRealTimers();
    }
  });

  it('turns the recent highlight off with recentWindowMs of 0', () => {
    render(<TaskList tasks={createTaskFixtures(Date.now())} recentWindowMs={0} />);
    expect(document.querySelectorAll('.recent')).toHaveLength(0);
  });

  it('hides the search and the kind filter on request', () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} withSearch={false} withKindFilter={false} />);

    expect(screen.queryByRole('textbox', { name: 'Search tasks' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Task kind' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(7);
  });

  it('removes a finished task and offers no removal while it runs', async () => {
    const onRemove = jest.fn();
    const tasks = createTaskFixtures(NOW).filter((task) =>
      ['dev-server', 'lint'].includes(task.id)
    );
    render(<TaskList tasks={tasks} onRemove={onRemove} />);

    const buttons = screen.getAllByRole('button', { name: 'Task actions' });
    expect(buttons).toHaveLength(1);
    await userEvent.click(buttons[0]);
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove' }));
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ id: 'lint' }));
  });

  it('disables an action until its promise settles', async () => {
    let settle: () => void = () => {};
    const onStop = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve;
        })
    );
    const tasks = createTaskFixtures(NOW).filter((task) => task.id === 'dev-server');
    render(<TaskList tasks={tasks} onStop={onStop} />);

    await userEvent.click(screen.getByRole('button', { name: 'Task actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Stop' }));
    await userEvent.click(screen.getByRole('button', { name: 'Task actions' }));
    expect(await screen.findByRole('menuitem', { name: 'Stop' })).toBeDisabled();

    await act(async () => {
      settle();
    });
    expect(screen.getByRole('menuitem', { name: 'Stop' })).toBeEnabled();
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('keeps focus in the list after a keyboard action moves the task to another group', async () => {
    function Host() {
      const [tasks, setTasks] = React.useState(() =>
        createTaskFixtures(NOW).filter((task) => ['dev-server', 'lint'].includes(task.id))
      );
      return (
        <TaskList
          tasks={tasks}
          onStop={(stopped) =>
            setTasks((current) =>
              current.map((task) =>
                task.id === stopped.id ? { ...task, status: 'cancelled' as const } : task
              )
            )
          }
        />
      );
    }
    render(<Host />);

    act(() => screen.getByRole('button', { name: 'Task actions' }).focus());
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Stop' }));

    expect(screen.queryByRole('button', { name: 'Task actions' })).not.toBeInTheDocument();
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getByRole('listbox')).toContainElement(document.activeElement as HTMLElement);
  });

  it('uses the labels of the host', () => {
    render(
      <TaskList
        tasks={createTaskFixtures(NOW)}
        labels={{
          groupRunning: 'In progress',
          statusFailed: 'Broken',
          pillRunning: 'active',
          search: 'Find a task',
        }}
      />
    );

    expect(screen.getByText('In progress', { selector: '[id]' })).toBeInTheDocument();
    expect(screen.getByText('Broken', { selector: '.mantine-Badge-label' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Find a task' })).toBeInTheDocument();
    expect(document.querySelector('[data-part="summary"]')).toHaveTextContent('2 active');
  });

  it('puts the search behind an icon and the filter in one row when compact', async () => {
    render(<TaskList tasks={createTaskFixtures(NOW)} compact searchAutofocus />);

    expect(screen.queryByRole('textbox', { name: 'Search tasks' })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Task kind' })).toHaveValue('All (7)');
    expect(document.querySelector('[data-autofocus="true"]')).toContainElement(
      screen.getByRole('listbox')
    );

    await userEvent.click(screen.getByRole('button', { name: 'Search tasks' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Search tasks' }), 'zzz');
    expect(screen.getByText('No matching tasks', { selector: 'p' })).toBeInTheDocument();
  });
});
