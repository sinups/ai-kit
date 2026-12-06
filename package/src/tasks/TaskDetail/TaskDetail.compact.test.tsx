import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { BackgroundTask } from '../types';
import { TaskDetail } from './TaskDetail';
import {
  formatStepDuration,
  getFinishedSteps,
  getStepPosition,
  getStepSegments,
} from './task-detail-steps';

const NOW = new Date('2026-09-17T12:00:00Z').getTime();

const step = (id: string, status: BackgroundTask['status'], ms?: number): BackgroundTask => ({
  id,
  kind: 'shell',
  title: `Step ${id}`,
  status,
  startedAt: status === 'queued' ? undefined : NOW - 60_000,
  endedAt: ms === undefined ? undefined : NOW - 60_000 + ms,
});

const steps = [
  step('a', 'completed', 2300),
  step('b', 'completed', 1700),
  step('c', 'running'),
  step('d', 'queued'),
  step('e', 'queued'),
  step('f', 'queued'),
];

const agent: BackgroundTask = {
  id: 'release',
  kind: 'agent',
  title: 'Claude Opus 5.5',
  status: 'running',
  startedAt: NOW - 4000,
  lastActivity: 'Drafting the release notes',
  children: steps,
};

describe('tasks/TaskDetail steps', () => {
  it('counts the current step among the started ones', () => {
    expect(getStepPosition(steps)).toBe(3);
    expect(getStepPosition([])).toBe(0);
  });

  it('keeps the latest finished steps up to the limit', () => {
    expect(getFinishedSteps(steps, 3).map((item) => item.id)).toEqual(['a', 'b']);
    expect(getFinishedSteps(steps, 1).map((item) => item.id)).toEqual(['b']);
    expect(getFinishedSteps(steps, 0)).toEqual([]);
  });

  it('splits the bar by duration and gives unknown steps the mean', () => {
    const segments = getStepSegments(steps);
    const total = segments.reduce((sum, segment) => sum + segment.percent, 0);
    expect(total).toBeCloseTo(100);
    expect(segments[0].percent).toBeGreaterThan(segments[1].percent);
    expect(segments[2].percent).toBeCloseTo(segments[3].percent);
    expect(segments.map((segment) => segment.status)).toEqual(steps.map((item) => item.status));
  });

  it('gives every step a visible share and handles steps without times', () => {
    const segments = getStepSegments([
      step('long', 'completed', 600_000),
      step('short', 'completed', 10),
    ]);
    expect(segments[1].percent).toBeGreaterThan(3);
    const even = getStepSegments([step('x', 'queued'), step('y', 'queued')]);
    expect(even.map((segment) => segment.percent)).toEqual([50, 50]);
    expect(getStepSegments([])).toEqual([]);
  });

  it('formats short steps with a tenth of a second', () => {
    expect(formatStepDuration(2340)).toBe('2.3s');
    expect(formatStepDuration(400)).toBe('400ms');
    expect(formatStepDuration(75_000)).toBe('1m 15s');
    expect(formatStepDuration(Number.NaN)).toBe('');
  });
});

describe('tasks/TaskDetail compact', () => {
  it('shows the current step, finished steps, position and the log action', async () => {
    const onOpenLog = jest.fn();
    render(
      <TaskDetail
        task={agent}
        variant="compact"
        meta="$0.026"
        subtitle="Release agent · web-app"
        onStop={jest.fn()}
        onOpenLog={onOpenLog}
      />
    );
    expect(screen.getByRole('heading', { name: 'Claude Opus 5.5' })).toBeInTheDocument();
    expect(screen.getByText('$0.026')).toBeInTheDocument();
    expect(screen.getByText('Release agent · web-app')).toBeInTheDocument();
    expect(screen.getByText('Drafting the release notes')).toBeInTheDocument();
    expect(screen.getByText('Step a')).toBeInTheDocument();
    expect(screen.getByText('2.3s')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Step 3 of 6' })).toHaveTextContent('3/6');
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Log' }));
    expect(onOpenLog).toHaveBeenCalledWith(expect.objectContaining({ id: 'release' }));
  });

  it('collapses the body uncontrolled and reports the change', async () => {
    const onExpandedChange = jest.fn();
    render(<TaskDetail task={agent} variant="compact" onExpandedChange={onExpandedChange} />);
    const toggle = screen.getByRole('button', { name: 'Collapse' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Expand' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('follows a controlled expanded value', async () => {
    const onExpandedChange = jest.fn();
    render(
      <TaskDetail
        task={agent}
        variant="compact"
        expanded={false}
        onExpandedChange={onExpandedChange}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Expand' }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Expand' })).toBeInTheDocument();
  });

  it('falls back to the running step title and hides the step list with maxSteps 0', () => {
    render(
      <TaskDetail task={{ ...agent, lastActivity: undefined }} variant="compact" maxSteps={0} />
    );
    expect(screen.getByText('Step c')).toBeInTheDocument();
    expect(screen.queryByText('Step a')).not.toBeInTheDocument();
  });

  it('uses the progress bar when there are no steps and shows the failure', () => {
    render(
      <TaskDetail
        task={{
          id: 'sync',
          kind: 'workflow',
          title: 'Contact sync',
          status: 'failed',
          progress: { value: 3, max: 8, label: '3 of 8' },
          error: 'The CRM refused the token',
        }}
        variant="compact"
        onRetryTask={jest.fn()}
      />
    );
    expect(screen.getByRole('progressbar', { name: '3 of 8' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('The CRM refused the token');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Step/ })).not.toBeInTheDocument();
  });

  it('keeps the kind icon for steps getStepIcon returns undefined for and empties the slot for null', () => {
    const { container } = render(
      <TaskDetail
        task={agent}
        variant="compact"
        getStepIcon={(item) => {
          if (item.id === 'a') {
            return <span data-testid="custom-a" />;
          }
          return item.id === 'b' ? null : undefined;
        }}
      />
    );
    const items = container.querySelectorAll('li');
    expect(items[0].querySelector('[data-testid="custom-a"]')).not.toBeNull();
    expect(items[0].querySelector('.mantine-ThemeIcon-root')).toBeNull();
    expect(items[1].firstElementChild).toBeEmptyDOMElement();
    const activity = screen.getByText('Drafting the release notes').closest('div');
    expect(activity?.querySelector('.mantine-ThemeIcon-root')).not.toBeNull();
  });

  it('takes translated labels and renders extra actions', () => {
    render(
      <TaskDetail
        task={agent}
        variant="compact"
        extraActions={<button type="button">Pause</button>}
        onOpenLog={jest.fn()}
        labels={{
          openLog: 'Журнал',
          stepPosition: (position, total) => `${position} из ${total}`,
          stepPositionName: (position, total) => `Шаг ${position} из ${total}`,
        }}
      />
    );
    expect(screen.getByRole('button', { name: 'Журнал' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Шаг 3 из 6' })).toHaveTextContent('3 из 6');
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  });
});
