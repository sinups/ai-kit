import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { BackgroundTask } from '../types';
import { TaskList } from './TaskList';
import { formatTaskFraction, getTaskRowRing } from './task-list-rows';

const tasks: BackgroundTask[] = [
  {
    id: 'ingest',
    kind: 'workflow',
    title: 'Ingest pipeline',
    status: 'running',
    lastActivity: 'Embedding chunks',
    progress: { value: 2, max: 4 },
  },
  {
    id: 'refund',
    kind: 'agent',
    title: 'Refund review',
    status: 'running',
    lastActivity: 'Approve a $240 refund to Acme',
  },
  {
    id: 'report',
    kind: 'agent',
    title: 'Weekly report',
    status: 'failed',
    description: 'Building 4 charts',
  },
  { id: 'deploy', kind: 'workflow', title: 'Deploy', status: 'queued', blockedBy: ['ingest'] },
];

describe('tasks/TaskList rows helpers', () => {
  it('fills the ring from progress and colors it by status or attention', () => {
    expect(getTaskRowRing(tasks[0])).toEqual({ value: 50, tone: 'running' });
    expect(getTaskRowRing(tasks[1], true)).toEqual({ value: 0, tone: 'attention' });
    expect(getTaskRowRing(tasks[2])).toEqual({ value: 100, tone: 'danger' });
    expect(getTaskRowRing(tasks[3])).toEqual({ value: 0, tone: 'idle' });
    expect(getTaskRowRing({ ...tasks[3], status: 'completed' })).toEqual({
      value: 100,
      tone: 'success',
    });
  });

  it('shows a fraction only for whole counts with a max', () => {
    expect(formatTaskFraction({ value: 2, max: 4 })).toBe('2/4');
    expect(formatTaskFraction({ value: 9, max: 4 })).toBe('4/4');
    expect(formatTaskFraction({ value: 40 })).toBeUndefined();
    expect(formatTaskFraction({ value: 1.5, max: 4 })).toBeUndefined();
    expect(formatTaskFraction({ value: 0, max: 0 })).toBeUndefined();
    expect(formatTaskFraction(undefined)).toBeUndefined();
  });
});

describe('tasks/TaskList rows layout', () => {
  it('renders one flat line per task without groups, search or filter', () => {
    render(<TaskList tasks={tasks} layout="rows" />);
    const list = screen.getByRole('list', { name: 'Background tasks' });
    expect(list.querySelectorAll('li')).toHaveLength(4);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: '2 of 4 done' })).toHaveTextContent('2/4');
    expect(screen.getByText('Embedding chunks')).toBeInTheDocument();
    expect(screen.getByText('Blocked by Ingest pipeline')).toBeInTheDocument();
  });

  it('shows the chip and Open for tasks that need the person', async () => {
    const onSelect = jest.fn();
    render(<TaskList tasks={tasks} layout="rows" attentionIds={['refund']} onSelect={onSelect} />);
    expect(screen.getByText('Needs you')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Open Refund review' }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'refund' }));
  });

  it('stops and retries from the row and selects on click', async () => {
    const onStop = jest.fn();
    const onRetryTask = jest.fn();
    const onSelect = jest.fn();
    render(
      <TaskList
        tasks={tasks}
        layout="rows"
        onStop={onStop}
        onRetryTask={onRetryTask}
        onSelect={onSelect}
        selectedId="report"
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Stop Ingest pipeline' }));
    expect(onStop).toHaveBeenCalledWith(expect.objectContaining({ id: 'ingest' }));
    await userEvent.click(screen.getByRole('button', { name: 'Retry Weekly report' }));
    expect(onRetryTask).toHaveBeenCalledWith(expect.objectContaining({ id: 'report' }));
    expect(screen.queryByRole('button', { name: 'Retry Ingest pipeline' })).not.toBeInTheDocument();

    const current = screen.getByRole('button', { name: /Weekly report/, current: true });
    expect(current).toHaveTextContent('Failed');
    await userEvent.click(screen.getByRole('button', { name: /^Ingest pipeline/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'ingest' }));
  });

  it('limits rows with maxVisible and keeps the Show all toggle', async () => {
    render(<TaskList tasks={tasks} layout="rows" maxVisible={2} />);
    expect(screen.getByRole('list').querySelectorAll('li')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(screen.getByRole('list').querySelectorAll('li')).toHaveLength(4);
  });

  it('shows loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender, container } = render(<TaskList tasks={[]} layout="rows" loading />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<TaskList tasks={[]} layout="rows" error="Runner offline" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Runner offline');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<TaskList tasks={[]} layout="rows" />);
    expect(screen.getByText('No background tasks')).toBeInTheDocument();
  });

  it('names the fraction by the progress label or the fractionName label', () => {
    const labelled: BackgroundTask = {
      ...tasks[0],
      id: 'files',
      progress: { value: 5, max: 8, label: '5 of 8 files' },
    };
    render(
      <TaskList
        tasks={[tasks[0], labelled]}
        layout="rows"
        labels={{ fractionName: (value, max) => `${value} из ${max}` }}
      />
    );
    expect(screen.getByRole('img', { name: '2 из 4' })).toHaveTextContent('2/4');
    expect(screen.getByRole('img', { name: '5 of 8 files' })).toHaveTextContent('5/8');
  });

  it('translates the chip and the button', () => {
    render(
      <TaskList
        tasks={tasks}
        layout="rows"
        attentionIds={['refund']}
        onSelect={jest.fn()}
        labels={{ needsYou: 'Ждёт вас', openTask: 'Открыть' }}
      />
    );
    expect(screen.getByText('Ждёт вас')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Открыть Refund review' })).toBeInTheDocument();
  });
});
