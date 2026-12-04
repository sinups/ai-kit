import React from 'react';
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
