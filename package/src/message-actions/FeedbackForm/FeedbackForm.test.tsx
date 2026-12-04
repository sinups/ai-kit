import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { FeedbackForm } from './FeedbackForm';

describe('message-actions/FeedbackForm', () => {
  it('requires a reason or a comment and shows the rejection message', async () => {
    const onSubmit = jest.fn().mockRejectedValueOnce(new Error('Network down'));
    render(<FeedbackForm value="down" onSubmit={onSubmit} />);

    const submit = screen.getByRole('button', { name: 'Send feedback' });
    expect(submit).toBeDisabled();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Inaccurate' }));
    await userEvent.click(submit);

    expect(onSubmit).toHaveBeenCalledWith({ reasons: ['inaccurate'], comment: '' });
    expect(await screen.findByText('Network down')).toBeInTheDocument();
    expect(screen.queryByText('Thanks for your feedback')).not.toBeInTheDocument();
  });

  it('skips without details and renders the thank-you note for positive ratings', async () => {
    const onSkip = jest.fn();
    const { unmount } = render(<FeedbackForm value="down" onSkip={onSkip} />);
    await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onSkip).toHaveBeenCalled();
    expect(await screen.findByText('Thanks for your feedback')).toBeInTheDocument();
    unmount();

    render(<FeedbackForm value="up" labels={{ thanks: 'Glad it helped' }} />);
    expect(screen.getByText('Glad it helped')).toBeInTheDocument();
  });

  it('sends with Mod+Enter in the comment and moves the focus to the thank-you note', async () => {
    const onSubmit = jest.fn();
    render(<FeedbackForm value="down" onSubmit={onSubmit} />);
    const comment = screen.getByRole('textbox', { name: 'Details' });
    await userEvent.type(comment, '  Wrong file  {Control>}{Enter}{/Control}');
    expect(onSubmit).toHaveBeenCalledWith({ reasons: [], comment: 'Wrong file' });
    const thanks = await screen.findByRole('status');
    expect(thanks).toHaveTextContent('Thanks for your feedback');
    expect(thanks).toHaveFocus();
  });

  it('does not send a comment of only spaces and shows the note when already submitted', async () => {
    const onSubmit = jest.fn();
    const { rerender } = render(<FeedbackForm value="down" onSubmit={onSubmit} />);
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Details' }),
      '   {Control>}{Enter}{/Control}'
    );
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Send feedback' })).toBeDisabled();
    rerender(<FeedbackForm value="down" onSubmit={onSubmit} submitted />);
    expect(screen.getByRole('status')).not.toHaveFocus();
  });
});
