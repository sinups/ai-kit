import React from 'react';
import { render } from '@mantine-tests/core';
import { act } from '@testing-library/react';
import { TaskElapsed, TaskKindIcon } from './TaskMeta';

describe('tasks/TaskMeta', () => {
  it.each([undefined, null, false, ''])('keeps the kind icon when icon is %p', (icon) => {
    const { container } = render(<TaskKindIcon kind="shell" icon={icon as React.ReactNode} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('draws the given icon instead of the kind icon', () => {
    const { container } = render(<TaskKindIcon kind="shell" icon={<span data-testid="own" />} />);
    expect(container.querySelector('[data-testid="own"]')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows nothing for a finished task that has no end time', () => {
    const { container } = render(
      <TaskElapsed task={{ status: 'completed', startedAt: Date.now() - 5_000 }} />
    );
    expect(container.querySelector('span')).toBeNull();
  });

  it('keeps the time of a finished task still between renders', () => {
    jest.useFakeTimers();
    const startedAt = Date.now() - 5_000;
    const task = { status: 'completed' as const, startedAt, endedAt: startedAt + 3_000 };
    const { container, rerender } = render(<TaskElapsed task={task} />);
    expect(container).toHaveTextContent('3s');
    act(() => {
      jest.advanceTimersByTime(4_000);
    });
    rerender(<TaskElapsed task={{ ...task }} />);
    expect(container).toHaveTextContent('3s');
  });

  it('ticks while the task runs', () => {
    jest.useFakeTimers();
    const { container } = render(
      <TaskElapsed task={{ status: 'running', startedAt: Date.now() - 2_000 }} />
    );
    expect(container).toHaveTextContent('2s');
    act(() => {
      jest.advanceTimersByTime(3_000);
    });
    expect(container).toHaveTextContent('5s');
  });
});
