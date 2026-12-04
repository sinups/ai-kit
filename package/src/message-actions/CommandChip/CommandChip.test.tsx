import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { CommandChip } from './CommandChip';

describe('message-actions/CommandChip', () => {
  it('renders the command name without the slash and its arguments', () => {
    const { container } = render(<CommandChip name="/review" args="src/auth" />);
    expect(screen.getByText('review')).toBeInTheDocument();
    expect(screen.getByText('src/auth')).toBeInTheDocument();
    expect(container.querySelector('[data-command="review"]')).not.toBeNull();
  });

  it('keeps the slash out of the text and puts a custom icon in its place', () => {
    const { container, rerender } = render(<CommandChip name="review" />);
    const badge = container.querySelector('[data-command="review"]')!;
    expect(badge.textContent).toBe('review');
    expect(badge.querySelector('svg')).not.toBeNull();
    rerender(<CommandChip name="review" icon={<span data-testid="own-icon" />} />);
    expect(screen.getByTestId('own-icon')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-command="review"] svg')).toHaveLength(0);
  });

  it('marks the badge with its size and renders no arguments when there are none', () => {
    const { container } = render(<CommandChip name="compact" size="xs" />);
    expect(container.querySelector('[data-command="compact"]')).toHaveAttribute('data-size', 'xs');
    expect(container.querySelectorAll('span')).not.toHaveLength(0);
    expect(screen.queryByText('undefined')).toBeNull();
  });

  it('marks the arguments with the chip size', () => {
    render(<CommandChip name="model" args="qwen-2.5-coder-32b" size="md" />);
    expect(screen.getByText('qwen-2.5-coder-32b')).toHaveAttribute('data-size', 'md');
  });
});
