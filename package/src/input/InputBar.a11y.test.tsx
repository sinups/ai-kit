import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { InputBar, type QueuedMessage } from './InputBar';

function Queue({ initial }: { initial: QueuedMessage[] }) {
  const [queue, setQueue] = useState(initial);
  return (
    <InputBar
      status="streaming"
      onSend={() => {}}
      onStop={() => {}}
      onQueue={({ content }) => setQueue((prev) => [...prev, { id: content, content }])}
      queuedMessages={queue}
      onRemoveQueued={(id) => setQueue((prev) => prev.filter((item) => item.id !== id))}
    />
  );
}

const THREE: QueuedMessage[] = [
  { id: 'a', content: 'First' },
  { id: 'b', content: 'Second' },
  { id: 'c', content: 'Third' },
];

describe('input/InputBar accessibility', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('moves focus to the next remove button after a queued message is removed', async () => {
    render(<Queue initial={THREE} />);
    const removes = screen.getAllByRole('button', { name: 'Remove queued message' });
    await userEvent.click(removes[0]);

    const left = screen.getAllByRole('button', { name: 'Remove queued message' });
    expect(left).toHaveLength(2);
    expect(left[0]).toHaveFocus();
  });

  it('moves focus to the previous remove button after the last queued message is removed', async () => {
    render(<Queue initial={THREE} />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Remove queued message' })[2]);

    const left = screen.getAllByRole('button', { name: 'Remove queued message' });
    expect(left[1]).toHaveFocus();
  });

  it('returns focus to the field when the only queued message is removed', async () => {
    render(<Queue initial={[THREE[0]]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove queued message' }));

    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('lists queued messages under their heading and announces how many wait', async () => {
    render(<Queue initial={THREE.slice(0, 2)} />);

    const list = screen.getByRole('list', { name: 'Queued' });
    expect(list.querySelectorAll('li')).toHaveLength(2);
    expect(screen.getByText('2 queued')).toHaveAttribute('aria-live', 'polite');

    await userEvent.type(screen.getByRole('textbox'), 'Third{Enter}');
    expect(screen.getByText('3 queued')).toBeInTheDocument();
  });

  it('marks the queued message that goes next', () => {
    render(<Queue initial={THREE.slice(0, 2)} />);

    const rows = screen.getByRole('list', { name: 'Queued' }).querySelectorAll('li');
    expect(rows[0]).toHaveTextContent('Next');
    expect(rows[1]).not.toHaveTextContent('Next');
  });

  it('marks the send button inactive while there is nothing to send', async () => {
    render(<InputBar status="ready" onSend={() => {}} onStop={() => {}} />);

    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toHaveAttribute('aria-disabled', 'true');

    await userEvent.type(screen.getByRole('textbox'), 'hi');
    expect(send).not.toHaveAttribute('aria-disabled');
  });

  it('keeps Stop active while the agent answers', () => {
    render(<InputBar status="streaming" onSend={() => {}} onStop={() => {}} />);

    expect(screen.getByRole('button', { name: 'Stop' })).not.toHaveAttribute('aria-disabled');
  });

  it('turns off the attach button and the send button when disabled', () => {
    render(
      <InputBar
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        onAttach={() => {}}
        value="ready to go"
        onChange={() => {}}
        disabled
      />
    );

    expect(screen.getByRole('button', { name: 'Attach' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('names the field by its placeholder or by labels.message', () => {
    const { rerender } = render(
      <InputBar status="ready" onSend={() => {}} onStop={() => {}} placeholder="Ask anything" />
    );
    expect(screen.getByRole('textbox', { name: 'Ask anything' })).toBeInTheDocument();

    rerender(
      <InputBar
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        placeholder="Ask anything"
        labels={{ message: 'Message' }}
      />
    );
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeInTheDocument();
  });

  it('points the field at the highlighted completion', async () => {
    render(
      <InputBar
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        completions={[
          {
            trigger: '/',
            items: [
              { value: 'review', label: '/review' },
              { value: 'compact', label: '/compact' },
            ],
          },
        ]}
      />
    );
    const field = screen.getByRole('textbox');
    await userEvent.type(field, '/');

    const listbox = await screen.findByRole('listbox');
    expect(field).toHaveAttribute('aria-controls', listbox.id);
    const options = screen.getAllByRole('option');
    expect(field).toHaveAttribute('aria-activedescendant', options[0].id);

    await userEvent.keyboard('{ArrowDown}');
    expect(field).toHaveAttribute('aria-activedescendant', options[1].id);
  });

  it('takes a closed info bar out of the tab order', async () => {
    render(
      <InputBar
        status="ready"
        onSend={() => {}}
        onStop={() => {}}
        infoBar={{ title: 'Syncing', onClose: () => {} }}
      />
    );
    const close = screen.getByRole('button', { name: 'Close' });
    await userEvent.click(close);

    expect(close.closest('[inert]')).not.toBeNull();
  });
});
