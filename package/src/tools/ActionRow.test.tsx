import React from 'react';
import { render, screen } from '@mantine-tests/core';
import type { ToolCallStep } from '../types/timeline';
import { ActionRow } from './ActionRow';

const step: ToolCallStep = {
  id: 'a1',
  type: 'tool-call',
  toolName: 'Deploy',
  toolDetail: 'staging',
  duration: 60000,
};

describe('tools/ActionRow', () => {
  it('picks the shimmer label by index', () => {
    render(<ActionRow step={step} state="animating" onComplete={() => {}} index={1} />);
    expect(screen.getByText('Crafting...')).toBeInTheDocument();
  });

  it('falls back to a label for a negative index', () => {
    render(<ActionRow step={step} state="animating" onComplete={() => {}} index={-1} />);
    expect(screen.getByText('Crafting...')).toBeInTheDocument();
  });

  it('takes the shimmer labels from shimmerLabels', () => {
    render(
      <ActionRow
        step={step}
        state="animating"
        onComplete={() => {}}
        index={3}
        shimmerLabels={['Готовлю...', 'Собираю...']}
      />
    );
    expect(screen.getByText('Собираю...')).toBeInTheDocument();
  });

  it('shows the tool name once complete', () => {
    render(<ActionRow step={step} state="complete" onComplete={() => {}} index={0} />);
    expect(screen.getByText('Deploy')).toBeInTheDocument();
  });

  it('shows a look status mark that turns from running to done', () => {
    const { container, rerender } = render(
      <ActionRow step={step} state="animating" onComplete={() => {}} index={0} />
    );
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'running');
    expect(container.querySelector('.tabler-icon-tool')).toHaveClass('lookIcon');
    rerender(<ActionRow step={step} state="complete" onComplete={() => {}} index={0} />);
    expect(container.querySelector('.statusMark')).toHaveAttribute('data-status', 'success');
  });

  it('calls onComplete once after the step duration while animating', () => {
    jest.useFakeTimers();
    const onComplete = jest.fn();
    render(
      <ActionRow
        step={{ ...step, duration: 500 }}
        state="animating"
        onComplete={onComplete}
        index={0}
      />
    );
    jest.advanceTimersByTime(499);
    expect(onComplete).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(2000);
    expect(onComplete).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
