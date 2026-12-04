import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { useState } from 'react';
import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { ToolRowBase } from './ToolRowBase';

function NestedRows() {
  const [opened, setOpened] = useState(false);
  return (
    <ToolRowBase completeLabel="Actions" isAnimating={false} expandable defaultOpen>
      <ToolRowBase
        completeLabel="Search pages"
        isAnimating={false}
        expandable
        expanded={opened}
        onToggleExpand={() => setOpened((value) => !value)}
      >
        {opened && <p>Found three pages</p>}
      </ToolRowBase>
    </ToolRowBase>
  );
}

describe('ToolRowBase disclosure', () => {
  it('gives the truncated detail its full text as a title', () => {
    const detail = 'packages/very/long/path/to/a/file/that/does/not/fit.tsx';
    render(<ToolRowBase completeLabel="Read" isAnimating={false} detail={detail} />, {
      wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider>,
    });
    expect(screen.getByText(detail)).toHaveAttribute('title', detail);
  });

  it('makes nested lazy details visible in the click commit, without waiting for animation frames', () => {
    render(<NestedRows />, {
      wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider>,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search pages' }));
    expect(screen.getByText('Found three pages')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Search pages' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('marks closed details inert and inaccessible immediately, and handles rapid reversal', () => {
    render(
      <ToolRowBase completeLabel="Action" isAnimating={false} expandable defaultOpen>
        <input aria-label="Details field" defaultValue="Retained" />
      </ToolRowBase>,
      { wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider> }
    );
    const trigger = screen.getByRole('button', { name: 'Action' });
    const input = screen.getByRole('textbox');
    fireEvent.click(trigger);
    expect(input.closest('[aria-hidden="true"]')).toHaveAttribute('inert');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByRole('textbox')).toBe(input);
    expect(input).toBeVisible();
    expect(input).toHaveValue('Retained');
  });
});

describe('ToolRowBase states', () => {
  const css = readFileSync(join(__dirname, 'ToolRowBase.module.css'), 'utf8');

  it('draws the focus ring around the visible row, not across the full-width button', () => {
    expect(css).toMatch(/\.root \.trigger:focus-visible \{\s*outline: none;/);
    expect(css).toMatch(
      /\.trigger:focus-visible \.row \{\s*outline: rem\(2px\) solid var\(--ae-focus\);/
    );
  });

  it('gives an expandable row a 40px target on coarse pointers', () => {
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*min-height: rem\(40px\);/);
  });

  it('answers hover only on devices that hover and always shows the chevron on touch', () => {
    expect(css).toMatch(/@media \(hover: hover\) \{\s*\.trigger:hover \.label/);
    expect(css).toMatch(/@media \(hover: none\) \{\s*\.chevron \{\s*opacity: 1;/);
  });

  it('announces a changed status politely outside the button', () => {
    const { rerender } = render(
      <ToolRowBase completeLabel="Ran" isAnimating={false} expandable announcement="">
        details
      </ToolRowBase>,
      { wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider> }
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('');
    expect(screen.getByRole('button', { name: 'Ran' })).not.toContainElement(status);
    rerender(
      <ToolRowBase completeLabel="Ran" isAnimating={false} expandable announcement="Ran for 2s">
        details
      </ToolRowBase>
    );
    expect(screen.getByRole('status')).toHaveTextContent('Ran for 2s');
  });

  it('renders no live region unless asked', () => {
    render(<ToolRowBase completeLabel="Ran" isAnimating={false} />, {
      wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider>,
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
