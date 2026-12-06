import React, { act } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { PlanTool } from './PlanTool';

const part = {
  type: 'tool-PlanWrite',
  toolCallId: 'plan-1',
  state: 'output-available' as const,
  input: { plan: { id: 'refactor', title: 'Split the composer' } },
};

const withSummary = (input: Record<string, unknown> = {}) => ({
  ...part,
  input: {
    plan: {
      id: 'refactor',
      title: 'Split the composer',
      summary: '1. Move the toolbar\n2. Add tests',
    },
    ...input,
  },
});

describe('tools/PlanTool', () => {
  it('uses the English defaults', () => {
    render(<PlanTool part={part} />);
    expect(screen.getByText('Approve')).toBeInTheDocument();
    expect(screen.getByText('No plan summary provided.')).toBeInTheDocument();
  });

  it('takes the button and empty text from labels', () => {
    render(<PlanTool part={part} labels={{ approve: 'Aprobar', noSummary: 'Sin resumen' }} />);
    expect(screen.getByText('Aprobar')).toBeInTheDocument();
    expect(screen.getByText('Sin resumen')).toBeInTheDocument();
  });

  it('names the card by the plan title and builds the file name from the id', () => {
    const { rerender } = render(<PlanTool part={part} />);
    expect(screen.getByRole('group', { name: 'Split the composer' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Split the composer' })).toBeInTheDocument();
    expect(screen.getByText('plan-refactor.md')).toBeInTheDocument();

    rerender(<PlanTool part={{ ...part, input: { plan: { id: 'notes.md', title: 'Notes' } } }} />);
    expect(screen.getByText('notes.md')).toBeInTheDocument();

    rerender(<PlanTool part={{ ...part, input: { plan: { id: '  ', title: 'Notes' } } }} />);
    expect(screen.getByText('plan-working.md')).toBeInTheDocument();
  });

  it('renders nothing without a plan', () => {
    const { container } = render(<PlanTool part={{ ...part, input: {} }} />);
    expect(container.querySelector('[role="group"]')).toBeNull();
  });

  it('offers no way to expand a plan without a summary', () => {
    render(<PlanTool part={part} />);
    expect(screen.queryByRole('button', { name: 'Expand plan' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Read detailed plan' })).not.toBeInTheDocument();
  });

  it('expands and collapses the summary and keeps focus on the button that was pressed', async () => {
    render(<PlanTool part={withSummary()} />);
    const readMore = screen.getByRole('button', { name: 'Read detailed plan' });
    const toggle = screen.getByRole('button', { name: 'Expand plan' });
    expect(readMore).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(readMore.getAttribute('aria-controls')!)).toHaveTextContent(
      'Move the toolbar'
    );

    readMore.focus();
    await userEvent.keyboard('{Enter}');
    const readLess = screen.getByRole('button', { name: 'Hide detailed plan' });
    expect(readLess).toBe(readMore);
    expect(readLess).toHaveFocus();
    expect(readLess).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Collapse plan' }));
    expect(screen.getByRole('button', { name: 'Read detailed plan' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('starts expanded with defaultExpanded and reports changes of a controlled summary', async () => {
    const onExpandedChange = jest.fn();
    const { rerender } = render(<PlanTool part={withSummary()} defaultExpanded />);
    expect(screen.getByRole('button', { name: 'Hide detailed plan' })).toBeInTheDocument();

    rerender(
      <PlanTool part={withSummary()} expanded={false} onExpandedChange={onExpandedChange} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Read detailed plan' }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Read detailed plan' })).toBeInTheDocument();
  });

  it('approves once, leaves an Approved mark in place of the button and moves focus to it', async () => {
    const onApprove = jest.fn();
    render(<PlanTool part={withSummary({ onApprove })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    const mark = screen.getByText('Approved');
    expect(mark.closest('[tabindex="-1"]')).toHaveFocus();
  });

  it('shows the Approved mark for a plan approved earlier', () => {
    render(<PlanTool part={withSummary({ approved: true })} />);
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
  });

  it('takes the approve label from the tool input', () => {
    render(<PlanTool part={withSummary({ approveLabel: 'Start building' })} />);
    expect(screen.getByRole('button', { name: 'Start building' })).toBeInTheDocument();
  });

  it('hides Approve and announces the work while the plan is still being written', () => {
    render(
      <PlanTool part={{ ...withSummary(), state: 'input-streaming' }} chatStatus="streaming" />
    );
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Split the composer' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    expect(screen.getByRole('status')).toHaveTextContent('Writing the plan');
    expect(screen.getByRole('button', { name: 'Read detailed plan' })).toBeInTheDocument();
  });
});

describe('tools/PlanTool step view', () => {
  const steps = [
    {
      id: 'pull',
      title: 'Pull Q3 revenue',
      detail: 'Monthly revenue',
      tool: 'stripe.query',
      status: 'done' as const,
      durationMs: 1300,
    },
    { id: 'memo', title: 'Draft the memo', status: 'running' as const },
    { id: 'send', title: 'Send the draft' },
  ];
  const stepPart = (plan: Record<string, unknown>, input: Record<string, unknown> = {}) => ({
    ...part,
    input: { plan: { id: 'q3', title: 'Prepare the Q3 update', ...plan }, ...input },
  });

  it('shows the steps when the plan has them and the document otherwise', () => {
    const { rerender } = render(<PlanTool part={stepPart({ steps })} />);
    expect(screen.getByText('Plan · 3 steps')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Prepare the Q3 update' })).toBeInTheDocument();
    expect(screen.queryByText('plan-q3.md')).not.toBeInTheDocument();
    rerender(<PlanTool part={stepPart({ steps, summary: 'Text' })} view="document" />);
    expect(screen.getByText('plan-q3.md')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Prepare the Q3 update' })).not.toBeInTheDocument();
  });

  it('reads the status of each step and marks the running one as current', () => {
    render(<PlanTool part={stepPart({ steps })} />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Pull Q3 revenue, Done');
    expect(items[0]).toHaveTextContent('stripe.query');
    expect(items[0]).toHaveTextContent('1.3s');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[2]).toHaveTextContent('Send the draft, Pending');
  });

  it('replaces Approve with the run status once a step has started', () => {
    render(<PlanTool part={stepPart({ steps }, { onApprove: jest.fn() })} />);
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(screen.getByText('Running · 2 of 3')).toHaveAttribute('role', 'status');
  });

  it('keeps Approve while every step is pending and approves once', async () => {
    const onApprove = jest.fn();
    const pending = steps.map(({ id, title }) => ({ id, title }));
    render(<PlanTool part={stepPart({ steps: pending }, { onApprove })} />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Approved')).toBeInTheDocument();
  });

  it('keeps focus in the footer when the run status replaces the Approved mark', async () => {
    const pending = steps.map(({ id, title }) => ({ id, title }));
    const running = pending.map((step, index) =>
      index === 0 ? { ...step, status: 'running' as const } : step
    );
    let startRun = () => {};
    function Host() {
      const [started, setStarted] = React.useState(false);
      startRun = () => setStarted(true);
      return (
        <PlanTool
          part={stepPart({ steps: started ? running : pending }, { onApprove: jest.fn() })}
        />
      );
    }
    render(<Host />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const footer = screen.getByText('Approved').closest('[tabindex="-1"][data-view="steps"]');
    expect(footer).toHaveFocus();

    act(() => startRun());
    expect(screen.getByText('Running · 1 of 3')).toBeInTheDocument();
    expect(footer).toHaveFocus();
  });

  it('says how long a finished run took', () => {
    const done = [
      { id: 'a', title: 'A', status: 'done' as const, durationMs: 1500 },
      { id: 'b', title: 'B', status: 'done' as const, durationMs: 2600 },
    ];
    render(
      <PlanTool
        part={stepPart({ steps: done })}
        labels={{ runDone: (time) => `Fertig in ${time}` }}
      />
    );
    expect(screen.getByText('Fertig in 4s')).toHaveAttribute('role', 'status');
  });

  it('shows the time estimate in the header of both views and names it for screen readers', () => {
    const steps = [{ id: 'a', title: 'Move the toolbar' }];
    const { rerender } = render(
      <PlanTool part={{ ...part, input: { plan: { ...part.input.plan, estimate: '~2 min' } } }} />
    );
    expect(screen.getByText('~2 min')).toBeInTheDocument();
    expect(screen.getByText('~2 min').textContent).toBe('Estimated time: ~2 min');
    rerender(
      <PlanTool
        part={{ ...part, input: { plan: { ...part.input.plan, steps, estimate: '~2 min' } } }}
        labels={{ estimate: 'Tiempo estimado' }}
      />
    );
    expect(screen.getByText('~2 min').textContent).toBe('Tiempo estimado: ~2 min');
  });

  it('shows no estimate when the plan has none or a blank one', () => {
    const { rerender } = render(<PlanTool part={part} />);
    expect(screen.queryByText(/Estimated time/)).not.toBeInTheDocument();
    rerender(
      <PlanTool part={{ ...part, input: { plan: { ...part.input.plan, estimate: '  ' } } }} />
    );
    expect(screen.queryByText(/Estimated time/)).not.toBeInTheDocument();
  });
});
