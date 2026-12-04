import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { SpiralLoader } from './SpiralLoader';

const CSS = readFileSync(join(__dirname, 'SpiralLoader.module.css'), 'utf8');

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

function mockReducedMotion(matches: boolean) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: matches && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

function parts(container: HTMLElement) {
  const root = container.querySelector('svg')?.parentElement as HTMLElement;
  const group = root.querySelector('svg > g') as SVGGElement;
  const path = root.querySelector('path') as SVGPathElement;
  return { root, group, path };
}

describe('SpiralLoader', () => {
  const matchMedia = window.matchMedia;

  beforeEach(() => mockReducedMotion(false));

  afterEach(() => {
    window.matchMedia = matchMedia;
  });

  it('is a 16px decorative square that starts in the fast phase', () => {
    const { container } = render(<SpiralLoader />, { wrapper });
    const { root, group, path } = parts(container);
    expect(root).toHaveStyle({ width: '16px', height: '16px' });
    expect(root).not.toHaveAttribute('role');
    expect(root).not.toHaveAttribute('data-static');
    expect(root.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(group.style.animationDuration).toBe('0.5s');
    expect(path.style.animationDuration).toBe('0.5s');
  });

  it('slows down after four passes and speeds up again after two', () => {
    const { container } = render(<SpiralLoader />, { wrapper });
    const { group, path } = parts(container);
    for (let pass = 0; pass < 3; pass += 1) {
      fireEvent.animationIteration(group);
    }
    expect(group.style.animationDuration).toBe('0.5s');
    fireEvent.animationIteration(group);
    expect(group.style.animationDuration).toBe('1s');
    expect(path.style.animationDuration).toBe('1s');
    fireEvent.animationIteration(group);
    expect(group.style.animationDuration).toBe('1s');
    fireEvent.animationIteration(group);
    expect(group.style.animationDuration).toBe('0.5s');
  });

  it('counts the passes of the group only, not the ones bubbling from the path', () => {
    const { container } = render(<SpiralLoader />, { wrapper });
    const { group, path } = parts(container);
    for (let pass = 0; pass < 8; pass += 1) {
      fireEvent.animationIteration(path);
    }
    expect(group.style.animationDuration).toBe('0.5s');
  });

  it('marks itself static under reduced motion', () => {
    mockReducedMotion(true);
    const { container } = render(<SpiralLoader />, { wrapper });
    expect(parts(container).root).toHaveAttribute('data-static', 'true');
  });

  it('keeps the still frame inside its square in both rules that stop it', () => {
    const still = CSS.match(/\.root\[data-static\] \.path \{\s*stroke-dashoffset: (-?\d+);/);
    const media = CSS.match(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.path \{\s*stroke-dashoffset: (-?\d+);/
    );
    expect(still?.[1]).toBe('-40');
    expect(media?.[1]).toBe('-40');
  });

  it('becomes a named status with a label', () => {
    render(<SpiralLoader label="Thinking" />, { wrapper });
    expect(screen.getByRole('status', { name: 'Thinking' })).toBeInTheDocument();
  });

  it('passes on the size, the class, data attributes and every form of style', () => {
    const { rerender } = render(
      <SpiralLoader
        size={12}
        className="mine"
        data-activity-loader
        data-testid="loader"
        style={{ color: 'red' }}
      />,
      { wrapper }
    );
    const root = screen.getByTestId('loader');
    expect(root).toHaveClass('mine');
    expect(root).toHaveAttribute('data-activity-loader');
    expect(root).toHaveStyle({ width: '12px', height: '12px', color: 'red' });

    rerender(<SpiralLoader data-testid="loader" style={() => ({ color: 'blue' })} />);
    expect(screen.getByTestId('loader')).toHaveStyle({ width: '16px', color: 'blue' });

    rerender(<SpiralLoader data-testid="loader" style={[{ color: 'green' }, { margin: 4 }]} />);
    expect(screen.getByTestId('loader')).toHaveStyle({
      width: '16px',
      color: 'green',
      margin: '4px',
    });
  });
});
