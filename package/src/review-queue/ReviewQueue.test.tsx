import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { ReviewQueue } from './ReviewQueue';
import {
  DEFAULT_REVIEW_QUEUE_LABELS,
  bodyToText,
  countFilters,
  describeRow,
  formatReviewAge,
  getAgeLevel,
  getFlags,
  matchesFilter,
  sortReviewItems,
  type ReviewQueueItem,
} from './review-queue';

const NOW = Date.UTC(2026, 11, 5, 12, 0, 0);
const min = (minutes: number) => NOW - minutes * 60_000;

const coder = { name: 'coder', displayName: 'Coder', color: 'blue' };
const legal = { name: 'legal', displayName: 'Legal agent', color: 'orange' };

const items: ReviewQueueItem[] = [
  {
    id: 'tag',
    title: 'Tag 14 tickets as Billing',
    kind: 'Triage',
    agent: coder,
    risk: 'low',
    confidence: 0.97,
    createdAt: min(6),
    body: 'Tag tickets 4410–4423 as Billing',
  },
  {
    id: 'merge',
    title: 'Merge #511 – retries for webhook delivery',
    kind: 'Code change',
    agent: coder,
    model: 'GPT-6 Sol',
    risk: 'high',
    confidence: 0.41,
    createdAt: min(28),
    reason: 'Deliveries time out under load',
    files: [
      {
        path: 'src/webhooks/deliver.ts',
        status: 'modified',
        oldContent: 'for (let i = 0; i < 3; i++) {}\n',
        newContent: 'for (let i = 0; i < 10; i++) {}\n',
      },
      {
        path: 'src/queue/config.ts',
        status: 'modified',
        oldContent: 'timeout: 30\n',
        newContent: 'timeout: 60\n',
      },
    ],
    flags: [{ text: 'i < 10', note: 'The last wait is longer than the worker timeout' }],
    sources: [{ label: 'PR #511', href: 'https://example.com/pr/511' }, { label: 'CI run 1204' }],
  },
  {
    id: 'redline',
    title: 'Redline §7.2 Limitation of liability',
    kind: 'Contract clause',
    agent: legal,
    model: 'Opus 5.5',
    risk: 'high',
    confidence: 0.58,
    createdAt: min(18),
    reason: 'Northwind asked for unlimited liability',
    body: [
      'Liability is limited to the fees paid in the ',
      { text: '12 months', note: 'The playbook says 12 months', source: 'Legal playbook' },
      ' before the claim.',
    ],
  },
  {
    id: 'refund',
    title: 'Refund order #4821 for Maya Chen',
    kind: 'Refund',
    agent: coder,
    risk: 'medium',
    confidence: 0.62,
    createdAt: min(9),
    body: 'Refund $129 to the original card',
  },
];

function setup(props: Partial<React.ComponentProps<typeof ReviewQueue>> = {}) {
  const onDecide = jest.fn();
  const onSkip = jest.fn();
  const onUndo = jest.fn();
  const view = render(
    <ReviewQueue
      items={items}
      now={NOW}
      reviewed={24}
      onDecide={onDecide}
      onSkip={onSkip}
      onUndo={onUndo}
      {...props}
    />
  );
  const frame = screen.getByRole('region', { name: 'Review queue' });
  return { ...view, frame, onDecide, onSkip, onUndo };
}

const rowNames = () =>
  screen
    .getAllByRole('option')
    .map((option) => option.textContent ?? '')
    .map((text) => items.find((item) => text.includes(item.title))?.id);

const detailTitle = () => screen.getByRole('heading', { level: 3 }).textContent;

describe('review-queue helpers', () => {
  it('sorts high risk first and then by age, oldest first, or keeps the given order', () => {
    expect(sortReviewItems(items, 'risk').map((item) => item.id)).toEqual([
      'merge',
      'redline',
      'refund',
      'tag',
    ]);
    expect(sortReviewItems(items, 'oldest').map((item) => item.id)).toEqual([
      'merge',
      'redline',
      'refund',
      'tag',
    ]);
    expect(sortReviewItems(items, 'given')).toBe(items);
  });

  it('filters high risk and low confidence and counts each filter', () => {
    expect(items.filter((item) => matchesFilter(item, 'high', 0.7)).map((item) => item.id)).toEqual(
      ['merge', 'redline']
    );
    expect(countFilters(items, 0.7)).toEqual({ all: 4, high: 2, unsure: 3 });
    expect(countFilters(items, 0.5)).toEqual({ all: 4, high: 2, unsure: 1 });
  });

  it('turns the waiting time amber from 75% of the SLA and red past it', () => {
    const sla = 20 * 60_000;
    expect(getAgeLevel(10 * 60_000, sla)).toBe('fresh');
    expect(getAgeLevel(15 * 60_000, sla)).toBe('late');
    expect(getAgeLevel(21 * 60_000, sla)).toBe('overdue');
    expect(getAgeLevel(99, 0)).toBe('fresh');
  });

  it('formats waiting time in minutes, hours and days', () => {
    expect(formatReviewAge(30_000)).toBe('now');
    expect(formatReviewAge(28 * 60_000)).toBe('28m');
    expect(formatReviewAge(3 * 3_600_000 + 5)).toBe('3h');
    expect(formatReviewAge(2 * 86_400_000)).toBe('2d');
  });

  it('joins a flagged body into plain text and collects its flags with the code flags', () => {
    expect(bodyToText(items[2].body)).toBe(
      'Liability is limited to the fees paid in the 12 months before the claim.'
    );
    expect(getFlags(items[2]).map((flag) => flag.text)).toEqual(['12 months']);
    expect(getFlags(items[1]).map((flag) => flag.text)).toEqual(['i < 10']);
  });

  it('describes a row with kind, risk, confidence and waiting time', () => {
    expect(describeRow(items[1], '28m', DEFAULT_REVIEW_QUEUE_LABELS)).toBe(
      'Code change, high risk, 41% confidence, waiting 28m'
    );
  });
});

describe('ReviewQueue', () => {
  it('shows progress, the oldest wait and the queue sorted by risk with the first item open', () => {
    const { frame } = setup({ sla: 20 * 60_000 });
    expect(frame).toHaveTextContent('24 of 28 reviewed');
    const oldest = within(frame).getByText('28m', { selector: '[data-level]:not([aria-hidden])' });
    expect(oldest).toHaveAttribute('data-level', 'overdue');
    expect(rowNames()).toEqual(['merge', 'redline', 'refund', 'tag']);
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
    expect(detailTitle()).toBe('Merge #511 – retries for webhook delivery');
    expect(within(frame).getAllByText('High risk')).toHaveLength(2);
    expect(screen.getAllByRole('option')[0]).toHaveTextContent(
      'Code change, high risk, 41% confidence, waiting 28m'
    );
  });

  it('opens the first file of a code change and unfolds the others on click', async () => {
    setup();
    const [first, second] = screen.getAllByRole('button', { name: /src\// });
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(second).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(second);
    expect(second).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /PR #511/ })).toHaveAttribute(
      'href',
      'https://example.com/pr/511'
    );
    expect(screen.getByRole('button', { name: 'Edit' })).toBeDisabled();
  });

  it('approves with A, hides the item, moves to the next and offers Undo', async () => {
    const { frame, onDecide, onUndo } = setup();
    act(() => frame.focus());
    fireEvent.keyDown(frame, { key: 'a' });
    expect(onDecide).toHaveBeenCalledWith(items[1], { decision: 'approved' });
    expect(detailTitle()).toBe('Redline §7.2 Limitation of liability');
    expect(frame).toHaveTextContent('25 of 28 reviewed');
    expect(
      screen.getByText('Approved: Merge #511 – retries for webhook delivery. 25 of 28 reviewed.')
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Undo/ }));
    expect(onUndo).toHaveBeenCalledWith(items[1], { decision: 'approved' });
    expect(detailTitle()).toBe('Merge #511 – retries for webhook delivery');
    expect(frame).toHaveTextContent('24 of 28 reviewed');
  });

  it('removes a decided row after it closes up', () => {
    jest.useFakeTimers();
    try {
      const { frame } = setup();
      fireEvent.keyDown(frame, { key: 'a' });
      expect(rowNames()).toContain('merge');
      act(() => {
        jest.advanceTimersByTime(400);
      });
      expect(rowNames()).toEqual(['redline', 'refund', 'tag']);
    } finally {
      jest.useRealTimers();
    }
  });

  it('rejects with R and a number key, passing the reason', () => {
    const { frame, onDecide } = setup();
    fireEvent.keyDown(frame, { key: 'r' });
    const group = screen.getByRole('group', { name: 'Why?' });
    expect(
      within(group)
        .getAllByRole('button')
        .map((button) => button.textContent)
    ).toEqual(['1Incorrect', '2Too risky', '3Not allowed', '4Other', 'Cancel']);
    fireEvent.keyDown(group, { key: '2' });
    expect(onDecide).toHaveBeenCalledWith(items[1], { decision: 'rejected', reason: 'Too risky' });
  });

  it('closes the reasons with Escape without deciding', () => {
    const { frame, onDecide } = setup();
    fireEvent.keyDown(frame, { key: 'r' });
    fireEvent.keyDown(screen.getByRole('group', { name: 'Why?' }), { key: 'Escape' });
    expect(screen.queryByRole('group', { name: 'Why?' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    expect(onDecide).not.toHaveBeenCalled();
  });

  it('edits a text proposal and approves it with the new text on Mod+Enter', async () => {
    const { frame, onDecide } = setup({ defaultSelectedId: 'refund' });
    fireEvent.keyDown(frame, { key: 'e' });
    const editor = screen.getByRole('textbox', { name: 'Edit the proposal' });
    expect(editor).toHaveValue('Refund $129 to the original card');
    await userEvent.clear(editor);
    await userEvent.type(editor, 'Refund $99');
    fireEvent.keyDown(editor, { key: 'a' });
    expect(onDecide).not.toHaveBeenCalled();
    fireEvent.keyDown(editor, { key: 'Enter', metaKey: true });
    expect(onDecide).toHaveBeenCalledWith(items[3], { decision: 'approved', text: 'Refund $99' });
  });

  it('skips with S, marks the row and opens the next one', () => {
    const { frame, onSkip } = setup();
    fireEvent.keyDown(frame, { key: 's' });
    expect(onSkip).toHaveBeenCalledWith(items[1]);
    expect(detailTitle()).toBe('Redline §7.2 Limitation of liability');
    expect(screen.getAllByRole('option')[0]).toHaveTextContent('skipped');
  });

  it('walks the queue with J and K', () => {
    const onSelectedChange = jest.fn();
    const { frame } = setup({ onSelectedChange });
    fireEvent.keyDown(frame, { key: 'j' });
    expect(detailTitle()).toBe('Redline §7.2 Limitation of liability');
    expect(onSelectedChange).toHaveBeenLastCalledWith('redline');
    fireEvent.keyDown(frame, { key: 'k' });
    expect(detailTitle()).toBe('Merge #511 – retries for webhook delivery');
  });

  it('keeps the focus inside after Undo, so single keys go on working', async () => {
    const { frame } = setup();
    act(() => frame.focus());
    fireEvent.keyDown(frame, { key: 'a' });
    await userEvent.click(screen.getByRole('button', { name: /Undo/ }));
    expect(screen.queryByRole('button', { name: /Undo/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Approve/ })).toHaveFocus();
  });

  it('moves the focus to Approve when J replaces the flag it was on', () => {
    setup({ defaultSelectedId: 'redline' });
    const flag = screen.getByLabelText('12 months – the agent is unsure');
    act(() => flag.focus());
    fireEvent.keyDown(flag, { key: 'j' });
    expect(detailTitle()).toBe('Refund order #4821 for Maya Chen');
    expect(screen.getByRole('button', { name: /Approve/ })).toHaveFocus();
  });

  it('moves the focus with the selection when J is pressed on a row', () => {
    setup();
    const [first] = screen.getAllByRole('option');
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'j' });
    const second = screen.getAllByRole('option')[1];
    expect(second).toHaveAttribute('aria-selected', 'true');
    expect(second).toHaveFocus();
  });

  it('filters the queue and counts each filter', async () => {
    const onFilterChange = jest.fn();
    setup({ onFilterChange });
    expect(screen.getByRole('radio', { name: /^All/ })).toBeChecked();
    await userEvent.click(screen.getByText('High risk', { selector: '[class*="filterLabel"]' }));
    expect(onFilterChange).toHaveBeenCalledWith('high');
    expect(rowNames()).toEqual(['merge', 'redline']);
  });

  it('marks flagged spans, explains them on focus and reaches them with F', () => {
    const { frame } = setup({ defaultSelectedId: 'redline' });
    const flag = screen.getByLabelText('12 months – the agent is unsure');
    expect(flag.tagName).toBe('MARK');
    fireEvent.keyDown(frame, { key: 'f' });
    expect(flag).toHaveFocus();
    expect(flag).toHaveAttribute('data-open', 'true');
    expect(flag).toHaveAccessibleDescription(/The playbook says 12 months/);
  });

  it('opens the note of a closed flag on the first click and keeps it open on the next', async () => {
    setup({ defaultSelectedId: 'redline' });
    const flag = screen.getByLabelText('12 months – the agent is unsure');
    expect(flag).not.toHaveAttribute('data-open');
    await userEvent.click(flag);
    expect(flag).toHaveAttribute('data-open', 'true');
    await userEvent.click(flag);
    expect(flag).toHaveAttribute('data-open', 'true');
    fireEvent.keyDown(flag, { key: 'Escape' });
    expect(flag).not.toHaveAttribute('data-open');
  });

  it('lets the decided row fade out even when the host drops it from items', () => {
    jest.useFakeTimers();
    try {
      function Host() {
        const [list, setList] = React.useState(items);
        return (
          <ReviewQueue
            items={list}
            now={NOW}
            onDecide={(item) => setList((all) => all.filter((entry) => entry.id !== item.id))}
          />
        );
      }
      render(<Host />);
      fireEvent.keyDown(screen.getByRole('region', { name: 'Review queue' }), { key: 'a' });
      expect(rowNames()).toEqual(['merge', 'redline', 'refund', 'tag']);
      expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-disabled', 'true');
      act(() => {
        jest.advanceTimersByTime(400);
      });
      expect(rowNames()).toEqual(['redline', 'refund', 'tag']);
    } finally {
      jest.useRealTimers();
    }
  });

  it('sets the heading level with headingOrder and puts the item title one below', () => {
    setup({ headingOrder: 3 });
    expect(screen.getByRole('heading', { level: 3, name: 'Review queue' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent(
      'Merge #511 – retries for webhook delivery'
    );
  });

  it('ignores single keys while typing and without shortcuts', () => {
    const onDecide = jest.fn();
    render(<ReviewQueue items={items} now={NOW} shortcuts={false} onDecide={onDecide} />);
    fireEvent.keyDown(screen.getByRole('region', { name: 'Review queue' }), { key: 'a' });
    expect(onDecide).not.toHaveBeenCalled();
  });

  it('says all caught up once the last item is decided', () => {
    const { frame } = setup({ items: [items[0]], reviewed: 3 });
    fireEvent.keyDown(frame, { key: 'a' });
    expect(screen.getByText('All caught up')).toBeInTheDocument();
    expect(
      screen.getByText('4 of 4 reviewed – new items from your agents show up here')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve' })).toBeDisabled();
  });

  it('shows the empty, loading and error states', async () => {
    const { rerender } = render(<ReviewQueue items={[]} now={NOW} />);
    expect(screen.getByText('Nothing to review')).toBeInTheDocument();
    expect(screen.getByText('Nothing waiting')).toBeInTheDocument();

    rerender(<ReviewQueue items={[]} now={NOW} loading />);
    expect(screen.getByRole('status', { name: 'Loading the queue' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'All' })).toBeInTheDocument();

    const onRetry = jest.fn();
    rerender(
      <ReviewQueue items={[]} now={NOW} error="Could not load the queue" onRetry={onRetry} />
    );
    expect(screen.getByText('Could not load the queue')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('takes its labels from the labels prop', () => {
    render(
      <ReviewQueue
        items={items}
        now={NOW}
        labels={{ title: 'Очередь', approve: 'Одобрить', reviewedOf: (total) => `из ${total}` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Очередь' })).toHaveTextContent('0 из 4');
    expect(screen.getByRole('button', { name: 'Одобрить' })).toBeInTheDocument();
  });
});
