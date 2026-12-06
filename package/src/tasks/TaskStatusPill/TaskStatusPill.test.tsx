import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React, { createRef, useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { BackgroundTask, BackgroundTaskSummary } from '../types';
import { getTaskStatusPillParts, DEFAULT_TASK_STATUS_PILL_LABELS } from './task-status-pill-parts';
import { TaskStatusPill } from './TaskStatusPill';
import { DEFAULT_BACKGROUND_TASK_LABELS } from '../task-utils';

const task = (id: string, status: BackgroundTask['status']): BackgroundTask => ({
  id,
  kind: 'shell',
  title: id,
  status,
});

const summary = (counts: Partial<BackgroundTaskSummary>): BackgroundTaskSummary => ({
  total: 0,
  queued: 0,
  running: 0,
  completed: 0,
  failed: 0,
  cancelled: 0,
  ...counts,
});

function Steps({ steps, onOpen }: { steps: BackgroundTaskSummary[]; onOpen?: () => void }) {
  const [index, setIndex] = useState(0);
  return (
    <>
      <button type="button" onClick={() => setIndex((value) => value + 1)}>
        next
      </button>
      <TaskStatusPill summary={steps[index]} onOpen={onOpen} />
    </>
  );
}

const LABELS = { ...DEFAULT_BACKGROUND_TASK_LABELS, ...DEFAULT_TASK_STATUS_PILL_LABELS };

describe('tasks/TaskStatusPill', () => {
  it('puts the tasks that need the person right after the running ones', () => {
    expect(
      getTaskStatusPillParts(summary({ running: 3, queued: 1, failed: 1 }), LABELS, 2).map(
        (part) => `${part.count} ${part.label}`
      )
    ).toEqual(['3 running', '2 needs you', '1 queued', '1 failed']);
    expect(getTaskStatusPillParts(summary({ completed: 2 }), LABELS, 1)).toEqual([
      { kind: 'needsYou', count: 1, label: 'needs you' },
    ]);
  });

  it('names and marks the tasks that need the person', () => {
    render(<TaskStatusPill summary={summary({ running: 3 })} needsYou={1} onOpen={() => {}} />);
    const pill = screen.getByRole('button', {
      name: 'Background tasks: 3 running, 1 needs you',
    });
    expect(pill).toHaveAttribute('data-needs-you');
    expect(pill.querySelector('[data-kind="needsYou"]')).toHaveTextContent('1 needs you');
  });

  it('ignores a negative or fractional needsYou', () => {
    render(<TaskStatusPill summary={summary({ running: 1 })} needsYou={-2} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Background tasks: 1 running' })).not.toHaveAttribute(
      'data-needs-you'
    );
  });

  it('summarizes running and failed tasks and opens on click', async () => {
    const onOpen = jest.fn();
    render(
      <TaskStatusPill
        tasks={[task('a', 'running'), task('b', 'running'), task('c', 'failed')]}
        onOpen={onOpen}
      />
    );

    const button = screen.getByRole('button', { name: 'Background tasks: 2 running, 1 failed' });
    expect(button).toHaveAttribute('data-busy', 'true');
    expect(button).toHaveTextContent('2 running · 1 failed');
    expect(button.querySelector('[data-kind="failed"]')).toHaveTextContent('1 failed');
    expect(button.querySelector('[data-kind="running"]')).toHaveTextContent('2 running');
    await userEvent.click(button);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens from the keyboard with Enter and Space', async () => {
    const onOpen = jest.fn();
    render(<TaskStatusPill tasks={[task('a', 'running')]} onOpen={onOpen} />);
    const button = screen.getByRole('button');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it('renders a status badge without onOpen and falls back to the done count', () => {
    render(<TaskStatusPill tasks={[task('a', 'completed'), task('b', 'completed')]} />);
    expect(screen.getByRole('status')).toHaveTextContent('2 done');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders nothing when empty unless asked to', () => {
    const { rerender } = render(<TaskStatusPill tasks={[]} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    rerender(<TaskStatusPill tasks={[]} showWhenEmpty labels={{ pillEmpty: 'Idle' }} />);
    expect(screen.getByRole('status')).toHaveTextContent('Idle');
  });

  it('stays a button that opens the list when empty with onOpen and showWhenEmpty', async () => {
    const onOpen = jest.fn();
    render(<TaskStatusPill tasks={[]} showWhenEmpty onOpen={onOpen} />);
    const button = screen.getByRole('button', { name: 'Background tasks: No tasks' });
    expect(button).not.toHaveAttribute('data-busy');
    await userEvent.click(button);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('counts subtasks unless countSubtasks is false', () => {
    const tree: BackgroundTask[] = [
      { ...task('parent', 'running'), children: [task('a', 'running'), task('b', 'failed')] },
    ];
    const { rerender } = render(<TaskStatusPill tasks={tree} />);
    expect(screen.getByRole('status')).toHaveTextContent('2 running · 1 failed');

    rerender(<TaskStatusPill tasks={tree} countSubtasks={false} />);
    expect(screen.getByRole('status')).toHaveTextContent('1 running');
  });

  it('prefers summary over tasks', () => {
    render(
      <TaskStatusPill tasks={[task('a', 'running')]} summary={summary({ total: 4, queued: 4 })} />
    );
    expect(screen.getByRole('status')).toHaveTextContent('4 queued');
    expect(screen.getByRole('status')).not.toHaveTextContent('running');
  });

  it('shows queued tasks without a loader and without data-busy', () => {
    render(<TaskStatusPill summary={summary({ total: 2, queued: 2 })} />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('2 queued');
    expect(status).not.toHaveAttribute('data-busy');
    expect(status.querySelector('.mantine-Loader-root')).toBeNull();
  });

  it('hides the loader from assistive tech while tasks run', () => {
    render(<TaskStatusPill summary={summary({ total: 1, running: 1 })} />);
    const loader = screen.getByRole('status').querySelector('.mantine-Loader-root');
    expect(loader).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the cancelled count when only cancelled tasks are left', () => {
    render(<TaskStatusPill tasks={[task('a', 'cancelled'), task('b', 'cancelled')]} />);
    expect(screen.getByRole('status')).toHaveTextContent('2 cancelled');
  });

  it('applies labels to every part and to the accessible name', () => {
    render(
      <TaskStatusPill
        summary={summary({ total: 6, running: 3, queued: 2, failed: 1 })}
        onOpen={() => {}}
        labels={{
          pillName: 'Tâches',
          pillRunning: 'en cours',
          pillQueued: 'en attente',
          pillFailed: 'en échec',
        }}
      />
    );
    const button = screen.getByRole('button', {
      name: 'Tâches: 3 en cours, 2 en attente, 1 en échec',
    });
    expect(button).toHaveTextContent('3 en cours · 2 en attente · 1 en échec');
  });

  it('keys parts by kind, so equal words do not collide', () => {
    const parts = getTaskStatusPillParts(summary({ running: 1, queued: 1, failed: 1 }), {
      ...LABELS,
      pillRunning: 'tasks',
      pillQueued: 'tasks',
      pillFailed: 'tasks',
    });
    expect(parts.map((part) => part.kind)).toEqual(['running', 'queued', 'failed']);

    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <TaskStatusPill
        summary={summary({ running: 1, queued: 1, failed: 1 })}
        labels={{ pillRunning: 'tasks', pillQueued: 'tasks', pillFailed: 'tasks' }}
      />
    );
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
    expect(screen.getByRole('status').querySelector('[data-kind="failed"]')).toHaveTextContent(
      '1 tasks'
    );
  });

  it('reports the list it controls with opened', () => {
    const { rerender } = render(
      <TaskStatusPill tasks={[task('a', 'running')]} onOpen={() => {}} opened={false} />
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    expect(button).toHaveAttribute('data-chevron', 'true');

    rerender(<TaskStatusPill tasks={[task('a', 'running')]} onOpen={() => {}} opened />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button')).toHaveAttribute('data-opened', 'true');
  });

  it('leaves aria-expanded off without opened', () => {
    render(<TaskStatusPill tasks={[task('a', 'running')]} onOpen={() => {}} />);
    const button = screen.getByRole('button');
    expect(button).not.toHaveAttribute('aria-expanded');
    expect(button).not.toHaveAttribute('data-chevron');
  });

  it('forwards ref, className, style and other root props', () => {
    const ref = createRef<HTMLElement>();
    render(
      <TaskStatusPill
        ref={ref}
        tasks={[task('a', 'running')]}
        onOpen={() => {}}
        className="custom"
        style={{ marginTop: 3 }}
        id="pill"
        data-testid="pill"
      />
    );
    const button = screen.getByTestId('pill');
    expect(ref.current).toBe(button);
    expect(button).toHaveClass('custom');
    expect(button).toHaveAttribute('id', 'pill');
    expect(button).toHaveStyle({ marginTop: '3px' });
  });

  it('announces a new failure and the end of the work, not every tick', async () => {
    render(
      <Steps
        onOpen={() => {}}
        steps={[
          summary({ running: 2 }),
          summary({ running: 1, completed: 1 }),
          summary({ running: 1, failed: 1 }),
          summary({ completed: 1, failed: 1 }),
        ]}
      />
    );
    const next = screen.getByRole('button', { name: 'next' });
    const live = screen.getByRole('status');
    expect(live).toHaveTextContent('');

    await userEvent.click(next);
    expect(live).toHaveTextContent('');

    await userEvent.click(next);
    expect(live).toHaveTextContent('Background tasks: 1 running, 1 failed');

    await userEvent.click(next);
    expect(live).toHaveTextContent('Background tasks: 1 failed');
  });

  it('marks a changed count so it can roll in, and leaves the first render still', async () => {
    render(<Steps steps={[summary({ running: 2 }), summary({ running: 3 })]} />);
    const count = () =>
      screen.getByRole('status').querySelector('[data-kind="running"] > :nth-child(2)');
    expect(count()).not.toHaveAttribute('data-previous');
    expect(count()?.firstElementChild).not.toHaveAttribute('data-changed');

    await userEvent.click(screen.getByRole('button', { name: 'next' }));
    expect(count()).toHaveTextContent(/^3$/);
    expect(count()).toHaveAttribute('data-previous', '2');
    expect(count()?.firstElementChild).toHaveAttribute('data-changed', 'true');
  });

  it('stops the spinner under reduced motion through its own class', () => {
    render(<TaskStatusPill summary={summary({ running: 1 })} />);
    expect(screen.getByRole('status').querySelector('.loader')).not.toBeNull();
  });

  it('keeps the full form when the row has room', () => {
    render(<TaskStatusPill summary={summary({ running: 2, failed: 1 })} onOpen={() => {}} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-compact');
  });

  it('switches to the short form when its parts overflow, and keeps the full name', () => {
    const scroll = jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(200);
    const client = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
    try {
      render(<TaskStatusPill summary={summary({ running: 2, failed: 1 })} onOpen={() => {}} />);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('data-compact', 'true');
      expect(button).toHaveAccessibleName('Background tasks: 2 running, 1 failed');
    } finally {
      scroll.mockRestore();
      client.mockRestore();
    }
  });

  it('holds the short form at its own width and lets the touch pill shrink to reach it', () => {
    const css = readFileSync(join(__dirname, 'TaskStatusPill.module.css'), 'utf8');
    expect(css).toMatch(/\.root\[data-compact\] \{\s*flex-shrink: 0;/);
    const coarse = css.slice(css.indexOf('@media (pointer: coarse)'));
    expect(coarse).toMatch(/min-width: 0;[^}]*overflow: visible;/);
  });

  it('keeps long counts whole', () => {
    render(<TaskStatusPill summary={summary({ running: 12345, failed: 678 })} />);
    expect(screen.getByRole('status')).toHaveTextContent('12345 running · 678 failed');
  });
});
