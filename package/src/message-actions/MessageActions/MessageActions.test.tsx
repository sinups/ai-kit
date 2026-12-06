import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MantineProvider } from '@mantine/core';
import { act, render as renderPlain, waitFor } from '@testing-library/react';
import { MessageActions } from './MessageActions';

describe('message-actions/MessageActions', () => {
  it('renders only the actions whose callbacks are set, per role', () => {
    const { unmount } = render(
      <MessageActions messageRole="user" text="Hi" onEdit={() => {}} onRetry={() => {}} />
    );
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rewind to here' })).not.toBeInTheDocument();
    unmount();

    render(
      <MessageActions
        messageRole="assistant"
        onRetry={() => {}}
        onBranch={() => {}}
        onEdit={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Branch from here' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument();
  });

  it('shows a loader while an async action is pending and blocks other actions', async () => {
    let resolve: () => void = () => {};
    const onRetry = jest.fn(() => new Promise<void>((done) => (resolve = done)));
    render(<MessageActions messageRole="assistant" onRetry={onRetry} onBranch={() => {}} />);

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Branch from here' })).toBeDisabled();

    resolve();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Branch from here' })).not.toBeDisabled()
    );
  });

  it('sends a positive rating right away and thanks the user', async () => {
    const onFeedback = jest.fn();
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);

    await userEvent.click(screen.getByRole('button', { name: 'Good response' }));
    expect(onFeedback).toHaveBeenCalledWith('up');
    expect(screen.getByRole('button', { name: 'Good response' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(await screen.findByText('Thanks for your feedback')).toBeInTheDocument();
  });

  it('collects a reason after a negative rating and says thanks on the send button', async () => {
    const onFeedback = jest.fn();
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);

    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    expect(onFeedback).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await userEvent.click(await screen.findByRole('radio', { name: 'Too slow' }));
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(onFeedback).toHaveBeenCalledWith('down', { reasons: ['too-slow'], comment: '' });
    expect(await screen.findByRole('button', { name: 'Thanks!' })).toBeInTheDocument();
  });

  it('opens a text field for Other and sends it with Enter', async () => {
    const onFeedback = jest.fn();
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);

    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Details' }), 'Took a minute{Enter}');

    expect(onFeedback).toHaveBeenCalledWith('down', {
      reasons: ['other'],
      comment: 'Took a minute',
    });
  });

  it('respects a controlled rating and disables actions', () => {
    render(
      <MessageActions
        messageRole="assistant"
        text="Answer"
        feedback="down"
        disabled
        onFeedback={() => {}}
        onRetry={() => {}}
      />
    );
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Copy' })).not.toBeDisabled();
  });
  it('opens the negative feedback form when the rating is controlled', async () => {
    const onFeedback = jest.fn();
    render(<MessageActions messageRole="assistant" feedback={null} onFeedback={onFeedback} />);

    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    expect(await screen.findByText('What went wrong?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('folds the feedback row away on Escape, keeps the vote and gives the focus back', async () => {
    const onFeedback = jest.fn();
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);
    const bad = screen.getByRole('button', { name: 'Bad response' });
    await userEvent.click(bad);
    expect(bad).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('radio', { name: 'Too slow' }));
    await userEvent.keyboard('{Escape}');
    expect(bad).toHaveAttribute('aria-expanded', 'false');
    expect(bad).toHaveAttribute('aria-pressed', 'true');
    expect(onFeedback).toHaveBeenCalledWith('down');
    expect(bad).toHaveFocus();
  });

  it('keeps the retry arrow busy until the promise settles', async () => {
    let resolve: () => void = () => {};
    render(
      <MessageActions
        messageRole="assistant"
        onRetry={() => new Promise<void>((done) => (resolve = done))}
      />
    );
    const retry = screen.getByRole('button', { name: 'Retry' });
    await userEvent.click(retry);
    expect(retry).toHaveAttribute('aria-busy', 'true');
    resolve();
    await waitFor(() => expect(retry).not.toHaveAttribute('aria-busy'));
  });

  it('switches versions and jumps to a new one', async () => {
    const onVersionChange = jest.fn();
    const { rerender } = render(
      <MessageActions messageRole="assistant" onRetry={() => {}} versions={1} />
    );
    expect(screen.queryByRole('button', { name: 'Previous version' })).not.toBeInTheDocument();

    rerender(
      <MessageActions
        messageRole="assistant"
        onRetry={() => {}}
        versions={2}
        onVersionChange={onVersionChange}
      />
    );
    expect(screen.getByLabelText('Version 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next version' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Previous version' }));
    expect(onVersionChange).toHaveBeenCalledWith(0);
    expect(screen.getByLabelText('Version 1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Version 1 of 2');

    rerender(<MessageActions messageRole="assistant" onRetry={() => {}} versions={3} />);
    expect(screen.getByLabelText('Version 3 of 3')).toBeInTheDocument();
  });
  it.each([
    [
      'throws',
      () => {
        throw new Error('Offline');
      },
    ],
    ['rejects', () => Promise.reject(new Error('Offline'))],
  ])('shows the error and takes the vote back when the plain rating %s', async (_, fail) => {
    const onFeedback = jest.fn(fail);
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);
    const bad = screen.getByRole('button', { name: 'Bad response' });
    await userEvent.click(bad);
    await userEvent.click(screen.getByRole('button', { name: 'Close feedback' }));

    expect(onFeedback).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Offline'));
    expect(screen.getByRole('group', { name: 'What went wrong?' })).toHaveTextContent('Offline');
    expect(bad).toHaveAttribute('aria-pressed', 'false');
  });

  it('sends the rating once when the row is closed while Send is pending', async () => {
    let settle: () => void = () => {};
    const onFeedback = jest.fn(() => new Promise<void>((done) => (settle = done)));
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);
    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Too slow' }));
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close feedback' }));

    expect(onFeedback).toHaveBeenCalledTimes(1);
    expect(onFeedback).toHaveBeenCalledWith('down', { reasons: ['too-slow'], comment: '' });
    await act(async () => settle());
    expect(onFeedback).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('locks the version switcher and an open feedback row once disabled', async () => {
    const onFeedback = jest.fn();
    const onVersionChange = jest.fn();
    const props = {
      messageRole: 'assistant' as const,
      onRetry: () => {},
      onFeedback,
      onVersionChange,
      versions: 3,
      version: 1,
    };
    const { rerender } = renderPlain(<MessageActions {...props} />, { wrapper: MantineProvider });
    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Too slow' }));
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();

    rerender(<MessageActions {...props} disabled />);
    expect(screen.getByRole('button', { name: 'Previous version' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next version' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: 'Too slow' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Close feedback' }));
    expect(onFeedback).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('pops the thumb only after a vote, not for a rating given before', async () => {
    const { unmount } = render(
      <MessageActions messageRole="assistant" feedback="up" onFeedback={() => {}} />
    );
    const good = screen.getByRole('button', { name: 'Good response' });
    expect(good.querySelector('[data-pop]')).toBeNull();
    unmount();

    render(<MessageActions messageRole="assistant" onFeedback={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Good response' }));
    expect(
      screen.getByRole('button', { name: 'Good response' }).querySelector('[data-pop]')
    ).not.toBeNull();
  });

  it.each([
    ['Retry', { onRetry: () => Promise.reject(new Error('Model is busy')) }, 'assistant'],
    [
      'Branch from here',
      { onBranch: () => Promise.reject(new Error('Model is busy')) },
      'assistant',
    ],
    ['Rewind to here', { onRewind: () => Promise.reject(new Error('Model is busy')) }, 'user'],
  ] as const)('shows and announces a failed %s', async (name, handlers, role) => {
    render(<MessageActions messageRole={role} {...handlers} />);
    await userEvent.click(screen.getByRole('button', { name }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Model is busy'));
    expect(screen.getAllByText('Model is busy')).toHaveLength(2);
    expect(screen.getByRole('button', { name })).not.toBeDisabled();
  });

  it('keeps the focus on Send while it sends and gives it back to Bad response after thanks', async () => {
    let settle: () => void = () => {};
    const onFeedback = jest.fn(() => new Promise<void>((done) => (settle = done)));
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} />);
    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: 'Too slow' }));
    const send = screen.getByRole('button', { name: 'Send' });
    await userEvent.click(send);

    expect(send).toHaveFocus();
    expect(send).toHaveAttribute('aria-disabled', 'true');
    expect(send).toHaveAttribute('data-sending');
    expect(send).not.toBeDisabled();
    await userEvent.click(send);
    expect(onFeedback).toHaveBeenCalledTimes(1);

    await act(async () => settle());
    expect(send).toHaveTextContent('Thanks!');
    expect(send).toHaveFocus();
    await waitFor(
      () => expect(screen.getByRole('button', { name: 'Bad response' })).toHaveFocus(),
      { timeout: 3000 }
    );
  });

  it('folds the Other field away once the feedback is sent', async () => {
    render(<MessageActions messageRole="assistant" onFeedback={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Other' }));
    const field = screen.getByRole('textbox', { name: 'Details' });
    expect(field.closest('[data-open]')).not.toBeNull();
    await userEvent.type(field, 'Wrong file{Enter}');
    await screen.findByRole('button', { name: 'Thanks!' });
    expect(field.closest('[inert]')).not.toBeNull();
  });

  it('announces copy, a thumbs down, Retry and every thanks', async () => {
    const onFeedback = jest.fn();
    render(
      <MessageActions
        messageRole="assistant"
        text="Answer"
        onRetry={() => new Promise<void>(() => {})}
        onFeedback={onFeedback}
      />
    );
    const status = screen.getByRole('status');
    await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(status).toHaveTextContent('Copied');
    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    expect(status).toHaveTextContent('Marked as bad response');
    await userEvent.click(screen.getByRole('button', { name: 'Good response' }));
    await waitFor(() => expect(status).toHaveTextContent('Thanks for your feedback'));
    const first = status.firstElementChild;
    await userEvent.click(screen.getByRole('button', { name: 'Good response' }));
    await waitFor(() => expect(status.firstElementChild).not.toBe(first));
    expect(status).toHaveTextContent('Thanks for your feedback');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(status).toHaveTextContent('Regenerating');
  });

  it('shows the version switcher without Retry', () => {
    render(<MessageActions messageRole="assistant" versions={3} version={1} />);
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Version 2 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous version' })).toBeEnabled();
  });

  it('keeps the version switcher in range for odd counts and indexes', () => {
    const { rerender } = render(<MessageActions messageRole="assistant" versions={3.8} />);
    expect(screen.getByLabelText('Version 3 of 3')).toBeInTheDocument();
    rerender(<MessageActions messageRole="assistant" versions={3} version={-2} />);
    expect(screen.getByLabelText('Version 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous version' })).toBeDisabled();
    rerender(<MessageActions messageRole="assistant" versions={3} version={1.6} />);
    expect(screen.getByLabelText('Version 2 of 3')).toBeInTheDocument();
    rerender(<MessageActions messageRole="assistant" versions={Number.NaN} />);
    expect(screen.queryByLabelText(/^Version/)).not.toBeInTheDocument();
  });

  it('starts a new version without a vote and keeps the vote of the old one', async () => {
    const onFeedback = jest.fn();
    const props = { messageRole: 'assistant' as const, onRetry: () => {}, onFeedback };
    const { rerender } = renderPlain(<MessageActions {...props} versions={1} />, {
      wrapper: MantineProvider,
    });
    await userEvent.click(screen.getByRole('button', { name: 'Bad response' }));
    rerender(<MessageActions {...props} versions={2} />);

    expect(onFeedback).toHaveBeenCalledWith('down');
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Previous version' }));
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('moves the focus between actions with the arrow keys, Home and End', async () => {
    render(
      <MessageActions
        messageRole="assistant"
        text="Answer"
        onRetry={() => {}}
        onFeedback={() => {}}
      />
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
  });

  it('is one Tab stop that remembers the last focused action', async () => {
    render(
      <>
        <MessageActions
          messageRole="assistant"
          text="Answer"
          onRetry={() => {}}
          onBranch={() => {}}
        />
        <button type="button">After</button>
      </>
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Branch from here' })).toHaveFocus();
  });

  it('does not scroll the page when the feedback row is opened by a script', () => {
    jest.useFakeTimers();
    const original = Element.prototype.scrollIntoView;
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<MessageActions messageRole="assistant" onFeedback={() => {}} />);
    act(() => {
      screen.getByRole('button', { name: 'Bad response' }).click();
    });
    act(() => {
      jest.runAllTimers();
    });
    expect(scrollIntoView).not.toHaveBeenCalled();
    Element.prototype.scrollIntoView = original;
    jest.useRealTimers();
  });

  it('ties Bad response to the feedback row it opens', async () => {
    render(<MessageActions messageRole="assistant" onFeedback={() => {}} />);
    const bad = screen.getByRole('button', { name: 'Bad response' });
    await userEvent.click(bad);
    const row = screen.getByRole('group', { name: 'What went wrong?' });
    expect(row.closest(`#${CSS.escape(bad.getAttribute('aria-controls') ?? '')}`)).not.toBeNull();
  });

  it('shows timestamp and host actions, and takes labels and reasons from props', async () => {
    render(
      <MessageActions
        messageRole="assistant"
        timestamp="10:42 AM"
        onFeedback={() => {}}
        feedbackReasons={[{ value: 'stale', label: 'Out of date' }]}
        labels={{ bad: 'Not good', feedbackForm: { title: 'Why?' } }}
        actions={<button type="button">Pin</button>}
      />
    );
    expect(screen.getByText('10:42 AM')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pin' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Not good' }));
    expect(screen.getByRole('group', { name: 'Why?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Out of date' })).toBeInTheDocument();
  });

  it('starts with the feedback row open and a reason picked, without reporting anything', async () => {
    const onFeedback = jest.fn();
    const scrollIntoView = jest.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    render(
      <MessageActions
        messageRole="assistant"
        onFeedback={onFeedback}
        defaultFeedbackOpen
        defaultFeedbackReason="too-slow"
      />
    );
    const bad = screen.getByRole('button', { name: 'Bad response' });
    expect(bad).toHaveAttribute('aria-pressed', 'true');
    expect(bad).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('radio', { name: 'Too slow' })).toBeChecked();
    expect(onFeedback).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onFeedback).toHaveBeenCalledWith('down', { reasons: ['too-slow'], comment: '' });
    Element.prototype.scrollIntoView = original;
  });

  it('does not send a defaultFeedbackReason that is not among the reasons', async () => {
    const onFeedback = jest.fn();
    render(
      <MessageActions
        messageRole="assistant"
        onFeedback={onFeedback}
        defaultFeedbackOpen
        defaultFeedbackReason="no-such-reason"
      />
    );
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
  });

  it('sends a plain thumbs down when the open-by-default row is closed', async () => {
    const onFeedback = jest.fn();
    render(<MessageActions messageRole="assistant" onFeedback={onFeedback} defaultFeedbackOpen />);
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Close feedback' }));
    expect(onFeedback).toHaveBeenCalledWith('down');
    expect(screen.getByRole('button', { name: 'Bad response' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('ignores defaultFeedbackOpen without onFeedback or on a user message', () => {
    const { unmount } = render(
      <MessageActions messageRole="assistant" text="Hi" defaultFeedbackOpen />
    );
    expect(screen.queryByRole('group', { name: 'What went wrong?' })).not.toBeInTheDocument();
    unmount();
    render(
      <MessageActions messageRole="user" text="Hi" onFeedback={() => {}} defaultFeedbackOpen />
    );
    expect(screen.queryByRole('button', { name: 'Bad response' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'What went wrong?' })).not.toBeInTheDocument();
  });
});
