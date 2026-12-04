import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { render } from '@testing-library/react';
import { CopyStateIcon } from './CopyStateIcon';

const CSS = readFileSync(join(__dirname, 'CopyStateIcon.module.css'), 'utf8');

describe('CopyStateIcon', () => {
  it('draws both icons with the default stroke and marks the copied state', () => {
    const { container, rerender } = render(<CopyStateIcon copied={false} size={14} />);
    const root = container.firstElementChild as HTMLElement;
    const icons = [...container.querySelectorAll('svg')];
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).not.toHaveAttribute('data-copied');
    expect(icons).toHaveLength(2);
    for (const icon of icons) {
      expect(icon).toHaveAttribute('width', '14');
      expect(icon).toHaveAttribute('stroke-width', '2');
    }
    rerender(<CopyStateIcon copied size={14} />);
    expect(root).toHaveAttribute('data-copied', 'true');
  });

  it('takes a stroke for both icons', () => {
    const { container } = render(<CopyStateIcon copied={false} size={16} stroke={1.5} />);
    for (const icon of container.querySelectorAll('svg')) {
      expect(icon).toHaveAttribute('stroke-width', '1.5');
    }
  });

  it('colors the check through its token and inherits the color without it', () => {
    expect(CSS).toMatch(/\.check \{\s*color: var\(--ae-copy-state-copied-color, currentColor\);/);
  });
});
