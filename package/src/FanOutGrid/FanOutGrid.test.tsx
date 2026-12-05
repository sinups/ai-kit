import React from 'react';
import { createEvent, fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { FanOutTask, FanOutTaskStatus } from './fan-out-grid';
import { FanOutGrid } from './FanOutGrid';

const TASKS: FanOutTask[] = [
  {
    id: 'acme',
    title: 'acme.io',
    status: 'completed',
    worker: 'Researcher 1',
    startedAt: 0,
    endedAt: 700,
    cost: 0.01,
    result: 'Series A · 62 people',
  },
  {
    id: 'globex',
    title: 'globex.com',
    status: 'completed',
    startedAt: 0,
    endedAt: 900,
    cost: 0.01,
  },
  {
    id: 'initech',
    title: 'initech.dev',
    status: 'completed',
    startedAt: 100,
    endedAt: 1100,
    cost: 0.02,
  },
  {
    id: 'umbrella',
    title: 'umbrella.co',
    status: 'failed',
    attempts: 3,
    error: 'The site blocked the crawler',
  },
  { id: 'hooli', title: 'hooli.xyz', status: 'retrying', attempts: 2 },
  { id: 'stark', title: 'stark.ai', status: 'running', startedAt: 900 },
  { id: 'wayne', title: 'wayne.org', status: 'queued' },
];

function grid() {
  return screen.getByRole('listbox', { name: /7 tasks/ });
}

function touch(
  type: 'pointerDown' | 'pointerMove' | 'pointerUp',
  clientX: number,
  clientY: number
) {
  const event = createEvent[type](grid());
  Object.defineProperties(event, {
    pointerType: { value: 'touch' },
    clientX: { value: clientX },
    clientY: { value: clientY },
  });
  fireEvent(grid(), event);
}

function cells() {
  return Array.from(grid().querySelectorAll<HTMLElement>('[data-fan-out-cell]'));
}

describe('FanOutGrid', () => {
  it('draws one cell per task with its status and sums up progress and cost', () => {
    render(<FanOutGrid tasks={TASKS} job="Enrich 7 leads" workers={2} />);
    expect(screen.getByRole('region', { name: 'Fan-out' })).toBeInTheDocument();
    expect(screen.getByText('Enrich 7 leads')).toBeInTheDocument();
    expect(cells().map((cell) => cell.dataset.status)).toEqual(TASKS.map((task) => task.status));
    expect(screen.getByText('3 of 7 done')).toBeInTheDocument();
    expect(screen.getByText('$0.04')).toBeInTheDocument();
    expect(screen.getByText(/left$/)).toBeInTheDocument();
  });

  it('counts each status in the legend and filters to one with a pressed key', async () => {
    const onFilterChange = jest.fn();
    render(<FanOutGrid tasks={TASKS} onFilterChange={onFilterChange} />);
    const legend = screen.getByRole('group', { name: 'Show only' });
    const keys = Array.from(legend.querySelectorAll('button')).map((key) => key.textContent);
    expect(keys).toEqual(['3done', '1running', '1retrying', '1failed']);
    const failed = screen.getByRole('button', { name: '1 failed' });
    await userEvent.click(failed);
    expect(failed).toHaveAttribute('aria-pressed', 'true');
    expect(onFilterChange).toHaveBeenLastCalledWith('failed');
    expect(cells().filter((cell) => cell.hasAttribute('data-dim'))).toHaveLength(6);
    await userEvent.click(failed);
    expect(onFilterChange).toHaveBeenLastCalledWith(null);
    expect(cells().some((cell) => cell.hasAttribute('data-dim'))).toBe(false);
  });

  it('shows Retry failed only with a handler and failed tasks, and passes their ids', async () => {
    const onRetryFailed = jest.fn();
    const { rerender } = render(<FanOutGrid tasks={TASKS} />);
    expect(screen.queryByRole('button', { name: 'Retry failed' })).not.toBeInTheDocument();
    rerender(<FanOutGrid tasks={TASKS} onRetryFailed={onRetryFailed} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry failed' }));
    expect(onRetryFailed).toHaveBeenCalledWith(['umbrella']);
    rerender(
      <FanOutGrid
        tasks={TASKS.filter((task) => task.status !== 'failed')}
        onRetryFailed={onRetryFailed}
      />
    );
    expect(screen.queryByRole('button', { name: 'Retry failed' })).not.toBeInTheDocument();
  });

  it('walks the cells with the keyboard and describes the active one', async () => {
    render(<FanOutGrid tasks={TASKS} />);
    await userEvent.tab();
    expect(grid()).toHaveFocus();
    expect(cells()[0]).toHaveAttribute('data-active');
    expect(grid()).toHaveAttribute('aria-activedescendant', cells()[0].id);
    await userEvent.keyboard('{ArrowRight}');
    expect(cells()[1]).toHaveAttribute('data-active');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(cells()[3]).toHaveAttribute('data-active');
    const details = await screen.findByRole('tooltip');
    expect(details).toHaveTextContent('umbrella.co');
    expect(details).toHaveTextContent('Failed');
    expect(details).toHaveTextContent('attempt 3');
    expect(details).toHaveTextContent('The site blocked the crawler');
    expect(grid()).toHaveAttribute('aria-describedby', details.id);
    expect(grid()).toHaveAttribute('aria-activedescendant', cells()[3].id);
    expect(cells()[3]).toHaveAccessibleName('umbrella.co, Failed');
    await userEvent.keyboard('{End}');
    expect(cells()[6]).toHaveAttribute('data-active');
    await userEvent.keyboard('{Home}');
    expect(cells()[0]).toHaveAttribute('data-active');
  });

  it('pins a task with Enter or a click and lets it go with Escape', async () => {
    const onSelect = jest.fn();
    render(<FanOutGrid tasks={TASKS} onSelect={onSelect} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(TASKS[1]);
    expect(cells()[1]).toHaveAttribute('data-pinned');
    expect(cells()[1]).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Escape}');
    expect(onSelect).toHaveBeenLastCalledWith(null);
    expect(cells()[1]).not.toHaveAttribute('data-pinned');
    await userEvent.click(cells()[5]);
    expect(onSelect).toHaveBeenLastCalledWith(TASKS[5]);
    await userEvent.click(cells()[5]);
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });

  it('resolves a touch to the nearest cell and scrubs through cells with a finger', () => {
    const onSelect = jest.fn();
    render(<FanOutGrid tasks={TASKS} onSelect={onSelect} />);
    cells().forEach((cell, index) => {
      cell.getBoundingClientRect = () =>
        ({ left: index * 16, right: index * 16 + 12, top: 0, bottom: 12 }) as DOMRect;
    });
    touch('pointerDown', 31, 14);
    expect(cells()[2]).toHaveAttribute('data-active');
    touch('pointerUp', 31, 14);
    fireEvent.click(grid());
    expect(onSelect).toHaveBeenLastCalledWith(TASKS[2]);
    expect(cells()[2]).toHaveAttribute('data-pinned');

    touch('pointerDown', 34, 6);
    touch('pointerMove', 66, 6);
    expect(cells()[4]).toHaveAttribute('data-active');
    touch('pointerUp', 82, 6);
    expect(onSelect).toHaveBeenLastCalledWith(TASKS[5]);

    touch('pointerDown', 400, 6);
    touch('pointerUp', 400, 6);
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('lands only the cells that finish after the grid mounted', () => {
    const { rerender } = render(<FanOutGrid tasks={TASKS} />);
    expect(cells()[0]).toHaveAttribute('data-settled');
    expect(cells()[3]).toHaveAttribute('data-settled');
    expect(cells()[5]).not.toHaveAttribute('data-settled');
    rerender(
      <>
        <FanOutGrid
          tasks={TASKS.map((task) =>
            task.id === 'stark' ? { ...task, status: 'completed' as const } : task
          )}
        />
      </>
    );
    expect(cells()[5]).toHaveAttribute('data-status', 'completed');
    expect(cells()[5]).not.toHaveAttribute('data-settled');
    expect(cells()[0]).toHaveAttribute('data-settled');
  });

  it('takes a new baseline when the grid gets a different job', () => {
    const { rerender } = render(<FanOutGrid tasks={TASKS} />);
    const next = TASKS.map((task) => ({
      ...task,
      id: `next-${task.id}`,
      status: 'completed' as const,
    }));
    rerender(<FanOutGrid tasks={next} />);
    cells().forEach((cell) => expect(cell).toHaveAttribute('data-settled'));
  });

  it('keeps a cell that finished, ran again and finished again landing', () => {
    const { rerender } = render(<FanOutGrid tasks={TASKS} />);
    const withStatus = (status: FanOutTaskStatus) =>
      TASKS.map((task, index) => (index === 0 ? { ...task, status } : task));
    rerender(<FanOutGrid tasks={withStatus('running')} />);
    rerender(<FanOutGrid tasks={withStatus('completed')} />);
    expect(cells()[0]).not.toHaveAttribute('data-settled');
  });

  it('lets the pointer into the details window only while a task is pinned', async () => {
    render(<FanOutGrid tasks={TASKS} defaultSelectedId="umbrella" />);
    expect(await screen.findByRole('tooltip')).toHaveAttribute('data-pinned');
  });

  it('follows a controlled selection and keeps its details open', async () => {
    render(<FanOutGrid tasks={TASKS} selectedId="acme" />);
    expect(cells()[0]).toHaveAttribute('data-pinned');
    const details = await screen.findByRole('tooltip');
    expect(details).toHaveTextContent('acme.io');
    expect(details).toHaveTextContent('Researcher 1');
    expect(details).toHaveTextContent('700ms');
    expect(details).toHaveTextContent('Series A · 62 people');
  });

  it('says how long the job took once nothing is left to run', () => {
    render(
      <FanOutGrid
        tasks={TASKS.filter((task) => task.status === 'completed' || task.status === 'failed')}
      />
    );
    expect(screen.getByText('Finished in 1s')).toHaveAttribute('data-finished');
  });

  it('formats costs and texts through formatCost and labels', () => {
    render(
      <FanOutGrid
        tasks={TASKS}
        formatCost={(amount) => `${Math.round(amount * 100)} credits`}
        labels={{ title: 'Batch', completed: 'ok' }}
      />
    );
    expect(screen.getByRole('region', { name: 'Batch' })).toBeInTheDocument();
    expect(screen.getByText('4 credits')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3 ok' })).toBeInTheDocument();
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<FanOutGrid tasks={[]} loading />);
    expect(screen.getByRole('group', { name: 'Loading tasks' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    rerender(<FanOutGrid tasks={[]} />);
    expect(screen.getByText('No tasks yet')).toBeInTheDocument();
    rerender(<FanOutGrid tasks={[]} error="The run service did not answer" onRetry={onRetry} />);
    expect(screen.getByText('The run service did not answer')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('announces progress in steps of ten percent and once when finished', () => {
    const queued = Array.from(
      { length: 10 },
      (_, index): FanOutTask => ({
        id: `t${index}`,
        title: `t${index}`,
        status: 'queued',
      })
    );
    const { rerender } = render(<FanOutGrid tasks={queued} />);
    expect(screen.getByRole('status')).toHaveTextContent('');
    const next = queued.map((task, index) =>
      index < 3 ? { ...task, status: 'completed' as const } : task
    );
    rerender(
      <>
        <FanOutGrid tasks={next} />
      </>
    );
    expect(screen.getByRole('status')).toHaveTextContent('3 of 10 done.');
    const all = queued.map((task) => ({ ...task, status: 'completed' as const }));
    rerender(
      <>
        <FanOutGrid tasks={all} />
      </>
    );
    expect(screen.getByRole('status')).toHaveTextContent('Finished: 10 done, 0 failed.');
  });
});
