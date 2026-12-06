import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import { ToolApprovalCard } from './ToolApprovalCard';

const call = {
  tool: { name: 'Find Jobs' },
  server: { name: 'Upwork', icon: <span data-testid="server-icon" /> },
  params: { action: 'smart_search', params: { limit: 10, mode: 'best_match' } },
};

describe('approvals/ToolApprovalCard', () => {
  it('names the tool, the server and the arguments of the call', () => {
    render(<ToolApprovalCard {...call} onDecline={jest.fn()} onAllowOnce={jest.fn()} />);

    expect(
      screen.getByRole('group', { name: 'The agent wants to use Find Jobs from Upwork' })
    ).toBeInTheDocument();
    expect(screen.getAllByTestId('server-icon').length).toBeGreaterThan(0);
    expect(screen.getByText('Params limit')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('smart_search')).toBeInTheDocument();
  });

  it('shows a heading, a meta line and a description when the host gives them', () => {
    render(
      <ToolApprovalCard
        {...call}
        title="Search jobs on Upwork"
        meta="Research agent · 2m ago"
        description="Needs fresh listings for the report"
        onDecline={jest.fn()}
        onAllowOnce={jest.fn()}
      />
    );

    expect(screen.getByRole('group', { name: 'Search jobs on Upwork' })).toBeInTheDocument();
    expect(screen.queryByText('Upwork')).not.toBeInTheDocument();
    expect(screen.getByText('Research agent · 2m ago')).toBeInTheDocument();
    expect(screen.getByText('Needs fresh listings for the report')).toBeInTheDocument();
    expect(screen.getByText('Params limit')).toBeInTheDocument();
  });

  it('answers with the button that was pressed and then keeps still', async () => {
    const onAllowOnce = jest.fn();
    const onAlwaysAllow = jest.fn();
    render(
      <ToolApprovalCard
        {...call}
        onDecline={jest.fn()}
        onAllowOnce={onAllowOnce}
        onAlwaysAllow={onAlwaysAllow}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /Allow once/ }));
    expect(onAllowOnce).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: /Always allow/ }));
    expect(onAlwaysAllow).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Allow once/ })).toBeDisabled();
  });

  it.each([
    ['once', { key: 'Enter', metaKey: true }],
    ['always', { key: 'Enter', metaKey: true, shiftKey: true }],
    ['decline', { key: 'Escape' }],
  ])('takes the %s answer from the keyboard', (answer, event) => {
    const handlers = {
      onDecline: jest.fn(),
      onAllowOnce: jest.fn(),
      onAlwaysAllow: jest.fn(),
    };
    render(<ToolApprovalCard {...call} {...handlers} />);

    fireEvent.keyDown(screen.getByRole('group'), event);
    const called = {
      once: handlers.onAllowOnce,
      always: handlers.onAlwaysAllow,
      decline: handlers.onDecline,
    }[answer as 'once' | 'always' | 'decline'];
    expect(called).toHaveBeenCalledTimes(1);
    expect(
      [handlers.onDecline, handlers.onAllowOnce, handlers.onAlwaysAllow].filter(
        (handler) => handler.mock.calls.length > 0
      )
    ).toHaveLength(1);
  });

  it('listens to the keyboard only while nothing is decided', () => {
    const onDecline = jest.fn();
    render(<ToolApprovalCard {...call} decision="declined" onDecline={onDecline} />);

    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape' });
    expect(onDecline).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Decline' })).toBeDisabled();
  });

  it('gives up the shortcuts when the host asks', () => {
    const onAllowOnce = jest.fn();
    render(<ToolApprovalCard {...call} shortcuts={false} onAllowOnce={onAllowOnce} />);

    fireEvent.keyDown(document, { key: 'Enter', metaKey: true });
    expect(onAllowOnce).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Allow once' })).toBeInTheDocument();
  });

  it('folds the arguments away and back', async () => {
    render(<ToolApprovalCard {...call} onAllowOnce={jest.fn()} />);

    const toggle = screen.getByRole('button', { name: 'Arguments of the call' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Arguments of the call' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('drops the toggle and the server when there is nothing to show', () => {
    render(<ToolApprovalCard tool={{ name: 'Find Jobs' }} onAllowOnce={jest.fn()} />);

    expect(
      screen.getByRole('group', { name: 'The agent wants to use Find Jobs' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Arguments of the call' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Always allow/ })).toBeNull();
  });

  it('lets one press answer one card: the one with the focus, or the last one waiting', async () => {
    const first = jest.fn();
    const second = jest.fn();
    render(
      <>
        <ToolApprovalCard {...call} onDecline={first} onAllowOnce={first} />
        <ToolApprovalCard {...call} onDecline={second} onAllowOnce={second} />
      </>
    );

    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();

    fireEvent.keyDown(document.body, { key: 'Enter', metaKey: true });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document.body, { key: 'Enter', metaKey: true });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('gives the keys to the card that holds the focus', () => {
    const first = jest.fn();
    const second = jest.fn();
    render(
      <>
        <ToolApprovalCard {...call} onAllowOnce={first} />
        <ToolApprovalCard {...call} onAllowOnce={second} />
      </>
    );

    const [toggle] = screen.getAllByRole('button', { name: 'Arguments of the call' });
    fireEvent.keyDown(toggle, { key: 'Enter', ctrlKey: true });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
  });

  it('does not answer for a card that holds the focus and gave up its shortcuts', () => {
    const onDecline = jest.fn();
    render(
      <>
        <ToolApprovalCard {...call} shortcuts={false} onDecline={jest.fn()} />
        <ToolApprovalCard {...call} onDecline={onDecline} />
      </>
    );

    const [toggle] = screen.getAllByRole('button', { name: 'Arguments of the call' });
    fireEvent.keyDown(toggle, { key: 'Escape' });
    expect(onDecline).not.toHaveBeenCalled();
  });

  it('leaves alone a key that something else handled, typing and open layers', () => {
    const onDecline = jest.fn();
    render(
      <>
        <input aria-label="Message" />
        <div role="menu">
          <button type="button">Item</button>
        </div>
        <ToolApprovalCard {...call} onDecline={onDecline}>
          <textarea aria-label="Reason" />
        </ToolApprovalCard>
      </>
    );

    const handled = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    handled.preventDefault();
    document.body.dispatchEvent(handled);
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Message' }), { key: 'Escape' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Item' }), { key: 'Escape' });
    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape', repeat: true });
    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape', isComposing: true });
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Reason' }), { key: 'Escape' });
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onDecline).not.toHaveBeenCalled();

    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape' });
    expect(onDecline).toHaveBeenCalledTimes(1);
  });

  it('keeps the focus on the card and announces the answer', async () => {
    render(<ToolApprovalCard {...call} onDecline={jest.fn()} onAllowOnce={jest.fn()} />);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    screen.getByRole('button', { name: 'Allow once' }).focus();
    await userEvent.keyboard('{Enter}');

    expect(
      screen.getByRole('group', { name: 'The agent wants to use Find Jobs from Upwork' })
    ).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Allowed once: The agent wants to use Find Jobs from Upwork'
    );
    expect(screen.getByRole('button', { name: 'Allow once' })).toHaveAttribute('data-chosen');
  });

  it('does not take the focus when the answer came from outside the card', () => {
    render(<ToolApprovalCard {...call} onAllowOnce={jest.fn()} />);

    fireEvent.keyDown(document.body, { key: 'Enter', ctrlKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('Allowed once:');
    expect(document.body).toHaveFocus();
  });

  it('waits for a promise: a spinner in the pressed button, then the answer', async () => {
    let resolve: () => void = () => {};
    const onAllowOnce = jest.fn(() => new Promise<void>((done) => (resolve = done)));
    const onDecline = jest.fn();
    render(<ToolApprovalCard {...call} onDecline={onDecline} onAllowOnce={onAllowOnce} />);

    await userEvent.click(screen.getByRole('button', { name: 'Allow once' }));
    const pressed = screen.getByRole('button', { name: 'Allow once' });
    expect(pressed).toHaveAttribute('aria-busy', 'true');
    expect(pressed).toHaveFocus();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onDecline).not.toHaveBeenCalled();

    await act(async () => resolve());
    expect(screen.getByRole('button', { name: 'Allow once' })).toHaveAttribute('data-chosen');
    expect(screen.getByRole('status')).toHaveTextContent('Allowed once:');
  });

  it('gives the buttons back when the promise is rejected', async () => {
    let reject: (reason: Error) => void = () => {};
    const onAllowOnce = jest.fn(() => new Promise<void>((_, fail) => (reject = fail)));
    render(<ToolApprovalCard {...call} onAllowOnce={onAllowOnce} />);

    await userEvent.click(screen.getByRole('button', { name: 'Allow once' }));
    await act(async () => reject(new Error('offline')));

    const button = screen.getByRole('button', { name: 'Allow once' });
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button).not.toHaveAttribute('data-chosen');
    await userEvent.click(button);
    expect(onAllowOnce).toHaveBeenCalledTimes(2);
  });

  it('reports the toggle to the host that owns the state', async () => {
    const onExpandedChange = jest.fn();
    render(<ToolApprovalCard {...call} expanded={false} onExpandedChange={onExpandedChange} />);

    const toggle = screen.getByRole('button', { name: 'Arguments of the call' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(toggle.getAttribute('aria-controls') ?? '')).toHaveAttribute(
      'aria-hidden',
      'true'
    );

    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays quiet while the host is busy', async () => {
    const onAllowOnce = jest.fn();
    render(<ToolApprovalCard {...call} disabled onAllowOnce={onAllowOnce} />);

    expect(screen.getByRole('button', { name: 'Allow once' })).toBeDisabled();
    fireEvent.keyDown(document.body, { key: 'Enter', metaKey: true });
    expect(onAllowOnce).not.toHaveBeenCalled();
  });

  it('keeps the toggle for content without arguments and takes ready lines', () => {
    const { rerender } = render(
      <ToolApprovalCard tool={{ name: 'Deploy' }} onAllowOnce={jest.fn()}>
        Asked because of the rule Bash(deploy:*)
      </ToolApprovalCard>
    );
    expect(screen.getByRole('button', { name: 'Arguments of the call' })).toBeInTheDocument();
    expect(screen.getByText('Asked because of the rule Bash(deploy:*)')).toBeInTheDocument();

    rerender(
      <ToolApprovalCard
        tool={{ name: 'Deploy' }}
        params={[{ path: 'target', label: 'Target', value: 'production' }]}
        onAllowOnce={jest.fn()}
      />
    );
    expect(screen.getByText('Target')).toBeInTheDocument();
    expect(screen.getByText('production')).toBeInTheDocument();
  });

  it('renders ready lines that repeat a label or have no path', () => {
    const errors = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ToolApprovalCard
        tool={{ name: 'Deploy' }}
        params={[
          { label: 'Target', value: 'staging' },
          { label: 'Target', value: 'production' },
        ]}
        onAllowOnce={jest.fn()}
      />
    );
    expect(screen.getAllByText('Target')).toHaveLength(2);
    expect(screen.getByText('production')).toBeInTheDocument();
    expect(errors.mock.calls.flat().join(' ')).not.toMatch(/key/);
    errors.mockRestore();
  });

  it('builds the sentence from the labels, every placeholder wherever it stands', () => {
    render(
      <ToolApprovalCard
        {...call}
        onAllowOnce={jest.fn()}
        labels={{ agent: 'Coder', sentence: '{server}: {tool} for {agent}, again {tool}' }}
      />
    );

    expect(
      screen.getByRole('group', { name: 'Upwork: Find Jobs for Coder, again Find Jobs' })
    ).toBeInTheDocument();
  });

  it('names the risk and the shortcut of every answer', () => {
    render(
      <ToolApprovalCard
        {...call}
        risk="high"
        onDecline={jest.fn()}
        onAllowOnce={jest.fn()}
        onAlwaysAllow={jest.fn()}
      />
    );

    expect(screen.getByText('High risk')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Decline' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Escape'
    );
    expect(screen.getByRole('button', { name: 'Allow once' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Meta+Enter Control+Enter'
    );
    expect(screen.getByRole('button', { name: 'Always allow' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Shift+Meta+Enter Shift+Control+Enter'
    );
  });

  it('marks how the answered card is kept', () => {
    render(<ToolApprovalCard {...call} decision="always" resolved="row" onAllowOnce={jest.fn()} />);

    const card = screen.getByRole('group', {
      name: 'The agent wants to use Find Jobs from Upwork',
    });
    expect(card).toHaveAttribute('data-resolved', 'row');
    expect(card).toHaveAttribute('data-decided', 'always');
    expect(screen.getByText('Always allowed')).toBeInTheDocument();
  });

  it('shows a subtitle under the heading', () => {
    render(
      <ToolApprovalCard
        {...call}
        title="Send campaign email"
        subtitle="October product update · Newsletter"
        onDecline={jest.fn()}
        onAllowOnce={jest.fn()}
      />
    );

    expect(screen.getByRole('group', { name: 'Send campaign email' })).toBeInTheDocument();
    expect(screen.getByText('October product update · Newsletter')).toBeInTheDocument();
  });

  it('offers always allow as a checkbox that redirects the main button', async () => {
    const onAllowOnce = jest.fn();
    const onAlwaysAllow = jest.fn();
    const view = render(
      <ToolApprovalCard
        {...call}
        alwaysAllowControl="checkbox"
        onDecline={jest.fn()}
        onAllowOnce={onAllowOnce}
        onAlwaysAllow={onAlwaysAllow}
      />
    );

    expect(screen.queryByRole('button', { name: /^Always allow/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Always allow this action' }));
    await userEvent.click(screen.getByRole('button', { name: /Allow once/ }));
    expect(onAlwaysAllow).toHaveBeenCalledTimes(1);
    expect(onAllowOnce).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).toBeDisabled();
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.getByRole('button', { name: /Allow once/ })).toHaveAttribute('data-chosen');
    view.unmount();

    render(
      <ToolApprovalCard
        {...call}
        alwaysAllowControl="checkbox"
        onDecline={jest.fn()}
        onAllowOnce={onAllowOnce}
        onAlwaysAllow={onAlwaysAllow}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /Allow once/ }));
    expect(onAllowOnce).toHaveBeenCalledTimes(1);
    expect(onAlwaysAllow).toHaveBeenCalledTimes(1);
  });

  it('answers Mod+Enter with always allow while the checkbox is ticked', async () => {
    const onAllowOnce = jest.fn();
    const onAlwaysAllow = jest.fn();
    render(
      <ToolApprovalCard
        {...call}
        alwaysAllowControl="checkbox"
        onDecline={jest.fn()}
        onAllowOnce={onAllowOnce}
        onAlwaysAllow={onAlwaysAllow}
      />
    );

    await userEvent.click(screen.getByRole('checkbox'));
    fireEvent.keyDown(screen.getByRole('checkbox'), { key: 'Enter', metaKey: true });
    expect(onAlwaysAllow).toHaveBeenCalledTimes(1);
    expect(onAllowOnce).not.toHaveBeenCalled();
  });

  it('keeps the third button when always allow has no handler', () => {
    render(
      <ToolApprovalCard
        {...call}
        alwaysAllowControl="checkbox"
        onDecline={jest.fn()}
        onAllowOnce={jest.fn()}
      />
    );

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
