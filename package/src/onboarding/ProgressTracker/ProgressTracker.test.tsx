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

  it('starts from defaultDone over the flags of the steps', () => {
    render(<ProgressTracker steps={STEPS} defaultDone={['key']} />);

    expect(screen.getByRole('checkbox', { name: 'Connect a tool' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Add an API key' })).toBeChecked();
  });

  it('marks the card complete and formats the numbers with the locale', () => {
    const steps = Array.from({ length: 12 }, (_, index) => ({
      id: `s${index}`,
      label: `Step ${index}`,
      done: true,
    }));
    const { container } = render(
      <ProgressTracker steps={steps} locale="ar-EG" labels={{ progress: '{done}/{total}' }} />
    );

    expect(container.querySelector('[data-complete]')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '١٢/١٢');
  });

  it('keeps the full text of a long label as a title and names a step without a label', () => {
    const long = 'Connect the repository of the billing service and grant read access';
    render(
      <ProgressTracker
        steps={[
          { id: 'long', label: long },
          { id: 'blank', label: '' },
        ]}
      />
    );

    expect(screen.getByRole('checkbox', { name: long }).querySelector('[title]')).toHaveAttribute(
      'title',
      long
    );
    expect(screen.getByRole('checkbox', { name: 'Step 2' })).toBeInTheDocument();
  });

  it('shows the empty line instead of the bar and the list when there are no steps', () => {
    render(<ProgressTracker steps={[]} labels={{ empty: 'Nothing to set up' }} />);

    expect(screen.getByText('Nothing to set up')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('sweeps the bar once per change and not at mount', async () => {
    const { container } = render(<ProgressTracker steps={STEPS} />);
    const sweeps = () => container.querySelectorAll('[role="progressbar"] span[aria-hidden]');

    expect(sweeps()).toHaveLength(0);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Add an API key' }));
    expect(sweeps()).toHaveLength(1);
    const first = sweeps()[0];
    await userEvent.click(screen.getByRole('checkbox', { name: 'Create your first agent' }));
    expect(sweeps()).toHaveLength(1);
    expect(sweeps()[0]).not.toBe(first);
  });

  describe('auto play', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
      (window.matchMedia as jest.Mock).mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      }));
    });

    const tick = (ms: number) =>
      act(() => {
        jest.advanceTimersByTime(ms);
      });

    it('starts over from the steps marked done after the last step', () => {
      render(<ProgressTracker steps={STEPS} autoPlay interval={1000} />);

      tick(1000);
      tick(1000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3 of 3 done');
      tick(2000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 3 done');
    });

    it('stops at the first pointer down and when focus comes in', () => {
      const { unmount } = render(<ProgressTracker steps={STEPS} autoPlay interval={1000} />);
      fireEvent.pointerDown(screen.getByRole('checkbox', { name: 'Add an API key' }));
      tick(5000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 3 done');
      unmount();

      render(<ProgressTracker steps={STEPS} autoPlay interval={1000} />);
      fireEvent.focus(screen.getByRole('checkbox', { name: 'Connect a tool' }));
      tick(5000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 3 done');
    });

    it('follows autoPlay after mount', () => {
      const { rerender } = render(<ProgressTracker steps={STEPS} interval={1000} />);
      tick(3000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 3 done');

      rerender(<ProgressTracker steps={STEPS} interval={1000} autoPlay />);
      tick(1000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 of 3 done');

      rerender(<ProgressTracker steps={STEPS} interval={1000} autoPlay={false} />);
      tick(5000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2 of 3 done');
    });

    it('does not play under reduced motion', () => {
      (window.matchMedia as jest.Mock).mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      }));
      render(<ProgressTracker steps={STEPS} autoPlay interval={1000} />);

      tick(5000);
      expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '1 of 3 done');
    });

    it('reports automatic ticks to a host that re-renders with a fresh array', () => {
      const onChange = jest.fn();
      let bump = () => {};
      function Host() {
        const [renders, setRenders] = useState(0);
        bump = () => setRenders(renders + 1);
        return (
          <div data-renders={renders}>
            <ProgressTracker
              steps={STEPS}
              done={['connect']}
              onChange={onChange}
              autoPlay
              interval={1000}
            />
          </div>
        );
      }
      render(<Host />);

      tick(600);
      act(() => bump());
      tick(400);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith(['connect', 'key'], expect.any(Array));
    });
  });
});
