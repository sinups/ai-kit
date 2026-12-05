import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { waitFor } from '@testing-library/react';
import { EditMessageComposer } from './EditMessageComposer';

describe('message-actions/EditMessageComposer', () => {
  it('resends the trimmed text with Enter and keeps Shift+Enter as a new line', async () => {
    const onSubmit = jest.fn();
    render(<EditMessageComposer defaultValue="Hello" onSubmit={onSubmit} onCancel={() => {}} />);

    const input = screen.getByRole('textbox', { name: 'Edit message' });
    await userEvent.type(input, '{Shift>}{Enter}{/Shift}world  ');
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.type(input, '{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('Hello\nworld');
  });

  it('cancels with Escape and disables saving an empty message', async () => {
    const onCancel = jest.fn();
    render(<EditMessageComposer defaultValue="Hi" onSubmit={() => {}} onCancel={onCancel} />);

    const input = screen.getByRole('textbox', { name: 'Edit message' });
    await userEvent.clear(input);
    expect(screen.getByRole('button', { name: 'Save & resend' })).toBeDisabled();
    await userEvent.type(input, '{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('shows the error when resending fails', async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error('Rate limited'));
    render(<EditMessageComposer defaultValue="Hi" onSubmit={onSubmit} onCancel={() => {}} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save & resend' }));
    expect(await screen.findByText('Rate limited')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save & resend' })).not.toBeDisabled()
    );
  });

  it('ignores Escape and a second Enter while the resend is pending', async () => {
    let resolve: () => void = () => {};
    const onSubmit = jest.fn(() => new Promise<void>((done) => (resolve = done)));
    const onCancel = jest.fn();
    render(<EditMessageComposer defaultValue="Hi" onSubmit={onSubmit} onCancel={onCancel} />);

    const input = screen.getByRole('textbox', { name: 'Edit message' });
    await userEvent.type(input, '{Enter}');
    await userEvent.type(input, '{Enter}');
    await userEvent.type(input, '{Escape}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    resolve();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).not.toBeDisabled());
  });

  it('does not send a message of only spaces and drops the hint on request', async () => {
    const onSubmit = jest.fn();
    render(
      <EditMessageComposer
        defaultValue="   "
        withHint={false}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit message' }), '{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('names the single key hint with the sentence hint', () => {
    render(<EditMessageComposer defaultValue="Hi" onSubmit={() => {}} onCancel={() => {}} />);
    const hint = screen.getByRole('note', {
      name: 'Enter to send, Shift+Enter for a new line, Esc to cancel',
    });
    expect(hint).toHaveTextContent('to send');
    expect(hint).not.toHaveTextContent('Cancel');
    expect(
      screen.getByText('Enter to send, Shift+Enter for a new line, Esc to cancel')
    ).toBeInTheDocument();
  });

  it('keeps the key hint when only the sentence is translated', () => {
    render(
      <EditMessageComposer
        defaultValue="Hi"
        labels={{ hint: 'Entrée pour envoyer', hintSend: 'pour envoyer' }}
        onSubmit={() => {}}
        onCancel={() => {}}
      />
    );
    expect(screen.getByText('Entrée pour envoyer')).toBeInTheDocument();
    expect(screen.getByRole('note', { name: 'Entrée pour envoyer' })).toHaveTextContent(
      'pour envoyer'
    );
  });

  it('drops both hints without the hint', () => {
    render(
      <EditMessageComposer
        defaultValue="Hi"
        withHint={false}
        onSubmit={() => {}}
        onCancel={() => {}}
      />
    );
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(screen.queryByText(/to send/)).not.toBeInTheDocument();
  });
});
