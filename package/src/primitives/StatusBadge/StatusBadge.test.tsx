import React from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { AGENT_UI_STATUSES, getStatusMeta } from './status-meta';
import { StatusBadge } from './StatusBadge';

describe('primitives/status-meta', () => {
  it('describes every status with a color, label and icon', () => {
    for (const status of AGENT_UI_STATUSES) {
      const meta = getStatusMeta(status);
      expect(meta.color).toBeTruthy();
      expect(meta.label).toBeTruthy();
      expect(meta.icon).toBeTruthy();
    }
    expect(getStatusMeta('needs-auth')).toMatchObject({ color: 'orange', label: 'Needs auth' });
    expect(getStatusMeta('error').color).toBe('red');
  });

  it('marks only pending and running as loading', () => {
    expect(AGENT_UI_STATUSES.filter((status) => getStatusMeta(status).loading)).toEqual([
      'pending',
      'running',
    ]);
  });
});

describe('primitives/StatusBadge', () => {
  it('renders the default label with an icon', () => {
    const { container } = render(<StatusBadge status="success" />);
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
  });

  it('renders a loader for running and respects a custom label', () => {
    const { container } = render(<StatusBadge status="running" label="Connecting" />);
    expect(screen.getByText('Connecting')).toBeInTheDocument();
    expect(container.querySelector('.mantine-Loader-root')).toBeInTheDocument();
  });

  it('renders the dot variant without an icon', () => {
    const { container } = render(<StatusBadge status="error" variant="dot" withIcon={false} />);
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(container.querySelector('.dot[data-keep]')).toBeInTheDocument();
    expect(container.querySelector('[data-status="error"]')).toBeInTheDocument();
    expect(container.querySelector('.sign')).toHaveAttribute('data-color', 'red');
  });

  it('marks the badge with its status, tone and sign', () => {
    for (const status of AGENT_UI_STATUSES) {
      const meta = getStatusMeta(status);
      const { container, unmount } = render(<StatusBadge status={status} />);
      const root = container.querySelector('.mantine-Badge-root');
      expect(root).toHaveAttribute('data-status', status);
      expect(root).toHaveAttribute('data-tone', meta.tone);
      expect(root).toHaveAttribute('data-sign', meta.mark);
      unmount();
    }
  });

  it('gives every status the sign of a look with dots', () => {
    const signs = Object.fromEntries(
      AGENT_UI_STATUSES.map((status) => [status, getStatusMeta(status).mark])
    );
    expect(signs).toEqual({
      idle: 'icon',
      pending: 'dot',
      running: 'live',
      success: 'none',
      warning: 'dot',
      error: 'none',
      disabled: 'icon',
      'needs-auth': 'dot',
    });
  });

  it('renders a live dot next to the loader of running and a still dot for a waiting status', () => {
    const running = render(<StatusBadge status="running" />);
    expect(running.container.querySelector('.dot')).toHaveAttribute('data-live', 'true');
    expect(running.container.querySelector('.glyph .mantine-Loader-root')).toBeInTheDocument();
    expect(running.container.querySelector('.glyph')).not.toHaveAttribute('data-keep');
    running.unmount();

    const waiting = render(<StatusBadge status="needs-auth" />);
    expect(waiting.container.querySelector('.dot')).not.toHaveAttribute('data-live');
    expect(waiting.container.querySelector('.glyph svg')).toBeInTheDocument();
  });

  it('renders no dot for a status a look shows as a bare word or as an icon', () => {
    const done = render(<StatusBadge status="success" />);
    expect(done.container.querySelector('.dot')).not.toBeInTheDocument();
    expect(done.container.querySelector('.glyph')).not.toHaveAttribute('data-keep');
    done.unmount();

    const idle = render(<StatusBadge status="idle" />);
    expect(idle.container.querySelector('.dot')).not.toBeInTheDocument();
    expect(idle.container.querySelector('.glyph')).toHaveAttribute('data-keep', 'true');
  });

  it('hides every sign from assistive tech', () => {
    for (const variant of ['badge', 'dot'] as const) {
      for (const status of AGENT_UI_STATUSES) {
        const { container, unmount } = render(<StatusBadge status={status} variant={variant} />);
        const signs = container.querySelectorAll('.dot, .glyph');
        expect(signs.length).toBeGreaterThan(0);
        for (const sign of signs) {
          expect(sign.closest('[aria-hidden="true"]')).not.toBeNull();
        }
        unmount();
      }
    }
  });

  it('renders the badge without a sign when withIcon is false', () => {
    const { container } = render(<StatusBadge status="running" withIcon={false} />);
    const root = container.querySelector('.mantine-Badge-root');
    expect(root).not.toHaveAttribute('data-sign');
    expect(root).not.toHaveAttribute('data-with-left-section');
    expect(container.querySelector('.dot, .glyph, svg')).not.toBeInTheDocument();
  });

  it('sizes the icon by the size prop', () => {
    const sizes = { xs: '10', sm: '12', md: '14', lg: '16', xl: '18' } as const;
    for (const [size, side] of Object.entries(sizes)) {
      const { container, unmount } = render(
        <StatusBadge status="success" size={size as keyof typeof sizes} />
      );
      expect(container.querySelector('svg')).toHaveAttribute('width', side);
      unmount();
    }
  });

  it('shows a loader for pending in the dot variant and a kept dot once it is done', () => {
    const { container, rerender } = render(<StatusBadge status="pending" variant="dot" />);
    expect(container.querySelector('.mantine-Loader-root')).toBeInTheDocument();
    expect(container.querySelector('.dot')).not.toHaveAttribute('data-keep');
    expect(container.querySelector('.dot')).not.toHaveAttribute('data-live');
    rerender(<StatusBadge status="success" variant="dot" />);
    expect(container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
    expect(container.querySelector('.dot')).toHaveAttribute('data-keep', 'true');
  });

  it('marks the dot of running as live in the dot variant', () => {
    const { container } = render(<StatusBadge status="running" variant="dot" size="xs" />);
    expect(container.querySelector('.dot')).toHaveAttribute('data-live', 'true');
    expect(container.querySelector('.dotRoot')).toHaveAttribute('data-size', 'xs');
  });

  it('puts the label into the title only when the label is cut, unless a title is given', () => {
    const { container, rerender } = render(
      <StatusBadge status="error" label="Failed to start the server" />
    );
    const root = container.querySelector<HTMLElement>('[data-status="error"]')!;
    const label = screen.getByText('Failed to start the server');
    fireEvent.pointerEnter(root);
    expect(root).not.toHaveAttribute('title');
    Object.defineProperty(label, 'scrollWidth', { configurable: true, value: 250 });
    Object.defineProperty(label, 'clientWidth', { configurable: true, value: 91 });
    fireEvent.pointerEnter(root);
    expect(root).toHaveAttribute('title', 'Failed to start the server');
    rerender(<StatusBadge status="error" label="Failed" title="Exit code 1" variant="dot" />);
    expect(container.querySelector('[data-status="error"]')).toHaveAttribute(
      'title',
      'Exit code 1'
    );
    expect(screen.getByText('Failed')).toHaveAttribute('data-truncate', 'end');
  });

  it('finds the label through its own attribute, not through a module class', () => {
    render(<StatusBadge status="disabled" size="xs" label="Paused" />);
    const label = screen.getByText('Paused');
    expect(label).toHaveAttribute('data-label');
    expect(label.closest('[data-status="disabled"]')).toHaveAttribute('data-size', 'xs');
  });

  it('measures the cut label of the dot variant and keeps a given pointer handler', () => {
    const onPointerEnter = jest.fn();
    const { container } = render(
      <StatusBadge
        status="running"
        label="Connecting"
        variant="dot"
        onPointerEnter={onPointerEnter}
      />
    );
    const root = container.querySelector<HTMLElement>('[data-status="running"]')!;
    const label = screen.getByText('Connecting');
    Object.defineProperty(label, 'scrollWidth', { configurable: true, value: 120 });
    Object.defineProperty(label, 'clientWidth', { configurable: true, value: 60 });
    fireEvent.pointerEnter(root);
    expect(root).toHaveAttribute('title', 'Connecting');
    expect(onPointerEnter).toHaveBeenCalledTimes(1);
  });

  it('passes className, style, attributes and ref to the root in both variants', () => {
    for (const variant of ['badge', 'dot'] as const) {
      const ref = React.createRef<HTMLDivElement>();
      const { container, unmount } = render(
        <StatusBadge
          status="success"
          variant={variant}
          className="mine"
          style={{ maxWidth: 80 }}
          aria-label="Server status: connected"
          data-testid="status"
          ref={ref}
        />
      );
      const root = container.querySelector('[data-status="success"]') as HTMLElement;
      expect(root).toHaveClass('mine');
      expect(root.style.maxWidth).toBe('80px');
      expect(root).toHaveAttribute('aria-label', 'Server status: connected');
      expect(root).toHaveAttribute('data-testid', 'status');
      expect(ref.current).toBe(root);
      unmount();
    }
  });

  it('is not focusable', () => {
    const { container } = render(<StatusBadge status="running" />);
    expect(container.querySelector('[tabindex]')).not.toBeInTheDocument();
  });

  it('falls back to idle for a status outside the vocabulary', () => {
    expect(getStatusMeta('archived' as never)).toBe(getStatusMeta('idle'));
    render(<StatusBadge status={'archived' as never} />);
    expect(screen.getByText('Idle')).toBeInTheDocument();
  });

  it('puts the status mark of the Modern look only into a badge that draws its own sign', () => {
    const marks = (node: React.ReactElement) =>
      render(node).container.querySelectorAll('[data-status] [data-status]').length;
    expect(marks(<StatusBadge status="running" />)).toBe(1);
    expect(marks(<StatusBadge status="success" />)).toBe(1);
    expect(marks(<StatusBadge status="running" withIcon={false} />)).toBe(0);
    expect(marks(<StatusBadge status="running" icon={<svg />} />)).toBe(0);
    expect(marks(<StatusBadge status="running" staticSign />)).toBe(0);
    expect(marks(<StatusBadge status="running" variant="dot" />)).toBe(0);
  });

  it('draws the status icon instead of the dot with signShape="icon"', () => {
    const { container, unmount } = render(<StatusBadge status="warning" variant="dot" />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
    unmount();

    const shaped = render(<StatusBadge status="warning" variant="dot" signShape="icon" />);
    expect(shaped.container.querySelector('svg')).toBeInTheDocument();
    expect(shaped.container.querySelector('[data-keep]')).toBeInTheDocument();
    shaped.unmount();

    const running = render(<StatusBadge status="running" variant="dot" signShape="icon" />);
    expect(running.container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('draws a still dot instead of the loader with staticSign', () => {
    const badge = render(<StatusBadge status="running" staticSign />);
    expect(badge.container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
    expect(badge.container.querySelector('[data-sign="dot"]')).toBeInTheDocument();
    expect(badge.container.querySelector('[data-live]')).not.toBeInTheDocument();
    badge.unmount();

    const dot = render(<StatusBadge status="running" variant="dot" staticSign />);
    expect(dot.container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
    expect(dot.container.querySelector('[data-keep]')).toBeInTheDocument();
    expect(dot.container.querySelector('[data-live]')).not.toBeInTheDocument();
    dot.unmount();

    const done = render(<StatusBadge status="success" staticSign />);
    expect(done.container.querySelector('svg')).toBeInTheDocument();
  });

  it('draws a given icon in place of the loader, the dot and the halo', () => {
    const icon = <svg data-testid="clock" />;
    const badge = render(<StatusBadge status="pending" label="Scheduled" icon={icon} />);
    expect(badge.getByTestId('clock').closest('[data-custom]')).toHaveAttribute('aria-hidden');
    expect(badge.container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
    expect(badge.container.querySelector('[data-sign="icon"]')).toBeInTheDocument();
    expect(badge.container.querySelector('[data-live]')).not.toBeInTheDocument();
    badge.unmount();

    const dot = render(<StatusBadge status="running" variant="dot" icon={icon} />);
    expect(dot.getByTestId('clock')).toBeInTheDocument();
    expect(dot.container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
    expect(dot.container.querySelector('[data-live]')).not.toBeInTheDocument();
    dot.unmount();

    const hidden = render(<StatusBadge status="pending" icon={icon} withIcon={false} />);
    expect(hidden.queryByTestId('clock')).not.toBeInTheDocument();
  });
});
