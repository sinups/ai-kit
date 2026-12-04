import React from 'react';
import { render, screen } from '@mantine-tests/core';
import { Unfold } from './Unfold';

describe('primitives/Unfold', () => {
  it('keeps closed content mounted, hidden from assistive tech and out of the tab order', () => {
    const { container } = render(
      <Unfold open={false} id="body">
        <button type="button">Retry</button>
      </Unfold>
    );
    const root = container.querySelector('#body') as HTMLElement;
    expect(root).not.toHaveAttribute('data-open');
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveAttribute('inert');
    expect(screen.getByText('Retry')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });

  it('opens the content at once, without waiting for the transition', () => {
    const { container, rerender } = render(
      <Unfold open={false} id="body">
        <button type="button">Retry</button>
      </Unfold>
    );
    rerender(
      <Unfold open id="body">
        <button type="button">Retry</button>
      </Unfold>
    );
    const root = container.querySelector('#body') as HTMLElement;
    expect(root).toHaveAttribute('data-open', 'true');
    expect(root).toHaveAttribute('aria-hidden', 'false');
    expect(root).not.toHaveAttribute('inert');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('passes classes, attributes and ref through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <Unfold open className="outer" contentClassName="inner" data-testid="unfold" ref={ref}>
        Details
      </Unfold>
    );
    const root = container.querySelector('[data-testid="unfold"]') as HTMLElement;
    expect(root).toHaveClass('root', 'outer');
    expect(root.firstElementChild).toHaveClass('content', 'inner');
    expect(root.firstElementChild).toHaveTextContent('Details');
    expect(ref.current).toBe(root);
  });
});
