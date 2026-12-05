import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act } from '@testing-library/react';
import type { ThreadMessage } from './comments';
import { AgentCommentThread } from './AgentCommentThread';

const NOW = new Date('2026-12-05T12:00:00Z').getTime();
const atlas = { name: 'Atlas', agent: true };
const lena = { name: 'Lena Lindqvist', avatar: 'lena.jpg' };

const MESSAGES: ThreadMessage[] = [
  { id: 'm1', author: lena, createdAt: NOW - 180000, text: '/edit Rename every customer, @Atlas' },
  {
    id: 'm2',
    author: atlas,
    createdAt: NOW - 60000,
    report: {
      status: 'success',
      label: 'Edit completed',
      details: ['Renamed 12 mentions', 'Kept customer support'],
    },
  },
];

describe('AgentCommentThread', () => {
  it('shows the title, the count, the messages, the command and the mention', () => {
    render(<AgentCommentThread messages={MESSAGES} now={NOW} />);
    expect(screen.getByRole('region', { name: 'Comment' })).toBeInTheDocument();
    expect(screen.getByText('2 messages')).toBeInTheDocument();
    expect(screen.getByText('Lena Lindqvist')).toBeInTheDocument();
    expect(screen.getByText('3min ago').closest('time')).toHaveAttribute(
      'datetime',
      new Date(NOW - 180000).toISOString()
    );
    expect(document.querySelector('[data-command="edit"]')).toBeInTheDocument();
    expect(screen.getByText('@Atlas')).toHaveClass('mention');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('folds the report details open and closed', async () => {
    const onChange = jest.fn();
    render(<AgentCommentThread messages={MESSAGES} now={NOW} onOpenReportIdsChange={onChange} />);
    const line = screen.getByRole('button', { name: 'Show details: Edit completed' });
    expect(line).toHaveAttribute('aria-expanded', 'false');
    const details = document.getElementById(line.getAttribute('aria-controls')!)!;
    expect(details).toHaveAttribute('inert');
    await userEvent.click(line);
    expect(line).toHaveAttribute('aria-expanded', 'true');
    expect(details).not.toHaveAttribute('inert');
    expect(onChange).toHaveBeenLastCalledWith(['m2']);
    await userEvent.click(line);
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('opens the reports named in defaultOpenReportIds', () => {
    render(<AgentCommentThread messages={MESSAGES} now={NOW} defaultOpenReportIds={['m2']} />);
    expect(screen.getByRole('button', { name: 'Edit completed' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('sends a reply on Enter, clears the field and keeps Shift+Enter as a line break', async () => {
    const onReply = jest.fn();
    render(
      <AgentCommentThread messages={MESSAGES} now={NOW} onReply={onReply} assistant={atlas} />
    );
    const field = screen.getByRole('textbox', { name: 'Reply' });
    expect(field).toHaveAttribute('placeholder', 'Reply, or ask @Atlas…');
    expect(screen.getByRole('button', { name: 'Send reply' })).toBeDisabled();
    await userEvent.type(field, '  @Atlas fix it{Shift>}{Enter}{/Shift}too');
    expect(onReply).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onReply).toHaveBeenCalledWith('@Atlas fix it\ntoo');
    expect(field).toHaveValue('');
  });

  it('puts the text back when the reply fails', async () => {
    let fail: (reason: unknown) => void = () => {};
    const onReply = jest.fn(
      () =>
        new Promise((_, reject) => {
          fail = reject;
        })
    );
    render(<AgentCommentThread messages={MESSAGES} now={NOW} onReply={onReply} />);
    const field = screen.getByRole('textbox', { name: 'Reply' });
    await userEvent.type(field, 'hello');
    await userEvent.click(screen.getByRole('button', { name: 'Send reply' }));
    expect(field).toHaveValue('');
    await act(async () => fail(new Error('offline')));
    expect(field).toHaveValue('hello');
    expect(screen.getByRole('alert')).toHaveTextContent('The reply was not sent. Try again.');
  });

  it('controls the draft', async () => {
    function Controlled() {
      const [draft, setDraft] = useState('start');
      return (
        <>
          <AgentCommentThread
            messages={MESSAGES}
            draft={draft}
            onDraftChange={setDraft}
            onReply={() => {}}
          />
          <output>{draft}</output>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Reply' }), '!');
    expect(document.querySelector('output')).toHaveTextContent('start!');
  });

  it('shows thinking and announces the answer once it arrives', async () => {
    const pending: ThreadMessage = { id: 'm3', author: atlas, pending: true };
    function Live() {
      const [messages, setMessages] = useState(MESSAGES);
      return (
        <>
          <button type="button" onClick={() => setMessages([...MESSAGES, pending])}>
            ask
          </button>
          <button
            type="button"
            onClick={() => setMessages([...MESSAGES, { ...pending, pending: false, text: 'Done' }])}
          >
            answer
          </button>
          <AgentCommentThread messages={messages} now={NOW} />
        </>
      );
    }
    render(<Live />);
    expect(screen.getByRole('status')).toHaveTextContent('');
    await userEvent.click(screen.getByRole('button', { name: 'ask' }));
    expect(screen.getByText('Thinking…')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Atlas is thinking');
    expect(document.querySelector('li[data-fresh]')).toBeInTheDocument();
    expect(document.querySelectorAll('li[data-fresh]')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'answer' }));
    expect(screen.getByText('Done')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Atlas replied');
  });

  it('shows the close button, loading, error and empty states', async () => {
    const onClose = jest.fn();
    const onRetry = jest.fn();
    const { rerender } = render(<AgentCommentThread messages={[]} loading onClose={onClose} />);
    expect(screen.getByRole('region', { name: 'Comment' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading the thread');
    await userEvent.click(screen.getByRole('button', { name: 'Close comment' }));
    expect(onClose).toHaveBeenCalled();
    rerender(
      <AgentCommentThread
        messages={[]}
        error="Could not load"
        onRetry={onRetry}
        titleOrder={2}
        labels={{ retry: 'Try again' }}
      />
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Comment' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Try again/ }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<AgentCommentThread messages={[]} onReply={() => {}} />);
    expect(screen.getByText('No messages yet')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Reply' })).toBeInTheDocument();
  });

  it('takes a composer and labels', () => {
    render(
      <AgentCommentThread
        messages={MESSAGES}
        composer={<input aria-label="Custom" />}
        labels={{ title: 'Kommentar', count: (n) => `${n} Nachrichten` }}
      />
    );
    expect(screen.getByRole('region', { name: 'Kommentar' })).toBeInTheDocument();
    expect(screen.getByText('2 Nachrichten')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Custom' })).toBeInTheDocument();
  });

  it('renders markdown answers and a report without details as plain text', () => {
    render(
      <AgentCommentThread
        now={NOW}
        messages={[
          { id: 'a', author: atlas, text: '**Bold** answer', markdown: true },
          { id: 'b', author: atlas, report: { status: 'running', label: 'Checking links' } },
        ]}
      />
    );
    expect(screen.getByText('Bold').tagName).toBe('STRONG');
    expect(screen.getByText('Checking links')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Checking links/ })).not.toBeInTheDocument();
  });
});
