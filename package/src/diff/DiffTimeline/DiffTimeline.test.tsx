import React from 'react';
import { fireEvent, within } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { DIFF_TIMELINE_EDITS } from '../diff-timeline-fixture';
import {
  cumulative,
  DiffTimeline,
  formatRunTime as clockText,
  type DiffEdit,
} from './DiffTimeline';

const AGENT = { id: 'billing-agent', name: 'Billing agent' };

const EDITS: DiffEdit[] = [
  { at: 10, file: 'src/a.ts', added: 20, removed: 0, diff: ['+const a = 1;'] },
  { at: 40, file: 'src/b.ts', added: 5, removed: 10 },
  { at: 70, file: 'src/a.ts', added: 10, removed: 5 },
  { at: 90, file: 'public/logo.png', added: 0, removed: 0, binary: true },
];

describe('diff/DiffTimeline', () => {
  it('sums the visible edits and lists the files in the order they were first touched', () => {
    render(<DiffTimeline agent={AGENT} context="PR #1" edits={EDITS} />);

    expect(screen.getByText('Billing agent')).toBeInTheDocument();
    expect(screen.getByText('+35')).toBeInTheDocument();
    expect(screen.getByText('−15')).toBeInTheDocument();
    expect(screen.getByText('across 3 files')).toBeInTheDocument();
    expect(screen.getByText('Done · 4 edits in 1:30')).toBeInTheDocument();

    const rows = within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining('a.ts'),
      expect.stringContaining('b.ts'),
      expect.stringContaining('binary'),
    ]);
  });

  it('hides the edits after elapsed and names the file while live', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={45} live />);

    expect(screen.getByText('across 2 files')).toBeInTheDocument();
    expect(screen.getByText('Editing', { exact: false })).toHaveTextContent('Editing src/b.ts');
    expect(screen.queryByText('binary')).not.toBeInTheDocument();
  });

  it('waits for the first edit while live with nothing visible', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={2} live />);
    expect(screen.getByText('Waiting for the first edit')).toBeInTheDocument();
  });

  it('steps through the edits with the arrow keys and closes with Escape', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const chart = screen.getByRole('group', {
      name: /lines added and removed over time/,
    });
    const tip = screen.getByRole('status');

    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(tip).toHaveTextContent('src/a.ts');
    expect(tip).toHaveTextContent('0:10');
    expect(tip).toHaveTextContent('+const a = 1;');

    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(tip).toHaveTextContent('src/b.ts');
    expect(tip).toHaveTextContent('−10');

    fireEvent.keyDown(chart, { key: 'End' });
    expect(tip).toHaveTextContent('public/logo.png');

    fireEvent.keyDown(chart, { key: 'Home' });
    expect(tip).toHaveTextContent('0:10');

    fireEvent.keyDown(chart, { key: 'Escape' });
    expect(tip).toBeEmptyDOMElement();
  });

  it('sizes each file bar against the largest file of the whole run', () => {
    const { container } = render(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={45} />);
    const bars = [...container.querySelectorAll<HTMLElement>('[aria-hidden="true"] > span[style]')]
      .map((bar) => parseFloat(bar.style.width))
      .filter(Boolean);
    expect(bars[0]).toBeCloseTo((20 / 35) * 100);
    expect(bars[1]).toBeCloseTo((15 / 35) * 100);
  });

  it('reaches the full count of an edit at its own time', () => {
    const edit = { at: 30, file: 'a.ts', added: 40, removed: 0 };
    expect(cumulative([edit], 30, 'added', 6)).toBe(40);
    expect(cumulative([edit], 24, 'added', 6)).toBe(0);
  });

  it('extends the scale below zero when removals outweigh additions', () => {
    render(
      <DiffTimeline agent={AGENT} edits={[{ at: 10, file: 'old.ts', added: 0, removed: 30 }]} />
    );
    expect(screen.getByText('-30')).toBeInTheDocument();
  });

  it('pins a file row on tap and unpins it on a second tap', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const row = within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem')[1];
    const button = within(row).getByRole('button');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(row).toHaveAttribute('data-active');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('drops the focus of a pinned file while replay hides it', () => {
    const { container, rerender } = render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const row = within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem')[1];
    fireEvent.click(within(row).getByRole('button'));
    expect(container.querySelector('section')).toHaveAttribute('data-focus');

    rerender(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={20} />);
    expect(container.querySelector('section')).not.toHaveAttribute('data-focus');
  });

  it('takes the shared fixture without errors', () => {
    render(<DiffTimeline agent={AGENT} edits={DIFF_TIMELINE_EDITS} live elapsed={120} />);
    expect(screen.getByRole('list', { name: 'Files' })).toBeInTheDocument();
  });

  it.each([0, -30, Infinity, Number.NaN])(
    'falls back to the derived length when duration is %p',
    (duration) => {
      const { container } = render(
        <DiffTimeline agent={AGENT} edits={EDITS} duration={duration} />
      );
      expect(container.innerHTML).not.toContain('NaN');
      const ticks = [...container.querySelectorAll('[data-edge]')].map((tick) => [
        tick.textContent,
        (tick as HTMLElement).style.left,
      ]);
      expect(ticks).toEqual([
        ['0:00', '0%'],
        ['2:00', '100%'],
      ]);
    }
  );

  it('reads the net total with the header totals', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    expect(screen.getByText('Net +20')).toBeInTheDocument();
  });

  it('shows a binary file with its label and without a bar', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const row = within(screen.getByRole('list', { name: 'Files' }))
      .getAllByRole('listitem')
      .find((item) => item.textContent?.includes('logo.png'));
    expect(row).toHaveTextContent('binary');
    expect(row?.querySelector('[data-binary]')).not.toBeNull();
    expect(row?.querySelector('[data-binary] [style]')).toBeNull();
  });

  it('marks zero counts so they can be quieter than the real ones', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const first = within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem')[0];
    expect(first.querySelector('[data-kind="add"]')).not.toHaveAttribute('data-zero');
    const removedOnly = render(
      <DiffTimeline agent={AGENT} edits={[{ at: 5, file: 'old.ts', added: 0, removed: 4 }]} />
    );
    expect(removedOnly.container.querySelector('.count [data-kind="add"]')).toHaveAttribute(
      'data-zero'
    );
  });

  it('says that a finished run changed nothing', () => {
    render(<DiffTimeline agent={AGENT} edits={[]} />);
    expect(screen.getByText('Done · 0 edits in 0:00')).toBeInTheDocument();
    expect(screen.getByText('No files changed')).toBeInTheDocument();
  });

  it('waits without an empty row while live with no edits', () => {
    render(<DiffTimeline agent={AGENT} edits={[]} live />);
    expect(screen.getByText('Waiting for the first edit')).toBeInTheDocument();
    expect(screen.queryByText('No files changed')).not.toBeInTheDocument();
  });

  it('takes label overrides and the locale of the numbers', () => {
    render(
      <DiffTimeline
        agent={AGENT}
        edits={[{ at: 5, file: 'big.ts', added: 1234, removed: 0 }]}
        locale="de-DE"
        labels={{ files: 'Dateien', across: (files) => `in ${files} Datei` }}
      />
    );
    expect(screen.getByRole('list', { name: 'Dateien' })).toBeInTheDocument();
    expect(screen.getByText('in 1 Datei')).toBeInTheDocument();
    expect(screen.getAllByText('+1.234').length).toBeGreaterThan(0);
  });

  it('keeps the edit card in one live region while stepping', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const chart = screen.getByRole('group', {
      name: /lines added and removed over time/,
    });
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    const card = screen.getByRole('status').firstElementChild;
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(screen.getByRole('status').firstElementChild).toBe(card);
    expect(screen.getByRole('status')).toHaveTextContent('src/b.ts');
  });

  it('closes an edit opened from the keyboard when the chart loses focus', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    const chart = screen.getByRole('group', {
      name: /lines added and removed over time/,
    });
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
    fireEvent.blur(chart);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('splits the sign of a changed line into its own column', () => {
    render(<DiffTimeline agent={AGENT} edits={EDITS} />);
    fireEvent.keyDown(screen.getByRole('group', { name: /lines added and removed over time/ }), {
      key: 'Home',
    });
    const line = screen.getByText('const a = 1;').parentElement;
    expect(line).toHaveAttribute('data-kind', 'add');
    expect(line?.firstElementChild).toHaveTextContent('+');
    expect(line).toHaveTextContent('+const a = 1;');
  });

  describe('with a measured chart', () => {
    const Observer = window.ResizeObserver;
    beforeEach(() => {
      window.ResizeObserver = class {
        constructor(private callback: ResizeObserverCallback) {}
        observe() {
          this.callback(
            [
              {
                contentRect: {
                  width: 400,
                  height: 156,
                  x: 0,
                  y: 0,
                  top: 0,
                  left: 0,
                  bottom: 156,
                  right: 400,
                },
              } as unknown as ResizeObserverEntry,
            ],
            this as unknown as ResizeObserver
          );
        }
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
      jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
        callback(0);
        return 0;
      });
    });
    afterEach(() => {
      window.ResizeObserver = Observer;
      jest.restoreAllMocks();
    });

    const mouse = (type: string, target: Element, clientX = 0) => {
      const event = new MouseEvent(type, { bubbles: true, clientX });
      Object.defineProperty(event, 'pointerType', { value: 'mouse' });
      fireEvent(target, event);
    };

    const chartOf = () => screen.getByRole('group', { name: /lines added and removed over time/ });

    it('opens the nearest edit under the mouse and closes it on leave', () => {
      render(<DiffTimeline agent={AGENT} edits={EDITS} duration={120} />);
      mouse('pointermove', chartOf(), 130);
      expect(screen.getByRole('status')).toHaveTextContent('src/b.ts');
      fireEvent.pointerLeave(chartOf());
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('opens the nearest edit on a tap and closes it on a second tap', () => {
      render(<DiffTimeline agent={AGENT} edits={EDITS} duration={120} />);
      fireEvent.pointerUp(chartOf(), { pointerType: 'touch', clientX: 30 });
      expect(screen.getByRole('status')).toHaveTextContent('src/a.ts');
      fireEvent.pointerUp(chartOf(), { pointerType: 'touch', clientX: 30 });
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });

    it('marks the edits of a hovered row on the baseline by kind', () => {
      const { container } = render(
        <DiffTimeline
          agent={AGENT}
          edits={[
            ...EDITS,
            { at: 100, file: 'src/b.ts', added: 0, removed: 3 },
            { at: 100, file: 'src/b.ts', added: 0, removed: 2 },
          ]}
          duration={120}
        />
      );
      const row = within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem')[1];
      const button = within(row).getByRole('button');
      mouse('pointerover', button);
      const pins = container.querySelectorAll('.pin');
      expect(pins).toHaveLength(3);
      expect([...pins].map((pin) => pin.getAttribute('data-kind'))).toEqual(['add', 'del', 'del']);
      fireEvent.pointerLeave(button);
      expect(container.querySelectorAll('.pin')).toHaveLength(0);
    });

    it('shows one quiet marker while live before the first edit', () => {
      const { container } = render(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={2} live />);
      const dots = container.querySelectorAll('.dot');
      expect(dots).toHaveLength(1);
      expect(dots[0]).toHaveAttribute('data-kind', 'wait');
    });

    it('shows the three line ends once edits are visible', () => {
      const { container } = render(<DiffTimeline agent={AGENT} edits={EDITS} elapsed={45} live />);
      expect(
        [...container.querySelectorAll('.dot')].map((dot) => dot.getAttribute('data-kind'))
      ).toEqual(['net', 'del', 'add']);
    });

    it('fades the file list while more rows than maxRows wait below', () => {
      const { container } = render(<DiffTimeline agent={AGENT} edits={EDITS} maxRows={2} />);
      expect(container.querySelector('[data-fade]')).not.toBeNull();
    });
  });

  it('formats clock times', () => {
    expect(clockText(0)).toBe('0:00');
    expect(clockText(226)).toBe('3:46');
    expect(clockText(3725)).toBe('1:02:05');
  });
});
