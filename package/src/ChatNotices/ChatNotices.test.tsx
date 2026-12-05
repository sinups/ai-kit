import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { IdleReturnPrompt } from './IdleReturnPrompt';
import { SpendThresholdNotice } from './SpendThresholdNotice';

describe('ChatNotices/IdleReturnPrompt', () => {
  it('describes the absence and runs the actions', async () => {
    const user = userEvent.setup({ delay: null });
    const onContinue = jest.fn();
    const onNewChat = jest.fn();
    const onDontAskAgain = jest.fn();
    render(
      <IdleReturnPrompt
        awayMs={3 * 3_600_000 + 60_000}
        tokens={180_000}
        onContinue={onContinue}
        onNewChat={onNewChat}
        onDontAskAgain={onDontAskAgain}
      />
    );

    expect(screen.getByText('Welcome back, 3h since your last message.')).toBeInTheDocument();
    expect(
      screen.getByText('This chat already holds 180k tokens. Keep going here or start fresh?')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'New chat with this message' }));
    await user.click(screen.getByRole('button', { name: 'Stop asking' }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onNewChat).toHaveBeenCalledTimes(1);
    expect(onDontAskAgain).toHaveBeenCalledTimes(1);
  });

  it('hides optional actions and uses labels', () => {
    render(
      <IdleReturnPrompt
        awayMs={45 * 60_000}
        onContinue={() => {}}
        labels={{ title: 'Away for {duration}', continue: 'Keep going' }}
      />
    );
    expect(screen.getByText('Away for 45m')).toBeInTheDocument();
    expect(screen.getByText('Keep going here or start fresh?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep going' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Stop asking' })).not.toBeInTheDocument();
  });

  it('translates the units of the away duration', () => {
    const { rerender } = render(
      <IdleReturnPrompt
        awayMs={3 * 3_600_000}
        onContinue={() => {}}
        labels={{ title: 'С возвращением: {duration}', awayUnits: { hours: ' ч' } }}
      />
    );
    expect(screen.getByText('С возвращением: 3 ч')).toBeInTheDocument();
    rerender(
      <IdleReturnPrompt
        awayMs={50 * 3_600_000}
        onContinue={() => {}}
        labels={{ title: 'С возвращением: {duration}', awayUnits: { hours: ' ч' } }}
      />
    );
    expect(screen.getByText('С возвращением: 2d')).toBeInTheDocument();
  });
});

describe('ChatNotices/IdleReturnPrompt edge cases', () => {
  it('drops the token count when it is zero or not a number', () => {
    const { rerender } = render(
      <IdleReturnPrompt awayMs={60_000} tokens={0} onContinue={() => {}} />
    );
    expect(screen.getByText('Keep going here or start fresh?')).toBeInTheDocument();
    rerender(<IdleReturnPrompt awayMs={60_000} tokens={Number.NaN} onContinue={() => {}} />);
    expect(screen.getByText('Keep going here or start fresh?')).toBeInTheDocument();
    expect(screen.queryByText(/tokens/)).not.toBeInTheDocument();
  });

  it('renders a close button only with onDismiss and closes on Escape', async () => {
    const user = userEvent.setup({ delay: null });
    const onDismiss = jest.fn();
    const { rerender } = render(<IdleReturnPrompt awayMs={60_000} onContinue={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Dismiss' })).not.toBeInTheDocument();

    rerender(
      <IdleReturnPrompt
        awayMs={60_000}
        onContinue={() => {}}
        onDismiss={onDismiss}
        labels={{ close: 'Hide prompt' }}
      />
    );
    await user.click(screen.getByRole('button', { name: 'Hide prompt' }));
    screen.getByRole('button', { name: 'Continue' }).focus();
    await user.keyboard('{Escape}');
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('moves through the buttons with Tab and runs one with Enter and Space', async () => {
    const user = userEvent.setup({ delay: null });
    const onContinue = jest.fn();
    const onNewChat = jest.fn();
    render(
      <IdleReturnPrompt
        awayMs={60_000}
        onContinue={onContinue}
        onNewChat={onNewChat}
        onDontAskAgain={() => {}}
      />
    );
    await user.tab();
    expect(screen.getByRole('button', { name: 'Continue' })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.tab();
    expect(screen.getByRole('button', { name: 'New chat with this message' })).toHaveFocus();
    await user.keyboard(' ');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Stop asking' })).toHaveFocus();
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onNewChat).toHaveBeenCalledTimes(1);
  });

  it('announces the text in a status region and keeps a long label whole for assistive tech', () => {
    const label = 'Start a brand new conversation carrying this drafted message over';
    render(
      <IdleReturnPrompt
        awayMs={60_000}
        onContinue={() => {}}
        onNewChat={() => {}}
        labels={{ newChat: label }}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Welcome back, 1m since your last message.'
    );
    expect(screen.getByRole('status')).not.toHaveTextContent(label);
    expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
  });
});

describe('ChatNotices/SpendThresholdNotice', () => {
  it('formats the spend and limit and runs actions', async () => {
    const user = userEvent.setup({ delay: null });
    const onViewUsage = jest.fn();
    const onDismiss = jest.fn();
    render(
      <SpendThresholdNotice
        amount={5.2}
        limit={10}
        actions={[{ label: 'View usage', onClick: onViewUsage, kind: 'primary' }]}
        onDismiss={onDismiss}
      />
    );

    expect(screen.getByText('Session cost is now $5.20.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/Your limit is \$10\.00\./);
    await user.click(screen.getByRole('button', { name: 'View usage' }));
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onViewUsage).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('uses an explicit locale and currency', () => {
    render(<SpendThresholdNotice amount={12} currency="EUR" locale="de" />);
    expect(screen.getByRole('status')).toHaveTextContent(/12,00\s€/);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it.each([NaN, Infinity, -Infinity])('renders nothing when the amount is %p', (amount) => {
    render(<SpendThresholdNotice amount={amount} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('NaN');
  });

  it('leaves out a limit that is not a finite number', () => {
    render(<SpendThresholdNotice amount={5} limit={NaN} />);
    expect(screen.getByRole('status')).toHaveTextContent('$5.00');
    expect(screen.getByRole('status')).not.toHaveTextContent('NaN');
    expect(screen.getByRole('status')).not.toHaveTextContent('limit');
  });
});
