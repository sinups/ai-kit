import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import { DecisionInbox } from './DecisionInbox';
import {
  DEFAULT_DECISION_INBOX_LABELS,
  countOpenDecisions,
  findNextFolded,
  resolveAnswer,
  type DecisionInboxItem,
} from './decision-inbox';

const items: DecisionInboxItem[] = [
  {
    id: 'rollout',
    title: 'Roll out the new onboarding to everyone?',
    detail: 'Test won with +8% activation · 2 weeks of data',
    primary: 'Roll out',
    secondary: 'Keep testing',
  },
  {
    id: 'renewal',
    title: 'Renew Figma for the design team?',
    detail: '12 seats · $1,800 per year · renews in 5 days',
    primary: 'Renew',
    secondary: 'Change seats',
  },
  {
    id: 'refund',
    title: 'Refund the duplicate charge for Acme?',
    primary: 'Refund',
    secondary: 'Ask finance',
    collapsed: true,
  },
];

const head = () => screen.getByRole('region');

describe('decision-inbox helpers', () => {
  it('reads the answer of the host before the remembered one', () => {
    expect(resolveAnswer({ ...items[0], answer: null }, { rollout: 'primary' })).toBeNull();
    expect(resolveAnswer(items[0], { rollout: 'secondary' })).toBe('secondary');
    expect(resolveAnswer({ ...items[0], answer: 'primary' }, {})).toBe('primary');
  });

  it('counts open decisions', () => {
    expect(countOpenDecisions(items)).toBe(3);
    expect(countOpenDecisions(items, { rollout: 'primary' })).toBe(2);
  });

  it('finds the next folded decision after the answered one, then before it', () => {
    const folded = (item: DecisionInboxItem) => Boolean(item.collapsed);
    expect(findNextFolded(items, 'rollout', folded)?.id).toBe('refund');
    const first = [{ ...items[0], collapsed: true }, items[1]];
    expect(findNextFolded(first, 'renewal', folded)?.id).toBe('rollout');
    expect(findNextFolded(items, 'refund', folded)).toBeUndefined();
  });

  it('writes the heading and the announcement in plain English', () => {
    expect(DEFAULT_DECISION_INBOX_LABELS.pending(1)).toBe('1 needs your input');
    expect(DEFAULT_DECISION_INBOX_LABELS.pending(2)).toBe('2 need your input');
    expect(DEFAULT_DECISION_INBOX_LABELS.announce('Renew', 'Renew Figma?', 0)).toBe(
      'Renew: Renew Figma? No decisions left.'
    );
  });
});

describe('DecisionInbox', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('names the region by the count and shows two answers per open decision', () => {
    render(<DecisionInbox items={items} />);
    expect(head()).toHaveAccessibleName('3 need your input');
    expect(screen.getByRole('button', { name: 'Roll out' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep testing' })).toBeInTheDocument();
    expect(screen.getByText('12 seats · $1,800 per year · renews in 5 days')).toBeInTheDocument();
  });

  it('shows a folded decision as one line that opens and moves the focus to its first answer', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<DecisionInbox items={items} />);
    const folded = screen.getByRole('button', { name: 'Refund the duplicate charge for Acme?' });
    expect(folded).not.toHaveAttribute('aria-expanded');
    expect(screen.queryByRole('button', { name: 'Refund' })).not.toBeInTheDocument();
    await user.click(folded);
    const refund = screen.getByRole('button', { name: 'Refund' });
    expect(refund).toHaveFocus();
  });

  it('confirms an answer, announces it, then folds the decision away and opens the next folded one', async () => {
    const onDecide = jest.fn();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<DecisionInbox items={items} onDecide={onDecide} />);
    await user.click(screen.getByRole('button', { name: 'Roll out' }));
    expect(onDecide).toHaveBeenCalledWith('rollout', 'primary', items[0]);
    expect(head()).toHaveAccessibleName('2 need your input');
    expect(screen.getByText('Answered:', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Roll out: Roll out the new onboarding to everyone? 2 decisions left.'
    );
    const row = document.querySelector('[data-state="answered"]');
    expect(row).not.toBeNull();
    act(() => {
      jest.advanceTimersByTime(1200);
    });
    expect(document.querySelector('[data-state="gone"]')).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Keep testing' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refund' })).toBeInTheDocument();
  });

  it('keeps the focus inside after an answer: on the confirmation, then on the next decision', async () => {
    render(<DecisionInbox items={items.slice(0, 2)} />);
    const rollout = screen.getByRole('button', { name: 'Roll out' });
    rollout.focus();
    fireEvent.click(rollout);
    expect(document.activeElement).toHaveAttribute('data-chip');
    act(() => {
      jest.advanceTimersByTime(1200);
    });
    expect(screen.getByRole('button', { name: 'Renew' })).toHaveFocus();
  });

  it('reads All caught up and focuses the empty line once the last decision folds away', () => {
    render(<DecisionInbox items={[items[1]]} />);
    const renew = screen.getByRole('button', { name: 'Renew' });
    renew.focus();
    fireEvent.click(renew);
    expect(head()).toHaveAccessibleName('All caught up');
    act(() => {
      jest.advanceTimersByTime(1200);
    });
    const empty = screen.getByText(DEFAULT_DECISION_INBOX_LABELS.empty);
    expect(empty).toHaveFocus();
  });

  it('keeps answered decisions with their confirmation when asked', () => {
    render(<DecisionInbox items={[items[1]]} keepAnswered />);
    fireEvent.click(screen.getByRole('button', { name: 'Change seats' }));
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(document.querySelector('[data-state="answered"]')).not.toBeNull();
    expect(screen.getByText('Change seats')).toBeVisible();
    expect(screen.queryByText(DEFAULT_DECISION_INBOX_LABELS.empty)).not.toBeInTheDocument();
  });

  it('waits on a promise and gives the buttons back when it fails', async () => {
    let reject: (error: Error) => void = () => {};
    const onDecide = jest.fn(
      () =>
        new Promise((_, fail) => {
          reject = fail;
        })
    );
    render(<DecisionInbox items={[items[1]]} onDecide={onDecide} />);
    fireEvent.click(screen.getByRole('button', { name: 'Renew' }));
    expect(screen.getByRole('button', { name: 'Change seats' })).toBeDisabled();
    expect(head()).toHaveAccessibleName('1 needs your input');
    await act(async () => {
      reject(new Error('offline'));
    });
    expect(screen.getByRole('button', { name: 'Change seats' })).toBeEnabled();
    expect(document.querySelector('[data-state="answered"]')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent(DEFAULT_DECISION_INBOX_LABELS.answerFailed);
    expect(screen.getByRole('button', { name: 'Renew' })).toHaveAccessibleDescription(
      DEFAULT_DECISION_INBOX_LABELS.answerFailed
    );
  });

  it('records the answer once the promise resolves', async () => {
    let resolve: () => void = () => {};
    const onDecide = jest.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        })
    );
    render(<DecisionInbox items={[items[1]]} onDecide={onDecide} />);
    fireEvent.click(screen.getByRole('button', { name: 'Renew' }));
    await act(async () => {
      resolve();
    });
    expect(head()).toHaveAccessibleName('All caught up');
  });

  it('leaves the answer to the host when it is null and follows the host when it sets one', () => {
    function Host() {
      const [answer, setAnswer] = React.useState<'primary' | null>(null);
      return (
        <>
          <button type="button" onClick={() => setAnswer('primary')}>
            Host answers
          </button>
          <DecisionInbox items={[{ ...items[1], answer }]} />
        </>
      );
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: 'Renew' }));
    expect(head()).toHaveAccessibleName('1 needs your input');
    fireEvent.click(screen.getByRole('button', { name: 'Host answers' }));
    expect(head()).toHaveAccessibleName('All caught up');
    expect(document.querySelector('[data-state="answered"]')).not.toBeNull();
    act(() => {
      jest.advanceTimersByTime(1200);
    });
    expect(document.querySelector('[data-state="gone"]')).not.toBeNull();
  });

  it('does not show decisions that arrive already answered', () => {
    render(<DecisionInbox items={[{ ...items[0], answer: 'primary' }, items[1]]} />);
    expect(document.querySelector('[data-state="gone"]')).not.toBeNull();
    expect(head()).toHaveAccessibleName('1 needs your input');
  });

  it('hides decisions that come in already answered after the first render', () => {
    function Host() {
      const [loaded, setLoaded] = React.useState<DecisionInboxItem[]>([]);
      return (
        <>
          <button
            type="button"
            onClick={() => setLoaded([{ ...items[0], answer: 'secondary' }, items[1]])}
          >
            Load
          </button>
          <DecisionInbox items={loaded} />
        </>
      );
    }
    render(<Host />);
    fireEvent.click(screen.getByRole('button', { name: 'Load' }));
    expect(document.querySelector('[data-state="gone"]')).not.toBeNull();
    expect(document.querySelector('[data-state="answered"]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('shows the empty line with no decisions at all', () => {
    render(<DecisionInbox items={[]} />);
    expect(head()).toHaveAccessibleName('All caught up');
    expect(screen.getByText(DEFAULT_DECISION_INBOX_LABELS.empty)).toBeInTheDocument();
  });

  it('shows placeholders while loading', () => {
    render(<DecisionInbox loading items={items} />);
    expect(screen.getByRole('status', { name: 'Loading decisions' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Roll out' })).not.toBeInTheDocument();
  });

  it('shows the error with Retry instead of the decisions', async () => {
    const onRetry = jest.fn();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<DecisionInbox items={items} error="Could not load decisions" onRetry={onRetry} />);
    expect(head()).toHaveAccessibleName('Decisions not loaded');
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load decisions');
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes labels', () => {
    render(
      <DecisionInbox
        items={items.slice(0, 1)}
        labels={{ pending: (count) => `${count} à décider` }}
      />
    );
    expect(head()).toHaveAccessibleName('1 à décider');
  });
});
