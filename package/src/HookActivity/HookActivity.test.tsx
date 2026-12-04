import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { HookActivity } from './HookActivity';

describe('HookActivity/HookActivity', () => {
  it('shows running hooks without details', () => {
    render(<HookActivity event="PreToolUse" status="running" hooks={[{ name: 'lint' }]} />);
    expect(screen.getByText('Running PreToolUse hooks…')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('opens a blocked hook with its reason and hooks', () => {
    render(
      <HookActivity
        event="PreToolUse"
        status="blocked"
        reason="rm -rf is not allowed"
        hooks={[{ name: 'guard.sh', durationMs: 1200, error: 'denied' }]}
      />
    );
    expect(screen.getByText('Blocked by PreToolUse hook')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('guard.sh')).toHaveAttribute('title', 'guard.sh');
    expect(screen.getByText('1s')).toBeInTheDocument();
    expect(screen.getByText('denied')).toBeInTheDocument();
  });

  it('counts finished hooks and starts them closed', () => {
    render(<HookActivity event="Stop" status="done" hooks={[{ name: 'a' }, { name: 'b' }]} />);
    expect(screen.getByText('Ran 2 Stop hooks')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not claim zero hooks when the list is unknown', () => {
    render(<HookActivity event="Stop" status="done" />);
    expect(screen.getByText('Ran Stop hooks')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps a failed hook closed with defaultExpanded false', () => {
    render(<HookActivity event="Stop" status="error" reason="exit 2" defaultExpanded={false} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens when a running hook ends blocked', () => {
    const hooks = [{ name: 'guard.sh' }];
    const { rerender } = render(<HookActivity event="PreToolUse" status="running" hooks={hooks} />);
    rerender(
      <>
        <HookActivity event="PreToolUse" status="blocked" reason="Not allowed" hooks={hooks} />
      </>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Not allowed')).toBeInTheDocument();
  });

  it('asks a controlled parent to open once when a running hook ends blocked', () => {
    const onExpandedChange = jest.fn();
    const hooks = [{ name: 'guard.sh' }];
    const { rerender } = render(
      <HookActivity
        event="PreToolUse"
        status="running"
        hooks={hooks}
        expanded={false}
        onExpandedChange={onExpandedChange}
      />
    );
    rerender(
      <>
        <HookActivity
          event="PreToolUse"
          status="blocked"
          reason="Not allowed"
          hooks={hooks}
          expanded={false}
          onExpandedChange={onExpandedChange}
        />
      </>
    );
    rerender(
      <>
        <HookActivity
          event="PreToolUse"
          status="blocked"
          reason="Not allowed"
          hooks={hooks}
          expanded={false}
          onExpandedChange={onExpandedChange}
        />
      </>
    );
    expect(onExpandedChange).toHaveBeenCalledTimes(1);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays closed when a running hook ends done', () => {
    const hooks = [{ name: 'lint' }];
    const { rerender } = render(
      <HookActivity event="PostToolUse" status="running" hooks={hooks} />
    );
    rerender(
      <>
        <HookActivity event="PostToolUse" status="done" hooks={hooks} />
      </>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('toggles the details and reports the state in controlled mode', async () => {
    const onExpandedChange = jest.fn();
    function Controlled() {
      const [expanded, setExpanded] = useState(false);
      return (
        <HookActivity
          event="PostToolUse"
          status="done"
          hooks={[{ name: 'lint', durationMs: 640 }]}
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
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('uses label overrides', () => {
    render(
      <HookActivity
        event="Stop"
        status="error"
        labels={{ error: (event) => `${event}: hook error` }}
        reason="exit 1"
      />
    );
    expect(screen.getByText('Stop: hook error')).toBeInTheDocument();
  });

  it('puts the duration at the end of the hook row in Modern only', () => {
    const css = readFileSync(join(__dirname, 'HookActivity.module.css'), 'utf8');
    expect(css).toMatch(
      /\.duration \{[^}]*margin-inline-start: var\(--ae-hook-activity-duration-margin, 0\);/
    );
    expect(css).toMatch(
      /:global\(\.ae-look-modern\) \{[^}]*--ae-hook-activity-duration-margin: auto;/
    );
    render(
      <HookActivity
        event="PostToolUse"
        status="done"
        hooks={[{ name: 'lint.sh', durationMs: 35 }]}
        defaultExpanded
      />
    );
    expect(screen.getByText('35ms').className).toMatch(/duration/);
  });
});
