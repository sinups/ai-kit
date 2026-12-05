import React from 'react';
import { act, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { QueueJob, QueueWorker } from './job-queue';
import { JobQueue } from './JobQueue';

const NOW = 1_000_000;

const WORKERS: QueueWorker[] = [
  { id: 'w1', model: { id: 'sonnet', name: 'Sonnet', version: '5.5' } },
  { id: 'w2', name: 'GPT-6 Sol' },
  { id: 'w3', name: 'Haiku 5' },
];

const JOBS: QueueJob[] = [
  {
    id: 'score',
    name: 'Score lead',
    kind: 'llm',
    status: 'running',
    workerId: 'w1',
    enqueuedAt: NOW - 8000,
    startedAt: NOW - 5000,
    progress: 40,
    detail: 'HubSpot',
    attempt: 1,
    maxAttempts: 3,
  },
  {
    id: 'reply',
    name: 'Draft reply',
    status: 'running',
    enqueuedAt: NOW - 6000,
    startedAt: NOW - 2000,
  },
  {
    id: 'extract',
    name: 'Extract invoice fields',
    kind: 'tool',
    status: 'queued',
    enqueuedAt: NOW - 3500,
  },
  { id: 'search', name: 'Search docs', kind: 'tool', status: 'queued', enqueuedAt: NOW - 2100 },
  {
    id: 'embed',
    name: 'Embed 240 docs',
    kind: 'agent',
    status: 'queued',
    enqueuedAt: NOW - 1500,
    priority: 'high',
  },
  { id: 'late', name: 'Late one', status: 'queued', enqueuedAt: NOW - 100 },
  {
    id: 'old',
    name: 'Old',
    status: 'done',
    enqueuedAt: NOW - 90_000,
    startedAt: NOW - 80_000,
    endedAt: NOW - 30_000,
  },
  {
    id: 'bad',
    name: 'Bad',
    status: 'failed',
    enqueuedAt: NOW - 50_000,
    startedAt: NOW - 40_000,
    endedAt: NOW - 20_000,
  },
];

describe('JobQueue', () => {
  it('shows the stats, the queue, the workers and the bins', () => {
    render(<JobQueue jobs={JOBS} workers={WORKERS} name="agent-jobs" now={NOW} />);
    expect(screen.getByRole('region', { name: 'Queue' })).toBeInTheDocument();
    expect(screen.getByText('agent-jobs')).toBeInTheDocument();
    expect(screen.getByText('Waiting').nextSibling).toHaveTextContent('4');
    expect(screen.getByText('Running').nextSibling).toHaveTextContent('2/3');
    expect(screen.getByText('Sonnet 5.5')).toBeInTheDocument();
    expect(screen.getByText('Idle')).toBeInTheDocument();
    expect(screen.getByText('Done').parentElement?.nextSibling).toHaveTextContent('1');
    expect(screen.getByText('Failed').parentElement?.nextSibling).toHaveTextContent('1');
    expect(screen.getByRole('img', { name: /Queue depth: 4 waiting now/ })).toBeInTheDocument();
  });

  it('orders the queue by priority and folds the rest into marks', () => {
    render(<JobQueue jobs={JOBS} workers={WORKERS} now={NOW} />);
    const queued = screen
      .getAllByRole('button')
      .map((button) => button.getAttribute('aria-label') ?? '')
      .filter((label) => label.includes('in line'));
    expect(queued).toEqual([
      'Embed 240 docs, Sub-agent, 1st in line, 1.5s, high priority',
      'Extract invoice fields, Tool call, 2nd in line, 3.5s',
      'Search docs, Tool call, 3rd in line, 2.1s',
    ]);
    expect(screen.getByRole('listitem', { name: '+1' })).toBeInTheDocument();
  });

  it('keeps one job in the tab order and walks the queue, then the workers', async () => {
    render(<JobQueue jobs={JOBS} workers={WORKERS} now={NOW} />);
    const first = screen.getByRole('button', { name: /^Embed 240 docs/ });
    expect(first).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('button', { name: /^Score lead/ })).toHaveAttribute('tabindex', '-1');
    act(() => first.focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /^Extract invoice fields/ })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: /^Draft reply/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: /^Score lead/ })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(first).toHaveFocus();
  });

  it('opens a job card with its facts and actions', async () => {
    const onCancel = jest.fn();
    const onPromote = jest.fn();
    const onOpenJobChange = jest.fn();
    render(
      <JobQueue
        jobs={JOBS}
        workers={WORKERS}
        now={NOW}
        onCancel={onCancel}
        onPromote={onPromote}
        onOpenJobChange={onOpenJobChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /^Score lead/ }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('LLM call · HubSpot');
    expect(dialog).toHaveTextContent('Waited3.0s');
    expect(dialog).toHaveTextContent('Running5.0s');
    expect(dialog).toHaveTextContent('WorkerSonnet 5.5');
    expect(dialog).toHaveTextContent('Attempt1 of 3');
    expect(onOpenJobChange).toHaveBeenLastCalledWith(
      'score',
      expect.objectContaining({ id: 'score' })
    );
    expect(screen.queryByRole('button', { name: 'Move to front' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledWith(expect.objectContaining({ id: 'score' }));
    expect(onOpenJobChange).toHaveBeenLastCalledWith(null, undefined);

    await userEvent.click(screen.getByRole('button', { name: /^Search docs/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Move to front' }));
    expect(onPromote).toHaveBeenCalledWith(expect.objectContaining({ id: 'search' }));
  });

  it('closes the card on Escape', async () => {
    render(<JobQueue jobs={JOBS} workers={WORKERS} now={NOW} defaultOpenJobId="extract" />);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('pauses and changes the number of workers', async () => {
    const onPausedChange = jest.fn();
    const onConcurrencyChange = jest.fn();
    const { rerender } = render(
      <JobQueue
        jobs={JOBS}
        workers={WORKERS}
        now={NOW}
        onPausedChange={onPausedChange}
        onConcurrencyChange={onConcurrencyChange}
        maxConcurrency={3}
      />
    );
    const pause = screen.getByRole('button', { name: 'Pause the queue' });
    expect(pause).not.toHaveAttribute('aria-pressed');
    await userEvent.click(pause);
    expect(onPausedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'One worker more' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'One worker less' }));
    expect(onConcurrencyChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('group', { name: 'Workers' })).toHaveTextContent('3');

    rerender(
      <JobQueue jobs={JOBS} workers={WORKERS} now={NOW} paused onPausedChange={onPausedChange} />
    );
    expect(screen.getByRole('button', { name: 'Resume the queue' })).toHaveTextContent('Resume');
    expect(screen.getByRole('status')).toHaveTextContent('Queue paused');
    expect(screen.getAllByText('Paused').length).toBeGreaterThan(1);
  });

  it('counts down a rate limit and flags backpressure', () => {
    render(
      <JobQueue
        jobs={JOBS}
        workers={WORKERS}
        now={NOW}
        backpressure={2}
        rateLimits={[{ from: NOW - 1000, until: NOW + 8200, label: 'Token limit 2M/min' }]}
      />
    );
    expect(screen.getByText('Rate limited · 9s')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Rate limited – workers paused');
    expect(screen.getByText('Waiting').closest('[data-tone]')).toHaveAttribute(
      'data-tone',
      'warning'
    );
  });

  it('shows an empty queue, no workers, loading and an error', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<JobQueue jobs={[]} workers={WORKERS} now={NOW} />);
    expect(screen.getByText('Nothing waiting')).toBeInTheDocument();
    expect(screen.getAllByText('Idle')).toHaveLength(4);
    expect(screen.getByRole('status')).toHaveTextContent('Queue idle, nothing to run');

    const onConcurrencyChange = jest.fn();
    rerender(
      <JobQueue
        jobs={[]}
        workers={[]}
        now={NOW}
        minConcurrency={0}
        onConcurrencyChange={onConcurrencyChange}
      />
    );
    expect(screen.getByText('No workers')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'One worker more' }));
    expect(onConcurrencyChange).toHaveBeenCalledWith(1);

    rerender(<JobQueue jobs={[]} workers={WORKERS} now={NOW} loading />);
    expect(screen.getByRole('status', { name: 'Loading the queue' })).toBeInTheDocument();

    rerender(
      <JobQueue jobs={[]} workers={WORKERS} now={NOW} error="Queue unreachable" onRetry={onRetry} />
    );
    expect(screen.getByText('Queue unreachable')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes host-measured numbers and labels', () => {
    render(
      <JobQueue
        jobs={JOBS}
        workers={WORKERS}
        now={NOW}
        throughput={83}
        waitP95={13_000}
        totals={{ done: 137, failed: 3 }}
        labels={{ waiting: 'В очереди', title: 'Очередь' }}
      />
    );
    expect(screen.getByRole('region', { name: 'Очередь' })).toBeInTheDocument();
    expect(screen.getByText('В очереди')).toBeInTheDocument();
    expect(screen.getByText('Throughput').nextSibling).toHaveTextContent('83/min');
    expect(screen.getByText('Wait p95').nextSibling).toHaveTextContent('13s');
    expect(screen.getByText('137')).toBeInTheDocument();
  });
});
