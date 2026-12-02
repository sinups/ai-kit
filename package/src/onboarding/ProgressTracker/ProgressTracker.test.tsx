import React, { useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import { ProgressTracker, type ProgressTrackerStep } from './ProgressTracker';

const STEPS: ProgressTrackerStep[] = [
  { id: 'connect', label: 'Connect a tool', done: true },
  { id: 'key', label: 'Add an API key' },
  { id: 'agent', label: 'Create your first agent', icon: <span data-testid="agent-icon" /> },
];

describe('onboarding/ProgressTracker', () => {
  it('starts from the steps marked done and reports the progress', () => {
    render(<ProgressTracker steps={STEPS} />);

    expect(screen.getByRole('group', { name: 'Getting started' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Connect a tool' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Add an API key' })).not.toBeChecked();
    const bar = screen.getByRole('progressbar', { name: 'Getting started' });
    expect(bar).toHaveAttribute('aria-valuenow', '33');
    expect(bar).toHaveAttribute('aria-valuetext', '1 of 3 done');
    expect(screen.getByTestId('agent-icon')).toBeInTheDocument();
  });

  it('ticks and unticks a step and reports every finished id', async () => {
    const onChange = jest.fn();
    render(<ProgressTracker steps={STEPS} onChange={onChange} />);

    await userEvent.click(screen.getByRole('checkbox', { name: 'Create your first agent' }));
    expect(screen.getByRole('checkbox', { name: 'Create your first agent' })).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith(
      ['connect', 'agent'],
      expect.arrayContaining([expect.objectContaining({ id: 'agent', done: true })])
    );

    await userEvent.click(screen.getByRole('checkbox', { name: 'Connect a tool' }));
    expect(onChange).toHaveBeenLastCalledWith(['agent'], expect.any(Array));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 3 done');
  });

  it('takes Space and Enter on a focused step', async () => {
    render(<ProgressTracker steps={STEPS} />);

    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('checkbox', { name: 'Add an API key' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('checkbox', { name: 'Add an API key' })).toBeChecked();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('checkbox', { name: 'Add an API key' })).not.toBeChecked();
  });

  it('follows the done ids of the host', async () => {
    function Host() {
      const [done, setDone] = useState<string[]>([]);
      return <ProgressTracker steps={STEPS} done={done} onChange={setDone} />;
    }
    render(<Host />);

    expect(screen.getByRole('checkbox', { name: 'Connect a tool' })).not.toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Add an API key' }));
    expect(screen.getByRole('checkbox', { name: 'Add an API key' })).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33');
  });

  it('plays through the open steps and stops at the first key press', () => {
    jest.useFakeTimers();
    try {
      render(<ProgressTracker steps={STEPS} autoPlay interval={1000} />);

      act(() => {
        jest.advanceTimersByTime(1000);
      });
      expect(screen.getByRole('checkbox', { name: 'Add an API key' })).toBeChecked();

      fireEvent.keyDown(screen.getByRole('group'), { key: 'Tab' });
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      expect(screen.getByRole('checkbox', { name: 'Create your first agent' })).not.toBeChecked();
    } finally {
      jest.useRealTimers();
    }
  });

  it('counts steps that appear later with their own done flag', () => {
    const { rerender } = render(<ProgressTracker steps={STEPS.slice(0, 2)} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 2 done');

    rerender(<ProgressTracker steps={[...STEPS, { id: 'invite', label: 'Invite', done: true }]} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 of 4 done');
  });

  it('speaks the labels of the host', () => {
    render(
      <ProgressTracker
        steps={STEPS}
        labels={{ title: 'Первые шаги', progress: 'Готово {done} из {total}' }}
      />
    );

    expect(screen.getByRole('progressbar', { name: 'Первые шаги' })).toHaveAttribute(
      'aria-valuetext',
      'Готово 1 из 3'
    );
  });
});
