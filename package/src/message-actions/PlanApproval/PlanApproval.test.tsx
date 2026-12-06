import React from 'react';
import { act } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { PlanApproval } from './PlanApproval';

const plan = {
  id: 'auth',
  title: 'Refactor auth',
  summary: '1. Extract token store\n2. Add tests',
};

describe('message-actions/PlanApproval', () => {
  it('approves the plan and renders the final state', async () => {
    const onApprove = jest.fn();
    render(<PlanApproval plan={plan} onApprove={onApprove} />);

    expect(screen.getByText('plan-auth.md')).toBeInTheDocument();
    expect(screen.getByText('Refactor auth')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Approved')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
  });

  it('approves with edits', async () => {
    const onApproveWithEdits = jest.fn();
    render(
      <PlanApproval plan={plan} onApprove={() => {}} onApproveWithEdits={onApproveWithEdits} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Approve with edits' }));
    const submit = screen.getByRole('button', { name: 'Approve with edits' });
    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Edits to the plan'), ' Skip step 2 ');
    await userEvent.click(submit);

    expect(onApproveWithEdits).toHaveBeenCalledWith('Skip step 2');
    expect(await screen.findByText('Approved with edits')).toBeInTheDocument();
    expect(screen.getByText('Skip step 2')).toBeInTheDocument();
  });

  it('keeps the feedback form open when rejecting fails and goes back', async () => {
    const onReject = jest.fn().mockRejectedValue(new Error('Session ended'));
    render(<PlanApproval plan={plan} onApprove={() => {}} onReject={onReject} />);

    await userEvent.click(screen.getByRole('button', { name: 'Reject with feedback' }));
    await userEvent.type(screen.getByLabelText('Why is the plan rejected?'), 'Too broad');
    await userEvent.click(screen.getByRole('button', { name: 'Reject' }));

    expect(onReject).toHaveBeenCalledWith('Too broad');
    expect(await screen.findByText('Session ended')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
  });

  it('renders a controlled decision', () => {
    render(
      <PlanApproval
        plan={plan}
        onApprove={() => {}}
        decision={{ kind: 'rejected', feedback: 'Not now' }}
      />
    );
    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.getByText('Not now')).toBeInTheDocument();
  });
  it('approves with the first option or a mode picked from the menu', async () => {
    const options = [
      {
        value: 'auto-accept',
        label: 'Auto-accept edits',
        description: 'Apply edits without asking',
      },
      { value: 'manual', label: 'Manually approve edits' },
      { value: 'clear-context', label: 'Clear context and start' },
    ];
    const onApprove = jest.fn();
    const { unmount } = render(
      <PlanApproval plan={plan} approveOptions={options} onApprove={onApprove} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'More approval options' }));
    expect(await screen.findByRole('menuitem', { name: /Auto-accept edits/ })).toHaveTextContent(
      'Apply edits without asking'
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Clear context and start' }));
    expect(onApprove).toHaveBeenCalledWith('clear-context');
    expect(await screen.findByText('Approved · Clear context and start')).toBeInTheDocument();
    unmount();

    const onDefaultApprove = jest.fn();
    render(<PlanApproval plan={plan} approveOptions={options} onApprove={onDefaultApprove} />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onDefaultApprove).toHaveBeenCalledWith('auto-accept');
    expect(await screen.findByText('Approved · Auto-accept edits')).toBeInTheDocument();
  });

  it('keeps a single approve button without options', async () => {
    const onApprove = jest.fn();
    render(<PlanApproval plan={plan} onApprove={onApprove} />);
    expect(screen.queryByRole('button', { name: 'More approval options' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledWith();
  });

  it('shows the mode of a controlled decision', () => {
    render(
      <PlanApproval
        plan={plan}
        onApprove={() => {}}
        approveOptions={[{ value: 'manual', label: 'Manually approve edits' }]}
        decision={{ kind: 'approved', mode: 'manual' }}
      />
    );
    expect(screen.getByText('Approved · Manually approve edits')).toBeInTheDocument();
  });

  it('names the card by the plan title', () => {
    render(<PlanApproval plan={plan} onApprove={() => {}} />);
    expect(screen.getByRole('group', { name: 'Refactor auth' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Refactor auth' })).toBeInTheDocument();
  });

  it('returns focus to the button that opened the field on Escape and on Back', async () => {
    render(
      <PlanApproval
        plan={plan}
        onApprove={() => {}}
        onApproveWithEdits={() => {}}
        onReject={() => {}}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Approve with edits' }));
    expect(screen.getByLabelText('Edits to the plan')).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Approve with edits' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Reject with feedback' }));
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('button', { name: 'Reject with feedback' })).toHaveFocus();
  });

  it('keeps what was typed when the field is closed with Escape and opened again', async () => {
    render(<PlanApproval plan={plan} onApprove={() => {}} onApproveWithEdits={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve with edits' }));
    await userEvent.type(screen.getByLabelText('Edits to the plan'), 'Skip step 2');
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Approve with edits' }));
    expect(screen.getByLabelText('Edits to the plan')).toHaveValue('Skip step 2');
  });

  it('sends the field with Ctrl+Enter and ignores a note of spaces', async () => {
    const onReject = jest.fn();
    render(<PlanApproval plan={plan} onApprove={() => {}} onReject={onReject} />);
    await userEvent.click(screen.getByRole('button', { name: 'Reject with feedback' }));
    await userEvent.type(screen.getByLabelText('Why is the plan rejected?'), '   ');
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    expect(onReject).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeDisabled();

    await userEvent.type(screen.getByLabelText('Why is the plan rejected?'), 'Too broad');
    await userEvent.keyboard('{Control>}{Enter}{/Control}');
    expect(onReject).toHaveBeenCalledWith('Too broad');
    expect(await screen.findByText('Rejected')).toBeInTheDocument();
  });

  it('moves focus to the final state after a decision', async () => {
    render(<PlanApproval plan={plan} onApprove={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const badge = await screen.findByText('Approved');
    expect(badge.closest('[tabindex="-1"]')).toHaveFocus();
  });

  it('keeps focus on Approve while it runs and after it fails, and runs it once', async () => {
    let fail: (reason: Error) => void = () => {};
    const onApprove = jest.fn(
      () =>
        new Promise<void>((_resolve, reject) => {
          fail = reject;
        })
    );
    render(<PlanApproval plan={plan} onApprove={onApprove} onReject={() => {}} />);
    const approve = screen.getByRole('button', { name: 'Approve' });

    await userEvent.click(approve);
    expect(approve).toHaveFocus();
    expect(approve).toHaveAttribute('aria-disabled', 'true');
    expect(approve).not.toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reject with feedback' })).toBeDisabled();
    expect(screen.getByRole('group', { name: 'Refactor auth' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    expect(screen.getByRole('status')).toHaveTextContent('Sending the decision');

    await userEvent.click(approve);
    expect(onApprove).toHaveBeenCalledTimes(1);

    await act(async () => {
      fail(new Error('Session ended'));
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Session ended');
    expect(screen.getByRole('button', { name: 'Approve' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Approve' })).not.toHaveAttribute('aria-disabled');
  });

  it('shows the empty text and the labels passed in', () => {
    render(
      <PlanApproval
        plan={{ title: 'Empty' }}
        onApprove={() => {}}
        labels={{ empty: 'Nada', approve: 'Aprobar' }}
      />
    );
    expect(screen.getByText('Nada')).toBeInTheDocument();
    expect(screen.getByText('plan-working.md')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aprobar' })).toBeInTheDocument();
  });

  it('shows the actions when the controlled decision is null', () => {
    render(<PlanApproval plan={plan} onApprove={() => {}} decision={null} />);
    expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
  });
});

describe('message-actions/PlanApproval step view', () => {
  const steps = [
    {
      id: 'extract',
      title: 'Extract the token store',
      detail: 'Move it out of session.ts',
      tool: 'fs.write',
    },
    { id: 'tests', title: 'Add tests' },
  ];

  it('lists the steps under a step count instead of the file and the Markdown', () => {
    render(<PlanApproval plan={{ ...plan, steps }} onApprove={() => {}} />);
    expect(screen.getByText('Plan · 2 steps')).toBeInTheDocument();
    expect(screen.queryByText('plan-auth.md')).not.toBeInTheDocument();
    expect(screen.queryByText('Show full plan')).not.toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Extract the token store, Pending');
    expect(items[0]).toHaveTextContent('fs.write');
  });

  it('keeps the document when asked and keeps the actions in the step view', async () => {
    const onApprove = jest.fn();
    const { rerender } = render(
      <PlanApproval plan={{ ...plan, steps }} onApprove={onApprove} view="document" />
    );
    expect(screen.getByText('plan-auth.md')).toBeInTheDocument();
    rerender(<PlanApproval plan={{ ...plan, steps }} onApprove={onApprove} />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  it('shows the empty text when the step view has no steps', () => {
    render(<PlanApproval plan={{ title: 'Empty' }} onApprove={() => {}} view="steps" />);
    expect(screen.getByText('Plan · 0 steps')).toBeInTheDocument();
    expect(screen.getByText('No plan details provided.')).toBeInTheDocument();
  });

  it('shows the time estimate of the plan in the header', () => {
    const { rerender } = render(<PlanApproval plan={plan} onApprove={() => {}} />);
    expect(screen.queryByText(/Estimated time/)).not.toBeInTheDocument();
    rerender(<PlanApproval plan={{ ...plan, estimate: '~2 min' }} onApprove={() => {}} />);
    expect(screen.getByText('~2 min').textContent).toBe('Estimated time: ~2 min');
  });
});
