import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { ParallelAttempt } from './parallel-attempts';
import { ParallelAttempts } from './ParallelAttempts';

const T0 = new Date('2026-12-05T12:00:00Z').getTime();

const RUNNING: ParallelAttempt[] = [
  {
    id: 'opus',
    model: { id: 'opus', name: 'Opus', version: '5.5' },
    approach: 'Add a retry with backoff',
    status: 'running',
    progress: 39,
    step: 'Writing the retry',
    cost: 0.12,
  },
  {
    id: 'gpt',
    model: { id: 'gpt', name: 'GPT-6 Sol' },
    approach: 'Mock the payment API',
    status: 'running',
    progress: 48,
    step: 'Writing the mock',
    cost: 0.13,
  },
  {
    id: 'gemini',
    model: { id: 'gemini', name: 'Gemini 3.8 Pro' },
    approach: 'Wait for the network to settle',
    status: 'queued',
  },
];

const SETTLED: ParallelAttempt[] = [
  {
    ...RUNNING[0],
    status: 'done',
    score: 78,
    note: '20/20 runs green · adds 1.4s per test',
    startedAt: T0,
    endedAt: T0 + 156_000,
    cost: 0.31,
  },
  {
    ...RUNNING[1],
    status: 'done',
    score: 94,
    note: '20/20 runs green · suite 30% faster',
    startedAt: T0,
    endedAt: T0 + 126_000,
    cost: 0.27,
  },
  {
    ...RUNNING[2],
    status: 'failed',
    progress: 62,
    note: 'Still flaky – 3 of 20 runs failed',
    startedAt: T0,
    endedAt: T0 + 104_000,
    cost: 0.18,
  },
];

const rows = () => screen.getAllByRole('listitem');

describe('ParallelAttempts', () => {
  it('shows the race with its header, steps, percentages and costs', () => {
    render(<ParallelAttempts attempts={RUNNING} task="Fix the flaky checkout test" />);
    expect(screen.getByRole('region', { name: 'Best of 3' })).toBeInTheDocument();
    expect(screen.getByText('Fix the flaky checkout test')).toBeInTheDocument();
    expect(screen.getByText(/of 3 done/).textContent).toBe('0 of 3 done');
    expect(screen.getByText('$0.25')).toBeInTheDocument();
    expect(screen.getByText('Opus 5.5')).toBeInTheDocument();
    expect(screen.getByText('Writing the retry')).toBeInTheDocument();
    expect(screen.getByText('Waiting to start')).toBeInTheDocument();
    expect(rows()[0]).toHaveTextContent('progress 39%');
    expect(rows()[2]).toHaveAttribute('data-quiet');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByText('Best')).not.toBeInTheDocument();
  });

  it('marks the best, picks it on its own and lets the others step back', () => {
    render(<ParallelAttempts attempts={SETTLED} />);
    const [opus, gpt, gemini] = rows();
    expect(gpt).toHaveAttribute('data-picked');
    expect(gpt).toHaveAttribute('data-best');
    expect(gpt).toHaveTextContent('Best');
    expect(opus).toHaveAttribute('data-quiet');
    expect(gemini).toHaveAttribute('data-quiet');
    expect(screen.getByRole('button', { name: 'Using GPT-6 Sol, score 94' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    const use = screen.getByRole('button', { name: 'Use Opus 5.5, score 78' });
    expect(use).not.toHaveAttribute('aria-disabled');
    expect(use).not.toHaveAttribute('aria-pressed');
    expect(gemini).toHaveTextContent('Failed');
    expect(gemini).toHaveTextContent('Still flaky – 3 of 20 runs failed');
    expect(opus).toHaveTextContent('2m 36s · $0.31');
    expect(screen.queryByRole('button', { name: /Gemini/ })).not.toBeInTheDocument();
    expect(screen.getByText(/of 3 done/).textContent).toBe('3 of 3 done');
  });

  it('picks another attempt with the keyboard and keeps focus on its button', async () => {
    const onPick = jest.fn();
    render(<ParallelAttempts attempts={SETTLED} onPick={onPick} />);
    await userEvent.tab();
    const use = screen.getByRole('button', { name: 'Use Opus 5.5, score 78' });
    expect(use).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: 'opus' }));
    expect(use).toHaveFocus();
    expect(use).toHaveAttribute('aria-disabled', 'true');
    expect(use).toHaveAccessibleName('Using Opus 5.5, score 78');
    expect(rows()[1]).toHaveAttribute('data-quiet');
    expect(rows()[1]).toHaveTextContent('Best');
  });

  it('follows a controlled pick and leaves the choice to the host', async () => {
    const onPick = jest.fn();
    const { rerender } = render(
      <ParallelAttempts attempts={SETTLED} picked={null} onPick={onPick} />
    );
    expect(rows().some((row) => row.hasAttribute('data-picked'))).toBe(false);
    expect(rows().some((row) => row.hasAttribute('data-quiet') && row !== rows()[2])).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Use Opus 5.5, score 78' }));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: 'opus' }));
    expect(rows()[0]).not.toHaveAttribute('data-picked');
    rerender(<ParallelAttempts attempts={SETTLED} picked="opus" onPick={onPick} />);
    expect(rows()[0]).toHaveAttribute('data-picked');
  });

  it('does not pick on its own without autoPick and starts from defaultPicked', () => {
    const { unmount } = render(<ParallelAttempts attempts={SETTLED} autoPick={false} />);
    expect(rows().some((row) => row.hasAttribute('data-picked'))).toBe(false);
    unmount();
    render(<ParallelAttempts attempts={SETTLED} defaultPicked="opus" />);
    expect(rows()[0]).toHaveAttribute('data-picked');
  });

  it('falls back to the best when defaultPicked is not a done attempt', () => {
    render(<ParallelAttempts attempts={SETTLED} defaultPicked="gemini" />);
    expect(rows()[1]).toHaveAttribute('data-picked');
    expect(rows()[2]).not.toHaveAttribute('data-picked');
  });

  it('does not pick again when the attempt in use is pressed', async () => {
    const onPick = jest.fn();
    render(<ParallelAttempts attempts={SETTLED} onPick={onPick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Using GPT-6 Sol, score 94' }));
    expect(onPick).not.toHaveBeenCalled();
  });

  it('marks the attempt in use without buttons when read-only', () => {
    render(<ParallelAttempts attempts={SETTLED} readOnly />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(rows()[1]).toHaveTextContent('In use');
  });

  it('formats costs and translates every text', () => {
    render(
      <ParallelAttempts
        attempts={SETTLED}
        title="Три попытки"
        formatCost={(amount) => `${amount.toFixed(2)} €`}
        labels={{ best: 'Лучшая', done: (finished, total) => `${finished} из ${total}` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Три попытки' })).toBeInTheDocument();
    expect(screen.getByText('0.76 €')).toBeInTheDocument();
    expect(screen.getByText('Лучшая')).toBeInTheDocument();
    expect(screen.getByText(/из 3/).textContent).toBe('3 из 3');
  });

  it('shows loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ParallelAttempts attempts={[]} loading />);
    expect(screen.getByRole('list', { name: 'Loading attempts' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    expect(screen.queryByText(/done/)).not.toBeInTheDocument();
    rerender(<ParallelAttempts attempts={[]} />);
    expect(screen.getByText('No attempts yet')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Parallel attempts' })).toBeInTheDocument();
    rerender(
      <ParallelAttempts attempts={[]} error="Could not load the attempts" onRetry={onRetry} />
    );
    expect(screen.getByText('Could not load the attempts')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('keeps long names on one line with the full text in a title', () => {
    const long =
      'A very long approach that rewrites the whole checkout flow and its tests from scratch';
    render(<ParallelAttempts attempts={[{ ...RUNNING[0], approach: long, step: long }]} />);
    expect(screen.getByTitle(`Opus 5.5 · ${long}`)).toBeInTheDocument();
    expect(screen.getAllByTitle(long).length).toBe(1);
  });
});
