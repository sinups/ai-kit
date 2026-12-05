import React, { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { TimeSplitPart } from './time-split';
import { TimeSplit } from './TimeSplit';

const HOUR = 3_600_000;
const MINUTE = 60_000;

const PARTS: TimeSplitPart[] = [
  { id: 'working', kind: 'working', ms: 24 * HOUR + 35 * MINUTE },
  { id: 'tools', kind: 'tools', ms: 6 * HOUR + 15 * MINUTE },
  { id: 'waiting', kind: 'waiting', ms: 10 * HOUR + 41 * MINUTE },
  { id: 'idle', kind: 'idle', ms: 3 * HOUR + 39 * MINUTE },
];

describe('TimeSplit', () => {
  it('reads the total and every part with its time and share', () => {
    render(<TimeSplit parts={PARTS} title="Support agent this week" />);
    expect(screen.getByRole('region', { name: 'Support agent this week' })).toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveAccessibleName(
      'Support agent this week Total time 45h 10m'
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    const parts = screen.getAllByRole('button');
    expect(parts).toHaveLength(4);
    expect(parts[0]).toHaveAccessibleName('Working: 24h 35m, 54%');
    expect(parts[2]).toHaveAccessibleName('Waiting on you: 10h 41m, 24%');
    expect(parts[3]).toHaveAttribute('aria-pressed', 'false');
  });

  it('hides the strip and the legend from screen readers', () => {
    const { container } = render(<TimeSplit parts={PARTS} />);
    const strip = container.querySelector('[class*="strip"]');
    expect(strip).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('[class*="section"]')).toHaveLength(4);
    expect(container.querySelector('[class*="legend"]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('previews the focused part without selecting it', async () => {
    const onActivePartChange = jest.fn();
    render(<TimeSplit parts={PARTS} onActivePartChange={onActivePartChange} />);
    await userEvent.tab();
    await userEvent.tab();
    const parts = screen.getAllByRole('button');
    expect(parts[1]).toHaveFocus();
    expect(parts[1]).toHaveAttribute('data-active');
    expect(parts[0]).toHaveAttribute('data-dimmed');
    expect(parts[1]).not.toHaveAttribute('data-dimmed');
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(parts[0]).not.toHaveAttribute('data-dimmed');
    expect(onActivePartChange).not.toHaveBeenCalled();
  });

  it('keeps the keyboard focus highlighted while the mouse passes over another part', async () => {
    render(<TimeSplit parts={PARTS} />);
    await userEvent.tab();
    const parts = screen.getAllByRole('button');
    fireEvent.pointerEnter(parts[2], { pointerType: 'mouse' });
    expect(parts[0]).toHaveAttribute('data-active');
    expect(parts[2]).toHaveAttribute('data-dimmed');
  });

  it('selects a part with Enter, keeps it after the focus leaves and clears it with Escape', async () => {
    const onActivePartChange = jest.fn();
    render(<TimeSplit parts={PARTS} onActivePartChange={onActivePartChange} />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const parts = screen.getAllByRole('button');
    expect(onActivePartChange).toHaveBeenLastCalledWith('tools');
    expect(parts[1]).toHaveAttribute('aria-pressed', 'true');
    await userEvent.tab();
    expect(parts[2]).toHaveAttribute('data-active');
    await userEvent.tab();
    await userEvent.tab();
    expect(parts[1]).toHaveAttribute('data-active');
    expect(parts[0]).toHaveAttribute('data-dimmed');
    act(() => parts[1].focus());
    await userEvent.keyboard('{Escape}');
    expect(onActivePartChange).toHaveBeenLastCalledWith(null);
    expect(parts[1]).toHaveAttribute('aria-pressed', 'false');
  });

  it('previews under the mouse and returns to the selected part', async () => {
    render(<TimeSplit parts={PARTS} defaultActivePart="waiting" />);
    const parts = screen.getAllByRole('button');
    expect(parts[2]).toHaveAttribute('data-active');
    await userEvent.hover(parts[0]);
    expect(parts[0]).toHaveAttribute('data-active');
    expect(parts[2]).toHaveAttribute('data-dimmed');
    await userEvent.unhover(parts[0]);
    expect(parts[2]).toHaveAttribute('data-active');
    await userEvent.click(parts[2]);
    expect(parts[2]).toHaveAttribute('aria-pressed', 'false');
    await userEvent.unhover(parts[2]);
    expect(parts[0]).not.toHaveAttribute('data-dimmed');
  });

  it('selects with a tap and ignores a touch passing over a part', () => {
    render(<TimeSplit parts={PARTS} />);
    const parts = screen.getAllByRole('button');
    fireEvent.pointerEnter(parts[2], { pointerType: 'touch' });
    expect(parts[0]).not.toHaveAttribute('data-dimmed');
    fireEvent.pointerDown(parts[2], { pointerType: 'touch' });
    fireEvent.focus(parts[2]);
    expect(parts[0]).not.toHaveAttribute('data-dimmed');
    fireEvent.click(parts[2]);
    expect(parts[2]).toHaveAttribute('aria-pressed', 'true');
    expect(parts[0]).toHaveAttribute('data-dimmed');
  });

  it('is controlled through activePart', () => {
    function Controlled() {
      const [active, setActive] = useState<string | null>('idle');
      return (
        <>
          <TimeSplit parts={PARTS} activePart={active} onActivePartChange={setActive} />
          <button type="button" onClick={() => setActive(null)}>
            Clear
          </button>
        </>
      );
    }
    render(<Controlled />);
    const idle = screen.getByRole('button', { pressed: true });
    expect(idle).toHaveAccessibleName(/^Idle/);
    expect(idle).toHaveAttribute('data-active');
    const working = screen.getByRole('button', { name: /^Working/ });
    expect(working).toHaveAttribute('data-dimmed');
    fireEvent.pointerEnter(working, { pointerType: 'mouse' });
    fireEvent.pointerLeave(working, { pointerType: 'mouse' });
    expect(idle).toHaveAttribute('data-active');
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(working).not.toHaveAttribute('data-dimmed');
  });

  it('marks the part the agent is in when live', () => {
    const { container, rerender } = render(<TimeSplit parts={PARTS} live />);
    expect(screen.getAllByRole('button')[0]).toHaveAccessibleName(
      'Working: 24h 35m, 54%, at work now'
    );
    const sections = () => container.querySelectorAll('[class*="section"]');
    expect(sections()[0]).toHaveAttribute('data-live', 'true');
    expect(sections()[0]).toHaveStyle({ '--time-split-slice-ticks': '31' });
    rerender(<TimeSplit parts={PARTS} live livePart="waiting" />);
    expect(screen.getAllByRole('button')[2]).toHaveAccessibleName(/at work now$/);
    expect(sections()[2]).toHaveAttribute('data-live', 'true');
    rerender(<TimeSplit parts={PARTS} />);
    expect(container.querySelector('[data-live]')).not.toBeInTheDocument();
  });

  it('merges the parts past the three largest and selects Other for a merged id', () => {
    render(
      <TimeSplit
        parts={[...PARTS, { id: 'compaction', label: 'Compaction', ms: 20 * MINUTE }]}
        defaultActivePart="compaction"
      />
    );
    const parts = screen.getAllByRole('button');
    expect(parts).toHaveLength(4);
    expect(parts[3]).toHaveAccessibleName(/^Other \(2\): 3h 59m, 9%$/);
    expect(parts[3]).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows Open only with onOpen', async () => {
    const onOpen = jest.fn();
    const { rerender } = render(<TimeSplit parts={PARTS} />);
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument();
    rerender(<TimeSplit parts={PARTS} onOpen={onOpen} labels={{ open: 'Details' }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('formats the time with formatDuration', () => {
    render(<TimeSplit parts={PARTS} formatDuration={(ms) => `${Math.round(ms / HOUR)} h`} />);
    expect(screen.getByRole('list')).toHaveAccessibleName('Time split Total time 45 h');
  });

  it('has loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<TimeSplit parts={[]} loading />);
    expect(screen.getByLabelText('Loading the time split')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    rerender(<TimeSplit parts={[{ id: 'working', kind: 'working', ms: 0 }]} />);
    expect(screen.getByText('No time recorded yet')).toBeInTheDocument();
    rerender(<TimeSplit parts={PARTS} error="Could not load the time." onRetry={onRetry} />);
    expect(screen.getByText('Could not load the time.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('names Retry through labels', () => {
    render(
      <TimeSplit parts={PARTS} error="Nope." onRetry={() => {}} labels={{ retry: 'Повторить' }} />
    );
    expect(screen.getByRole('button', { name: 'Повторить' })).toBeInTheDocument();
  });

  it('fades the text of other parts only during a preview, not for a kept selection', () => {
    const { container } = render(<TimeSplit parts={PARTS} defaultActivePart="waiting" />);
    const panel = container.querySelector('[data-state="ready"]');
    const parts = screen.getAllByRole('button');
    expect(parts[0]).toHaveAttribute('data-dimmed');
    expect(panel).not.toHaveAttribute('data-preview');
    act(() => parts[1].focus());
    expect(panel).toHaveAttribute('data-preview');
    act(() => parts[1].blur());
    expect(panel).not.toHaveAttribute('data-preview');
    expect(parts[0]).toHaveAttribute('data-dimmed');
  });
});
