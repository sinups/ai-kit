import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@mantine-tests/core';
import userEvent from '@testing-library/user-event';
import { CompactBoundary } from './CompactBoundary';

const CSS = readFileSync(join(__dirname, 'CompactBoundary.module.css'), 'utf8');

function boundaryText(container: HTMLElement) {
  return container.querySelector('[data-compact-boundary]')?.textContent?.replace(/\s+/g, ' ');
}

describe('CompactBoundary/CompactBoundary', () => {
  it('shows the label with the token change', () => {
    const { container } = render(<CompactBoundary tokensBefore={182_400} tokensAfter={12_300} />);
    expect(boundaryText(container)).toBe('History summarized · 182k → 12.3k tokens');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('leaves out token sizes that are not finite numbers instead of printing NaN', () => {
    const { container, rerender } = render(<CompactBoundary tokensAfter={Number.NaN} />);
    expect(boundaryText(container)).toBe('History summarized');
    rerender(<CompactBoundary tokensBefore={Number.NaN} tokensAfter={12_300} />);
    expect(boundaryText(container)).toBe('History summarized · 12.3k tokens');
    rerender(<CompactBoundary tokensBefore={182_400} tokensAfter={Number.POSITIVE_INFINITY} />);
    expect(boundaryText(container)).toBe('History summarized');
  });

  it('keeps the token change out of the truncated label', () => {
    render(
      <CompactBoundary
        label="Summarized everything before the migration of the upload client"
        tokensBefore={182_400}
        tokensAfter={12_300}
      />
    );
    const label = screen.getByText(
      'Summarized everything before the migration of the upload client'
    );
    expect(label).toHaveAttribute('data-truncate', 'end');
    const tokens = screen.getByText(/182k → 12\.3k tokens/);
    expect(label).not.toContainElement(tokens);
    expect(tokens).not.toHaveAttribute('data-truncate');
  });

  it('leaves the color of the token change to the stylesheet', () => {
    render(<CompactBoundary tokensBefore={182_400} tokensAfter={12_300} />);
    expect(screen.getByText(/182k → 12\.3k tokens/).style.color).toBe('');
  });

  it('shows no token change when only the size before is known', () => {
    const { container } = render(<CompactBoundary tokensBefore={182_400} />);
    expect(boundaryText(container)).toBe('History summarized');
  });

  it('toggles the summary and points the button at it', async () => {
    render(<CompactBoundary label="History trimmed" summary="Kept **decisions** only" />);
    const toggle = screen.getByRole('button', { name: /History trimmed/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const region = document.getElementById(toggle.getAttribute('aria-controls') ?? '');
    expect(region).not.toBeNull();
    expect(region).toHaveAttribute('inert');
    expect(region).toHaveAttribute('aria-hidden', 'true');

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(region).not.toHaveAttribute('inert');
    expect(screen.getByText('decisions')).toBeInTheDocument();

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(region).toHaveAttribute('inert');
  });

  it('toggles with Enter and Space', async () => {
    render(<CompactBoundary summary="Kept decisions only" />);
    const toggle = screen.getByRole('button', { name: /History summarized/ });
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on mount with defaultExpanded', () => {
    render(<CompactBoundary summary="Kept **decisions** only" defaultExpanded />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('decisions')).toBeInTheDocument();
  });

  it('follows the expanded prop and reports toggles', async () => {
    const onExpandedChange = jest.fn();
    function Controlled() {
      const [expanded, setExpanded] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setExpanded(true)}>
            Open from outside
          </button>
          <CompactBoundary
            summary="Kept decisions only"
            expanded={expanded}
            onExpandedChange={(next) => {
              onExpandedChange(next);
              setExpanded(next);
            }}
          />
        </>
      );
    }
    render(<Controlled />);
    const toggle = screen.getByRole('button', { name: /History summarized/ });
    await userEvent.click(screen.getByRole('button', { name: 'Open from outside' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(onExpandedChange).not.toHaveBeenCalled();

    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays closed when controlled and the host ignores the toggle', async () => {
    const onExpandedChange = jest.fn();
    render(
      <CompactBoundary
        summary="Kept decisions only"
        expanded={false}
        onExpandedChange={onExpandedChange}
      />
    );
    const toggle = screen.getByRole('button');
    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders no button for a blank summary without kept context', () => {
    render(<CompactBoundary summary={'   \n  '} tokensAfter={9_800} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('writes the direction to data-direction', () => {
    const { container } = render(<CompactBoundary direction="up-to" />);
    expect(container.querySelector('[data-compact-boundary]')).toHaveAttribute(
      'data-direction',
      'up-to'
    );
  });

  it('labels the summarized side and shows the kept context', async () => {
    const { container, rerender } = render(
      <CompactBoundary direction="from" tokensAfter={9_800} />
    );
    expect(boundaryText(container)).toBe('Summarized from here · 9.8k tokens');

    rerender(
      <CompactBoundary direction="from" tokensAfter={9_800} labels={{ tokens: '{tokens} left' }} />
    );
    expect(boundaryText(container)).toBe('Summarized from here · 9.8k left');

    rerender(<CompactBoundary direction="up-to" userContext="decisions about auth" />);
    const toggle = screen.getByRole('button', { name: /Summarized up to here/ });
    await userEvent.click(toggle);
    expect(screen.getByText('Kept: decisions about auth')).toBeInTheDocument();

    rerender(<CompactBoundary direction="up-to" label="Earlier turns summarized" />);
    expect(screen.getByText('Earlier turns summarized')).toBeInTheDocument();
  });

  it('grows the toggle to a 40px target on touch and stops its motion under reduced motion', () => {
    expect(CSS).toMatch(/@media \(pointer: coarse\) \{\s*min-height: rem\(40px\);/);
    expect(CSS).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*\.toggle,\s*\.chevron \{\s*transition: none;/
    );
    expect(CSS).toMatch(/transition: transform 360ms var\(--ae-ease\);/);
  });
});
