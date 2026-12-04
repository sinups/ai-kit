import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@mantine-tests/core';
import { TextShimmer } from './TextShimmer';

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: reduced && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

describe('TextShimmer/TextShimmer', () => {
  const original = window.matchMedia;
  afterEach(() => {
    window.matchMedia = original;
  });

  it('renders the text in a span with the timing variables', () => {
    render(
      <TextShimmer duration={1.4} spread={80}>
        Syncing metadata
      </TextShimmer>
    );
    const node = screen.getByText('Syncing metadata');
    expect(node.tagName).toBe('SPAN');
    expect(node.style.getPropertyValue('--ae-shimmer-duration')).toBe('1.4s');
    expect(node.style.getPropertyValue('--ae-shimmer-spread')).toBe('80px');
  });

  it('sizes the highlight from spread and leaves it unset without the prop', () => {
    const css = readFileSync(join(__dirname, 'TextShimmer.module.css'), 'utf8');
    expect(css).toContain('calc(50% - var(--ae-shimmer-spread, 24%) / 2)');
    expect(css).toContain('calc(50% + var(--ae-shimmer-spread, 24%) / 2)');
    render(<TextShimmer>Idle</TextShimmer>);
    expect(screen.getByText('Idle').style.getPropertyValue('--ae-shimmer-spread')).toBe('');
  });

  it('renders another element with as', () => {
    render(<TextShimmer as="h3">Thinking</TextShimmer>);
    expect(screen.getByRole('heading', { name: 'Thinking' })).toBeInTheDocument();
  });

  it('starts after the given delay', () => {
    render(<TextShimmer delay={0.6}>Calculating</TextShimmer>);
    expect(screen.getByText('Calculating').style.animationDelay).toBe('0.6s');
  });

  it('keeps the style and class it is given', () => {
    render(
      <TextShimmer className="custom" style={{ fontWeight: 500 }}>
        Working
      </TextShimmer>
    );
    const node = screen.getByText('Working');
    expect(node).toHaveClass('custom');
    expect(node.style.fontWeight).toBe('500');
  });

  it('stands still under reduced motion', () => {
    mockReducedMotion(true);
    render(<TextShimmer>Reading</TextShimmer>);
    expect(screen.getByText('Reading')).toHaveAttribute('data-static');
  });
});
