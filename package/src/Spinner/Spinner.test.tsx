import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IconSpinner, IconThinSpinner } from '../icons';
import { Spinner } from './Spinner';

const CSS = readFileSync(join(__dirname, 'Spinner.module.css'), 'utf8');

describe('Spinner', () => {
  it('is a 14px decorative ring of a track and an arc by default', () => {
    const { container } = render(<Spinner />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '14');
    expect(svg).toHaveAttribute('height', '14');
    expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
    expect(container.querySelectorAll('circle')).toHaveLength(2);
  });

  it('becomes a named status with a label', () => {
    render(<Spinner label="Saving" />);
    const status = screen.getByRole('status', { name: 'Saving' });
    expect(status).not.toHaveAttribute('aria-hidden');
  });

  it('takes a size, a class, classes of its circles and the rest of the svg props', () => {
    const { container } = render(
      <Spinner
        size={20}
        className="mine"
        classNames={{ track: 'my-track', arc: 'my-arc' }}
        data-testid="ring"
        style={{ color: 'red' }}
      />
    );
    const svg = screen.getByTestId('ring');
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveClass('mine');
    expect(svg).toHaveStyle({ color: 'red' });
    const [track, arc] = [...container.querySelectorAll('circle')];
    expect(track).toHaveClass('my-track');
    expect(arc).toHaveClass('my-arc');
  });

  it('stops turning under reduced motion and keeps every rule weaker than a class of the caller', () => {
    expect(CSS).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*:where\(\.root\) \{\s*animation: none;/
    );
    const selectors = [...CSS.matchAll(/^([^\s@}][^{]*)\{/gm)].map((match) => match[1].trim());
    expect(
      selectors.filter(
        (selector) => !/^(svg)?:where\(|^:global\(\.ae-look-modern\)$/.test(selector)
      )
    ).toEqual([]);
  });

  it('stays inline on the middle of the line against an element reset of svg', () => {
    expect(CSS).toMatch(
      /svg:where\(\.root\) \{\s*display: inline-block;\s*vertical-align: middle;\s*\}/
    );
  });

  it('starts the arc at the top, and the kit icons where their old drawings did', () => {
    expect(CSS).toMatch(/rotate\(var\(--ae-spinner-arc-start, -90deg\)\)/);
    expect(CSS).toMatch(/rotate\(var\(--ae-spinner-thin-start, 0deg\)\)/);
    expect(CSS).toMatch(/rotate\(var\(--ae-spinner-bold-start, 180deg\)\)/);
  });

  it('keeps the kit spinner icons on the ring with their own sizes and variants', () => {
    const { container } = render(
      <>
        <IconSpinner className="plan" />
        <IconThinSpinner className="bash" />
        <IconThinSpinner size={20} />
      </>
    );
    const [bold, thin, sized] = [...container.querySelectorAll('svg')];
    expect(bold).toHaveAttribute('data-variant', 'bold');
    expect(bold).toHaveAttribute('width', '16');
    expect(bold).toHaveClass('plan');
    expect(thin).toHaveAttribute('data-variant', 'thin');
    expect(thin).toHaveAttribute('width', '12');
    expect(thin).toHaveClass('bash');
    expect(thin).toHaveAttribute('aria-hidden', 'true');
    expect(thin.style.animation).toBe('');
    expect(sized).toHaveAttribute('width', '20');
  });
});
