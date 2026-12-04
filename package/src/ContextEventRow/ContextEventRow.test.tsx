import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ContextEventRow } from './ContextEventRow';

describe('ContextEventRow/ContextEventRow', () => {
  it('renders the verb and object and expands to the items', async () => {
    render(
      <ContextEventRow
        kind="directory"
        label="src/auth"
        detail="3 files"
        items={['a.ts', 'b.ts']}
      />
    );
    expect(screen.getByText('Listed')).toBeInTheDocument();
    expect(screen.getByText('src/auth · 3 files')).toBeInTheDocument();
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('a.ts')).toBeInTheDocument();
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('is a static row without items', () => {
    render(<ContextEventRow kind="skill" label="pdf" labels={{ skill: 'Using skill' }} />);
    expect(screen.getByText('Using skill')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a static row with an empty item list', () => {
    render(<ContextEventRow kind="directory" label="src/empty" items={[]} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the full text of every item in its title', () => {
    const long =
      "TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'";
    render(<ContextEventRow kind="diagnostics" label="retry.ts" items={[long]} defaultExpanded />);
    expect(screen.getByText(long)).toHaveAttribute('title', long);
  });

  it('lets diagnostics messages wrap in every look', () => {
    const css = readFileSync(join(__dirname, 'ContextEventRow.module.css'), 'utf8');
    expect(css).toMatch(
      /\.root\[data-context-kind='diagnostics'\] \{\s*--ae-context-event-row-item-overflow: auto;\s*--ae-context-event-row-item-white-space: normal;/
    );
    const { container } = render(
      <ContextEventRow kind="diagnostics" label="retry.ts" items={['TS2345: long message']} />
    );
    expect(container.querySelector('[data-context-kind="diagnostics"]')).not.toBeNull();
  });

  it('starts open with defaultExpanded', () => {
    render(<ContextEventRow kind="directory" label="src" items={['a.ts']} defaultExpanded />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });

  it('toggles with the keyboard', async () => {
    render(<ContextEventRow kind="directory" label="src" items={['a.ts']} />);
    const toggle = screen.getByRole('button');
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('reports the new state and follows a controlled value', async () => {
    const onExpandedChange = jest.fn();
    function Controlled() {
      const [expanded, setExpanded] = useState(false);
      return (
        <ContextEventRow
          kind="directory"
          label="src"
          items={['a.ts']}
          expanded={expanded}
          onExpandedChange={(next) => {
            onExpandedChange(next);
            setExpanded(next);
          }}
        />
      );
    }
    render(<Controlled />);
    const toggle = screen.getByRole('button');
    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays closed when controlled and the parent ignores the change', async () => {
    const onExpandedChange = jest.fn();
    render(
      <ContextEventRow
        kind="directory"
        label="src"
        items={['a.ts']}
        expanded={false}
        onExpandedChange={onExpandedChange}
      />
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('falls back to the file icon and the kind as verb for an unknown kind', () => {
    render(<ContextEventRow kind={'notebook' as never} label="analysis.ipynb" />);
    expect(screen.getByText('notebook')).toBeInTheDocument();
    expect(screen.getByText('analysis.ipynb')).toBeInTheDocument();
  });

  it('keeps the object stronger than the muted verb in Modern', () => {
    const css = readFileSync(join(__dirname, 'ContextEventRow.module.css'), 'utf8');
    expect(css).toMatch(
      /--ae-tool-label-color: var\(--ae-fg-muted\);\s*--ae-tool-row-base-detail-color: var\(--ae-fg\);/
    );
  });
});
