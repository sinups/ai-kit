import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, waitFor } from '@testing-library/react';
import type { DraftRecipient, DraftReviewPhase, DraftTone } from './draft-review';
import { DraftReviewCard } from './DraftReviewCard';

const RECIPIENTS: DraftRecipient[] = [
  { id: 'jonas', name: 'Jonas Weber', address: 'jonas@northwind.io' },
  { id: 'lena', name: 'Lena Hart', address: 'lena@northwind.io' },
];

const TONES: DraftTone[] = [
  {
    id: 'friendly',
    label: 'Friendly',
    body: (recipient) => `Hi ${recipient?.name.split(' ')[0]}, your plan renews soon.`,
  },
  { id: 'short', label: 'Short', body: 'Your plan renews on October 9.' },
];

function renderCard(props: Partial<React.ComponentProps<typeof DraftReviewCard>> = {}) {
  return render(
    <DraftReviewCard
      title="SUB-1182"
      subtitle="Northwind Logistics"
      value="$8,900"
      badge={{ label: 'Renews in 5 days', tone: 'warning' }}
      recipients={RECIPIENTS}
      tones={TONES}
      attachment={{ name: 'Renewal-quote.pdf' }}
      link={{ label: 'Review quote', href: '/quotes/1182' }}
      author="Renewal agent"
      onSend={jest.fn()}
      {...props}
    />
  );
}

describe('DraftReviewCard', () => {
  it('shows the context, recipient, text, attachment and actions', () => {
    renderCard();
    expect(screen.getByRole('region', { name: 'SUB-1182' })).toBeInTheDocument();
    expect(screen.getByText('Northwind Logistics')).toBeInTheDocument();
    expect(screen.getByText('Renews in 5 days')).toBeInTheDocument();
    expect(screen.getByText('$8,900')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /To Jonas Weber/ })).toBeInTheDocument();
    expect(screen.getByText('Hi Jonas, your plan renews soon.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review quote' })).toHaveAttribute(
      'href',
      '/quotes/1182'
    );
    expect(screen.getByText('Renewal-quote.pdf')).toBeInTheDocument();
    expect(screen.getByText('Ready for review')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Discard' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Tone' })).toBeInTheDocument();
  });

  it('switches the tone and keeps the greeting on the picked recipient', async () => {
    const onToneChange = jest.fn();
    const onRecipientChange = jest.fn();
    renderCard({ onToneChange, onRecipientChange });
    await userEvent.click(screen.getByRole('button', { name: /To Jonas Weber/ }));
    const items = await screen.findAllByRole('menuitemradio');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(items[1]);
    expect(onRecipientChange).toHaveBeenCalledWith('lena', RECIPIENTS[1]);
    expect(screen.getByText('Hi Lena, your plan renews soon.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: 'Short' }));
    expect(onToneChange).toHaveBeenCalledWith('short');
    expect(screen.getByText('Your plan renews on October 9.')).toBeInTheDocument();
  });

  it('edits the text in place and leaves editing with Escape', async () => {
    const onBodyChange = jest.fn();
    const onToneChange = jest.fn();
    renderCard({ onBodyChange, onToneChange });
    const edit = screen.getByRole('button', { name: 'Edit text' });
    await userEvent.click(edit);
    expect(edit).toHaveAttribute('aria-pressed', 'true');
    const field = screen.getByRole('textbox', { name: 'Draft text' });
    expect(field).toHaveFocus();
    await userEvent.clear(field);
    await userEvent.type(field, 'Thanks!');
    expect(onBodyChange).toHaveBeenLastCalledWith('Thanks!');
    expect(onToneChange).toHaveBeenCalledWith(null);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(edit).toHaveFocus();
    expect(screen.getByText('Thanks!')).toBeInTheDocument();
  });

  it('removes the attachment and adds it back', async () => {
    const onAttachedChange = jest.fn();
    renderCard({ onAttachedChange });
    await userEvent.click(screen.getByRole('button', { name: 'Remove Renewal-quote.pdf' }));
    expect(onAttachedChange).toHaveBeenCalledWith(false);
    await userEvent.click(screen.getByRole('button', { name: 'Attach Renewal-quote.pdf' }));
    expect(onAttachedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByText('Renewal-quote.pdf')).toBeInTheDocument();
  });

  it('sends the final draft, folds into a receipt and undoes', async () => {
    const onSend = jest.fn();
    const onUndo = jest.fn();
    const onPhaseChange = jest.fn();
    renderCard({ onSend, onUndo, onPhaseChange });
    await userEvent.click(screen.getByRole('button', { name: 'Remove Renewal-quote.pdf' }));
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalledWith({
      body: 'Hi Jonas, your plan renews soon.',
      recipient: RECIPIENTS[0],
      toneId: 'friendly',
      attachment: undefined,
      edited: false,
    });
    expect(onPhaseChange.mock.calls).toEqual([['sending'], ['sent']]);
    expect(screen.getByText('Jonas Weber', { selector: 'strong' })).toBeInTheDocument();
    expect(screen.getByText('Sent')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
    const undo = screen.getByRole('button', { name: 'Undo' });
    await waitFor(() => expect(undo).toHaveFocus());
    await userEvent.click(undo);
    expect(onUndo).toHaveBeenCalledWith('sent');
    expect(onPhaseChange).toHaveBeenLastCalledWith('draft');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Send' })).toHaveFocus());
    expect(screen.getByRole('status')).toHaveTextContent('Draft restored');
  });

  it('keeps the draft and shows the error when sending fails', async () => {
    let reject: (reason: Error) => void = () => {};
    const onSend = jest.fn(
      () =>
        new Promise<void>((_, fail) => {
          reject = fail;
        })
    );
    const onPhaseChange = jest.fn();
    renderCard({ onSend, onPhaseChange });
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    const sending = screen.getByRole('button', { name: 'Sending' });
    expect(sending).toHaveAttribute('aria-disabled', 'true');
    const discard = screen.getByRole('button', { name: 'Discard' });
    expect(discard).not.toBeDisabled();
    expect(discard).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('region')).toHaveAttribute('data-phase', 'sending');
    reject(new Error('Mailbox is full'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Mailbox is full');
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(onPhaseChange.mock.calls).toEqual([['sending'], ['draft']]);
  });

  it('discards with undo', async () => {
    const onDiscard = jest.fn();
    renderCard({ onDiscard });
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(onDiscard).toHaveBeenCalled();
    expect(screen.getByText('Draft discarded', { selector: '[title]' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Draft discarded');
    expect(screen.getByText('Discarded')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus());
  });

  it('sends with Mod+Enter from anywhere in the card', async () => {
    const onSend = jest.fn();
    renderCard({ onSend });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Edit text' }), {
      key: 'Enter',
      metaKey: true,
    });
    expect(onSend).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole('region')).toHaveAttribute('data-phase', 'sent'));
  });

  it('follows a controlled phase and body', async () => {
    function Controlled() {
      const [phase, setPhase] = useState<DraftReviewPhase>('draft');
      const [body, setBody] = useState('Hello');
      return (
        <DraftReviewCard
          title="Reply"
          body={body}
          onBodyChange={setBody}
          phase={phase}
          onPhaseChange={setPhase}
          onSend={() => {}}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByRole('region')).toHaveAttribute('data-phase', 'sent');
    expect(screen.getByText('Sent', { selector: '[data-label]' })).toBeInTheDocument();
  });

  it('disables Send on an empty draft and hides the menu for one recipient', () => {
    render(<DraftReviewCard recipients={[RECIPIENTS[0]]} defaultBody="  " onSend={() => {}} />);
    expect(screen.getByRole('region', { name: 'Draft for review' })).toBeInTheDocument();
    expect(screen.getByText('The draft is empty')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /To Jonas/ })).not.toBeInTheDocument();
    expect(screen.getByText('Jonas Weber')).toBeInTheDocument();
  });

  it('shows placeholders while loading and the error with retry', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<DraftReviewCard title="Reply" loading onSend={() => {}} />);
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
    rerender(
      <DraftReviewCard
        title="Reply"
        error="The agent could not write the draft."
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('The agent could not write the draft.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Retry/ }));
    expect(onRetry).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
  });

  it('picks no tone when the text is given', () => {
    renderCard({ defaultBody: 'Written by hand' });
    expect(screen.getByText('Written by hand')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Friendly' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Short' })).not.toBeChecked();
  });

  it('shows a failed undo in the receipt', async () => {
    const onUndo = jest.fn(() => Promise.reject(new Error('Too late to cancel')));
    renderCard({ defaultPhase: 'sent', onUndo });
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Too late to cancel');
    expect(screen.getByRole('region')).toHaveAttribute('data-phase', 'sent');
  });

  it('takes labels for every word', () => {
    renderCard({ labels: { send: 'Send email', ready: 'Needs review', to: 'An' } });
    expect(screen.getByRole('button', { name: 'Send email' })).toBeInTheDocument();
    expect(screen.getByText('Needs review')).toBeInTheDocument();
    expect(screen.getByText('An')).toBeInTheDocument();
  });
});
