import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { AgentMessageData } from '../types';
import { AgentMessage } from './AgentMessage';

const MESSAGE: AgentMessageData = {
  id: 'm1',
  from: { name: 'tests', color: 'teal' },
  to: { name: 'reviewer', color: 'grape' },
  summary: '2 tests fail',
  content: 'Expected 129.6, received 132',
  timestamp: new Date(2026, 8, 17, 14, 5),
};

const formatTime = (date: Date) =>
  `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;

describe('tasks/AgentMessage', () => {
  it('shows sender, recipient, time and expands the content', async () => {
    render(<AgentMessage message={MESSAGE} formatTime={formatTime} />);

    expect(screen.getByText('tests')).toBeInTheDocument();
    expect(screen.getByText('reviewer')).toBeInTheDocument();
    expect(screen.getByText('14:05')).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Show message' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Hide message' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('renders a broadcast without a toggle when there is no extra content', () => {
    render(
      <AgentMessage
        message={{ id: 'm2', from: { name: 'lead' }, summary: 'Wrap up in 5 minutes' }}
        labels={{ broadcast: 'all agents' }}
      />
    );
    expect(screen.getByText('all agents')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('reads the route as a sentence: sender, the word for "to", recipient', () => {
    const { container, rerender } = render(<AgentMessage message={MESSAGE} />);
    const route = () => container.querySelector('svg + span')?.parentElement?.textContent;
    expect(route()).toMatch(/^\s*to\s*reviewer$/);
    rerender(<AgentMessage message={MESSAGE} labels={{ messageTo: 'an' }} />);
    expect(screen.getByText('an', { exact: false })).toBeInTheDocument();
    rerender(
      <AgentMessage
        message={{ id: 'm2', from: { name: 'lead' }, summary: 'Wrap up' }}
        labels={{ broadcast: 'all agents' }}
      />
    );
    expect(route()).toMatch(/^\s*to\s*all agents$/);
  });

  it('keeps the closed content out of reach and points the toggle at it', async () => {
    render(<AgentMessage message={MESSAGE} />);
    const toggle = screen.getByRole('button', { name: 'Show message' });
    const region = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(region).not.toBeNull();
    expect(region).toContainElement(screen.getByText('Expected 129.6, received 132'));
    expect(region).toHaveAttribute('aria-hidden', 'true');
    expect(region).toHaveAttribute('inert');

    await userEvent.click(toggle);
    expect(region).toHaveAttribute('aria-hidden', 'false');
    expect(region).not.toHaveAttribute('inert');
    expect(toggle).toHaveFocus();
  });

  it('starts open with defaultExpanded', () => {
    render(<AgentMessage message={MESSAGE} defaultExpanded />);
    expect(screen.getByRole('button', { name: 'Hide message' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('follows the expanded prop and reports presses', async () => {
    const onExpandedChange = jest.fn();
    const { rerender } = render(
      <AgentMessage message={MESSAGE} expanded={false} onExpandedChange={onExpandedChange} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Show message' }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Show message' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );

    rerender(<AgentMessage message={MESSAGE} expanded onExpandedChange={onExpandedChange} />);
    expect(screen.getByRole('button', { name: 'Hide message' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('works as a controlled message in a list where one is open', async () => {
    function OneOpen() {
      const [openId, setOpenId] = useState<string | null>(null);
      return (
        <>
          {['a', 'b'].map((id) => (
            <AgentMessage
              key={id}
              message={{ ...MESSAGE, id, summary: `summary ${id}` }}
              expanded={openId === id}
              onExpandedChange={(open) => setOpenId(open ? id : null)}
            />
          ))}
        </>
      );
    }
    render(<OneOpen />);
    const [first, second] = screen.getAllByRole('button', { name: 'Show message' });
    await userEvent.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(second);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveAttribute('aria-expanded', 'true');
  });

  it('hides the toggle when the content repeats the summary', () => {
    render(<AgentMessage message={{ ...MESSAGE, content: MESSAGE.summary }} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getAllByText('2 tests fail')).toHaveLength(1);
  });

  it('marks the time up with a machine-readable moment', () => {
    render(<AgentMessage message={MESSAGE} formatTime={formatTime} />);
    const time = screen.getByText('14:05');
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('dateTime', new Date(2026, 8, 17, 14, 5).toISOString());
  });

  it('formats the time in the user locale by default', () => {
    const timestamp = new Date(2026, 8, 17, 9, 7);
    render(<AgentMessage message={{ ...MESSAGE, timestamp }} />);
    const expected = timestamp.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('shows no time when the timestamp is missing or invalid', () => {
    const { rerender, container } = render(
      <AgentMessage message={{ ...MESSAGE, timestamp: undefined }} />
    );
    expect(container.querySelector('time')).toBeNull();
    rerender(<AgentMessage message={{ ...MESSAGE, timestamp: Number.NaN }} />);
    expect(container.querySelector('time')).toBeNull();
    expect(screen.queryByText('Invalid Date')).not.toBeInTheDocument();
  });

  it('uses the show and hide labels', async () => {
    render(
      <AgentMessage
        message={MESSAGE}
        labels={{ showMessage: 'Read all', hideMessage: 'Read less' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Read all' }));
    expect(screen.getByRole('button', { name: 'Read less' })).toBeInTheDocument();
  });

  it('keeps long names in a title and passes className and style to the root', () => {
    const name = 'research-agent-with-a-very-long-name-that-does-not-fit';
    const { container } = render(
      <AgentMessage
        message={{ ...MESSAGE, from: { name } }}
        className="custom"
        style={{ marginTop: 4 }}
      />
    );
    expect(screen.getByTitle(name)).toBeInTheDocument();
    const root = container.querySelector('.custom');
    expect(root).not.toBeNull();
    expect(root).toHaveStyle({ marginTop: '4px' });
  });

  it('draws its own surface only with withSurface', () => {
    const { container, rerender } = render(
      <AgentMessage message={MESSAGE} formatTime={formatTime} className="msg" />
    );
    expect(container.querySelector('.msg')).not.toHaveAttribute('data-with-surface');
    rerender(
      <AgentMessage message={MESSAGE} formatTime={formatTime} className="msg" withSurface />
    );
    expect(container.querySelector('.msg')).toHaveAttribute('data-with-surface');
  });

  it('quotes the answered message in the recipient block and shows extra content', () => {
    const { container } = render(
      <AgentMessage message={MESSAGE} quote="Run the suite after the retry change">
        <span>pricing-table.csv</span>
      </AgentMessage>
    );

    const quote = screen.getByText('Run the suite after the retry change');
    expect(quote.closest('[data-quoted]')).toBeInTheDocument();
    expect(quote.closest('[data-quoted]')).toContainElement(screen.getByText('reviewer'));
    expect(screen.getByText('pricing-table.csv')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-quoted]')).toHaveLength(1);
  });

  it('draws no quote and no extra row without them', () => {
    const { container } = render(<AgentMessage message={MESSAGE} quote="" />);
    expect(container.querySelector('[data-quoted]')).not.toBeInTheDocument();
    expect(container.querySelector('[class*="extra"]')).not.toBeInTheDocument();
  });
});

describe('tasks/AgentMessage marks, recipient prefix and rich summary', () => {
  it('draws the mark from renderAgentMark instead of the dot and tells the roles apart', () => {
    const renderAgentMark = jest.fn((agent: { name: string }, role: string) =>
      role === 'recipient' ? <svg data-testid={`mark-${agent.name}`} /> : null
    );
    render(<AgentMessage message={MESSAGE} renderAgentMark={renderAgentMark} />);

    expect(renderAgentMark).toHaveBeenCalledWith(MESSAGE.from, 'sender');
    expect(renderAgentMark).toHaveBeenCalledWith(MESSAGE.to, 'recipient');
    expect(screen.getByTestId('mark-reviewer')).toBeInTheDocument();
    expect(screen.queryByTestId('mark-tests')).toBeNull();
    expect(screen.getByText('tests').closest('[data-mark]')).toHaveAttribute('data-mark', 'none');
    expect(screen.getByText('reviewer').closest('[data-mark]')).toHaveAttribute(
      'data-mark',
      'custom'
    );
  });

  it('keeps the colored dot without renderAgentMark', () => {
    render(<AgentMessage message={MESSAGE} />);

    expect(screen.getByText('tests').closest('[data-mark]')).toBeNull();
  });

  it('shows the word to before the recipient with recipientPrefix label', () => {
    const { container } = render(
      <AgentMessage message={MESSAGE} recipientPrefix="label" labels={{ messageTo: 'an' }} />
    );

    expect(screen.getByText('an')).toBeVisible();
    expect(container.querySelector('svg.tabler-icon-arrow-right')).toBeNull();
    expect(container.textContent).toMatch(/tests\s*an\s+reviewer/);
  });

  it('says to before a broadcast with recipientPrefix label', () => {
    render(
      <AgentMessage
        message={{ id: 'b', from: { name: 'lead' }, summary: 'Stop' }}
        recipientPrefix="label"
      />
    );

    expect(screen.getByText('to')).toBeInTheDocument();
    expect(screen.getByText('everyone')).toBeInTheDocument();
  });

  it('renders the rich summary from renderSummary and keeps the toggle logic on the plain one', () => {
    render(
      <AgentMessage
        message={{ ...MESSAGE, content: MESSAGE.summary }}
        renderSummary={(message) => (
          <>
            <span data-testid="app-logo" />
            {message.summary.toUpperCase()}
          </>
        )}
      />
    );

    expect(screen.getByTestId('app-logo')).toBeInTheDocument();
    expect(screen.getByText('2 TESTS FAIL')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Show message' })).toBeNull();
  });
});
