import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { STATUS_MARK_STATUSES, StatusMark } from './StatusMark';

describe('primitives/StatusMark', () => {
  it('draws one hidden sign for every status', () => {
    for (const status of STATUS_MARK_STATUSES) {
      const { container, unmount } = render(<StatusMark status={status} />);
      const root = container.querySelector(`[data-status="${status}"]`);
      expect(root).toBeInTheDocument();
      expect(root?.querySelectorAll('svg')).toHaveLength(1);
      expect(root?.querySelector('.mark')).toHaveAttribute('aria-hidden', 'true');
      expect(root).not.toHaveAttribute('role');
      unmount();
    }
  });

  it('draws the ring for running, the check for done and the sign for failed', () => {
    const { container, rerender } = render(<StatusMark status="running" />);
    expect(container.querySelectorAll('svg circle')).toHaveLength(2);
    rerender(<StatusMark status="success" />);
    expect(container.querySelector('.successDisc')).toBeInTheDocument();
    expect(container.querySelector('.successCheck')).toBeInTheDocument();
    rerender(<StatusMark status="error" />);
    expect(container.querySelector('.errorDisc')).toBeInTheDocument();
    expect(container.querySelector('.errorSign')).toBeInTheDocument();
  });

  it('sizes the sign to 14 by default and to 12 on request', () => {
    for (const status of STATUS_MARK_STATUSES) {
      const { container, rerender, unmount } = render(<StatusMark status={status} />);
      expect(container.querySelector('svg')).toHaveAttribute('width', '14');
      rerender(<StatusMark status={status} size={12} />);
      expect(container.querySelector('svg')).toHaveAttribute('width', '12');
      expect(container.querySelector('svg')).toHaveAttribute('height', '12');
      unmount();
    }
  });

  it('shows the word after the sign and leaves it readable', () => {
    const { container } = render(<StatusMark status="error" label="Failed" />);
    expect(screen.getByText('Failed')).toHaveClass('label');
    expect(screen.getByText('Failed').closest('[aria-hidden]')).toBeNull();
    expect(container.querySelector('.mark')?.nextElementSibling).toBe(screen.getByText('Failed'));
  });

  it('renders no label element without a word and keeps a zero as a word', () => {
    const { container, rerender } = render(<StatusMark status="success" />);
    expect(container.querySelector('.label')).not.toBeInTheDocument();
    rerender(<StatusMark status="success" label={0} />);
    expect(container.querySelector('.label')).toHaveTextContent('0');
  });

  it('becomes a named image when it stands alone with an aria-label', () => {
    render(<StatusMark status="waiting" aria-label="Waiting for approval" />);
    expect(screen.getByRole('img', { name: 'Waiting for approval' })).toBeInTheDocument();
  });

  it('animates only a mark whose status has changed after mount', () => {
    const { container, rerender } = render(<StatusMark status="running" />);
    const root = () => container.querySelector('[data-status]');
    expect(root()).not.toHaveAttribute('data-changed');
    rerender(<StatusMark status="running" label="12s" />);
    expect(root()).not.toHaveAttribute('data-changed');
    rerender(<StatusMark status="success" label="12s" />);
    expect(root()).toHaveAttribute('data-changed', 'true');
    expect(root()).toHaveAttribute('data-status', 'success');
  });

  it('stops the ring on request', () => {
    const { container, rerender } = render(<StatusMark status="running" />);
    expect(container.querySelector('svg')).not.toHaveAttribute('data-still');
    rerender(<StatusMark status="running" still />);
    expect(container.querySelector('svg')).toHaveAttribute('data-still', 'true');
  });

  it('passes className, attributes and ref to the root', () => {
    const ref = React.createRef<HTMLSpanElement>();
    const { container } = render(
      <StatusMark status="queued" className="mine" data-testid="mark" title="Queued" ref={ref} />
    );
    const root = container.querySelector('[data-status="queued"]');
    expect(root).toHaveClass('mine');
    expect(root).toHaveAttribute('data-testid', 'mark');
    expect(root).toHaveAttribute('title', 'Queued');
    expect(ref.current).toBe(root);
  });
});
