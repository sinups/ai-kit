import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { ToolApprovalsProvider, type ToolApprovals } from '../approvals/approval-context';
import type { ToolPart } from '../types';
import { ApprovalQueue } from './ApprovalQueue';
import {
  answerApprovalRequest,
  getApprovalQueueItems,
  getRunSummary,
  summarizeApprovalQueue,
  DEFAULT_APPROVAL_QUEUE_LABELS,
  type ApprovalQueueItem,
} from './approval-queue';

const items: ApprovalQueueItem[] = [
  {
    id: 'migrate',
    tool: { name: 'run_migration' },
    title: 'Run the database migration',
    agent: 'Coder',
    params: { database: 'prod-eu-1' },
    at: '6m ago',
    decision: 'once',
  },
  {
    id: 'prices',
    tool: { name: 'Edit' },
    title: 'Change prices in pricing.ts',
    agent: 'Coder',
    reason: 'Changes what customers pay from Monday',
    holds: ['Deploy to production', 'Post to #launch'],
  },
  {
    id: 'email',
    tool: { name: 'send_email' },
    server: { name: 'HubSpot' },
    title: 'Email 1,284 trial users',
    agent: 'Growth agent',
    holds: ['Schedule the send'],
  },
];

describe('approval-queue/summarizeApprovalQueue', () => {
  it('keeps open requests in order and lists decided ones newest first', () => {
    const summary = summarizeApprovalQueue(
      [...items, { id: 'late', tool: { name: 'x' }, decision: 'declined' }],
      {}
    );
    expect(summary.pending.map((item) => item.id)).toEqual(['prices', 'email']);
    expect(summary.decided.map((item) => item.id)).toEqual(['late', 'migrate']);
    expect(summary.held).toBe(3);
    expect(summary.status).toBe('waiting');
    expect(getRunSummary(summary, DEFAULT_APPROVAL_QUEUE_LABELS)).toBe(
      'Paused – 3 steps wait on 2 requests'
    );
  });

  it('reads Running for a live run and Done otherwise once nothing is open', () => {
    const done = items.map((item) => ({ ...item, decision: 'once' as const }));
    expect(summarizeApprovalQueue(done, { live: true }).status).toBe('running');
    expect(summarizeApprovalQueue(done, {}).status).toBe('done');
    expect(summarizeApprovalQueue(done, { loading: true }).status).toBe('loading');
  });

  it('never reads Done or Nothing waits on you when the requests could not be loaded', () => {
    const summary = summarizeApprovalQueue([], { error: true });
    expect(summary.status).toBe('error');
    expect(getRunSummary(summary, DEFAULT_APPROVAL_QUEUE_LABELS)).toBe('–');
    expect(summarizeApprovalQueue([], { error: true, loading: true }).status).toBe('loading');
  });
});

describe('approval-queue/provider', () => {
  const parts: ToolPart[] = [
    { type: 'tool-Bash', toolCallId: 'a', toolName: 'Bash', input: { command: 'rm -rf dist' } },
    { type: 'tool-Read', toolCallId: 'b', input: { path: 'a.ts' } },
    { type: 'tool-Edit', toolCallId: 'c', toolName: 'Edit' },
  ];

  it('turns the requests of the provider into items in the order of the calls', () => {
    const approvals: ToolApprovals = {
      a: { reason: 'Deletes files', requestedBy: { name: 'Builder' } },
      c: {
        outcome: { decision: 'approved', scope: 'always' },
        approveOptions: [{ value: 'always', label: 'Always' }],
      },
    };
    const result = getApprovalQueueItems(approvals, parts);
    expect(result.map((item) => item.id)).toEqual(['a', 'c']);
    expect(result[0]).toMatchObject({
      tool: { name: 'Bash' },
      agent: 'Builder',
      reason: 'Deletes files',
      decision: null,
      allowAlways: false,
    });
    expect(result[1]).toMatchObject({ decision: 'always', allowAlways: true });
  });

  it('answers a request through its own callbacks', () => {
    const onApprove = jest.fn();
    const onReject = jest.fn();
    answerApprovalRequest({ onApprove, onReject }, 'once');
    answerApprovalRequest(
      { onApprove, onReject, approveOptions: [{ value: 'once', label: 'Once' }] },
      'once'
    );
    answerApprovalRequest({ onApprove, onReject }, 'always');
    answerApprovalRequest({ onApprove, onReject }, 'declined');
    expect(onApprove.mock.calls).toEqual([[undefined], ['once'], ['always']]);
    expect(onReject).toHaveBeenCalledTimes(1);
  });

  it('shows and answers the requests of ToolApprovalsProvider without items', async () => {
    const onReject = jest.fn();
    render(
      <ToolApprovalsProvider approvals={{ a: { onReject, reason: 'Deletes files' } }}>
        <ApprovalQueue parts={parts} />
      </ToolApprovalsProvider>
    );
    expect(screen.getByRole('group', { name: '1 request waiting, 1 of 1' })).toBeInTheDocument();
    expect(screen.getByText('Deletes files')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Decline/ }));
    expect(onReject).toHaveBeenCalledTimes(1);
  });
});

describe('approval-queue/ApprovalQueue', () => {
  it('shows the counters, the request on top, the steps it holds and the decided list', () => {
    render(<ApprovalQueue items={items} task="Launch the new pricing page" onDecide={jest.fn()} />);

    expect(screen.getByText('Launch the new pricing page')).toBeInTheDocument();
    expect(screen.getAllByText('Waiting on you').length).toBeGreaterThan(0);
    expect(screen.getByText('1/3')).toBeInTheDocument();
    expect(screen.getByText('Paused – 3 steps wait on 2 requests')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: '2 requests waiting, 1 of 2' })).toBeInTheDocument();
    const card = screen.getByRole('group', { name: 'Change prices in pricing.ts' });
    expect(within(card).getByText('Coder')).toBeInTheDocument();
    expect(within(card).getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Holds 2 steps:')).toBeInTheDocument();
    expect(screen.getByText('Deploy to production, Post to #launch')).toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    const decided = screen.getByRole('region', { name: 'Decided' });
    expect(within(decided).getByText('Run the database migration')).toBeInTheDocument();
    expect(within(decided).getByText('Allowed once')).toBeInTheDocument();
  });

  it('pages through the open requests with the pager and the arrow keys', async () => {
    const onCurrentChange = jest.fn();
    render(<ApprovalQueue items={items} onCurrentChange={onCurrentChange} />);

    expect(screen.getByRole('button', { name: 'Previous request' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next request' }));
    expect(onCurrentChange).toHaveBeenLastCalledWith('email');
    expect(screen.getByText('2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next request' })).toBeDisabled();

    const stack = screen.getByRole('group', { name: '2 requests waiting, 2 of 2' });
    fireEvent.keyDown(within(stack).getByRole('button', { name: /Allow once/ }), {
      key: 'ArrowLeft',
    });
    expect(onCurrentChange).toHaveBeenLastCalledWith('prices');
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: /1 of 2/ })).getByRole('button', {
        name: /Allow once/,
      })
    ).toHaveFocus();
  });

  it('keeps the sentence of the card without a title or with a sentence of the host', () => {
    const { rerender } = render(
      <ApprovalQueue items={[{ ...items[1], title: undefined }]} onDecide={jest.fn()} />
    );
    expect(screen.getByRole('group', { name: 'Coder wants to use Edit' })).toBeInTheDocument();
    rerender(
      <ApprovalQueue
        items={[items[1]]}
        cardLabels={{ sentenceWithoutServer: '{agent} asks for {tool}', sentence: '{agent} asks' }}
      />
    );
    expect(screen.getByRole('group', { name: 'Coder asks for Edit' })).toBeInTheDocument();
  });

  it('heads the card with the meta, the title as written and the reason above the arguments', () => {
    render(
      <ApprovalQueue
        items={[
          {
            ...items[1],
            title: 'Ask {tool} for {agent}',
            params: { file: 'src/billing/pricing.ts' },
            at: '1m ago',
          },
        ]}
      />
    );
    const card = screen.getByRole('group', { name: 'Ask {tool} for {agent}' });
    const text = card.textContent ?? '';
    const order = [
      'Coder',
      '1m ago',
      'Ask {tool} for {agent}',
      'Changes what customers pay from Monday',
      'src/billing/pricing.ts',
    ].map((part) => text.indexOf(part));
    expect(within(card).getByRole('button', { name: 'Arguments of the call' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(order.every((position) => position >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('leaves the pager out while one request is open', () => {
    render(<ApprovalQueue items={[items[1]]} />);
    expect(screen.getByRole('group', { name: '1 request waiting, 1 of 1' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next request' })).not.toBeInTheDocument();
    expect(screen.queryByText('1 of 1')).not.toBeInTheDocument();
  });

  it('follows a controlled current request', () => {
    render(<ApprovalQueue items={items} currentId="email" />);
    expect(screen.getByRole('group', { name: 'Email 1,284 trial users' })).toBeInTheDocument();
    expect(screen.getByText('HubSpot · send_email')).toBeInTheDocument();
    expect(screen.getByText('Holds 1 step:')).toBeInTheDocument();
  });

  it('moves a decided request to the list, shows the next one and announces it', async () => {
    const onDecide = jest.fn();
    render(<ApprovalQueue items={items} onDecide={onDecide} />);

    const allow = screen.getByRole('button', { name: /Allow once/ });
    allow.focus();
    await userEvent.click(allow);

    expect(onDecide).toHaveBeenCalledWith('prices', 'once');
    expect(screen.getByRole('group', { name: '1 request waiting, 1 of 1' })).toBeInTheDocument();
    expect(
      screen.getByText('Allowed once: Change prices in pricing.ts. 1 request left.')
    ).toHaveAttribute('aria-live', 'polite');
    const decided = screen.getByRole('region', { name: 'Decided' });
    expect(within(decided).getByText('Change prices in pricing.ts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Allow once/ })).toHaveFocus();
    expect(screen.getByText('2/3')).toBeInTheDocument();
  });

  it('waits for a returned promise and gives the buttons back when it rejects', async () => {
    let reject: (error: Error) => void = () => {};
    const onDecide = jest.fn(
      () =>
        new Promise((_, fail) => {
          reject = fail;
        })
    );
    render(<ApprovalQueue items={items} onDecide={onDecide} />);

    await userEvent.click(screen.getByRole('button', { name: /Decline/ }));
    expect(screen.getByRole('button', { name: /Decline/ })).toHaveAttribute('aria-busy', 'true');
    await act(async () => {
      reject(new Error('offline'));
    });
    expect(screen.getByRole('group', { name: '2 requests waiting, 1 of 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Decline/ })).not.toHaveAttribute('aria-busy');
  });

  it('keeps a request open while the host controls its decision', async () => {
    const controlled = items.map((item) => (item.decision ? item : { ...item, decision: null }));
    const { rerender } = render(<ApprovalQueue items={controlled} onDecide={jest.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /Allow once/ }));
    expect(screen.getByRole('group', { name: '2 requests waiting, 1 of 2' })).toBeInTheDocument();

    rerender(
      <ApprovalQueue
        items={controlled.map((item) =>
          item.id === 'prices' ? { ...item, decision: 'declined' } : item
        )}
        onDecide={jest.fn()}
      />
    );
    expect(screen.getByRole('group', { name: '1 request waiting, 1 of 1' })).toBeInTheDocument();
    expect(screen.getByText('Declined')).toBeInTheDocument();
  });

  it('opens a decided row to show why and with what it was asked', async () => {
    render(<ApprovalQueue items={items} />);
    const row = screen.getByRole('button', { name: /Run the database migration/ });
    expect(row).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(row);
    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('prod-eu-1')).toBeInTheDocument();
  });

  it('leaves out Always allow when the item does not offer it', () => {
    render(<ApprovalQueue items={[{ ...items[1], allowAlways: false }]} />);
    expect(screen.queryByRole('button', { name: /Always allow/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Allow once/ })).toBeInTheDocument();
  });

  it('says when there is nothing to approve and when everything is decided', () => {
    const { rerender } = render(<ApprovalQueue items={[]} />);
    expect(screen.getByText('Nothing to approve')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Decided' })).not.toBeInTheDocument();

    rerender(
      <ApprovalQueue items={items.map((item) => ({ ...item, decision: 'once' as const }))} live />
    );
    expect(screen.getByText('All requests decided')).toBeInTheDocument();
    expect(screen.getAllByText('Running').length).toBeGreaterThan(0);
  });

  it('shows placeholders while loading and the error with Retry', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ApprovalQueue items={items} loading />);
    expect(screen.getByRole('status', { name: 'Loading approvals' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /requests waiting/ })).not.toBeInTheDocument();

    rerender(
      <ApprovalQueue items={items} error="Could not load the approvals" onRetry={onRetry} />
    );
    expect(screen.getByText('Could not load the approvals')).toBeInTheDocument();
    expect(screen.getByText('Not loaded')).toBeInTheDocument();
    expect(screen.queryByText('Done')).not.toBeInTheDocument();
    expect(screen.queryByText('Nothing waits on you')).not.toBeInTheDocument();
    const dashes = screen.getAllByText('–');
    expect(dashes).toHaveLength(3);
    dashes.forEach((dash) => expect(dash).toHaveAttribute('aria-hidden', 'true'));
    expect(screen.getAllByText('Unknown')).toHaveLength(3);
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('takes labels', () => {
    render(
      <ApprovalQueue
        items={items}
        labels={{ title: 'Одобрения', page: (position, total) => `${position} из ${total}` }}
        cardLabels={{ allowOnce: 'Разрешить' }}
      />
    );
    expect(screen.getByText('Одобрения')).toBeInTheDocument();
    expect(screen.getByText('1 из 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Разрешить/ })).toBeInTheDocument();
  });
});
