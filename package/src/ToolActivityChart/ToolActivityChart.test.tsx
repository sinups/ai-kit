import React, { useState } from 'react';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import type { ToolActivityChartCell, ToolActivityChartDay } from './tool-activity-chart';
import { ToolActivityChart } from './ToolActivityChart';

const TOOLS = [
  { id: 'search', name: 'Web search' },
  { id: 'code', name: 'Code runner' },
];

const DAYS: ToolActivityChartDay[] = [
  { label: '24', title: 'Nov 24', counts: { search: 4, code: 0 } },
  { label: '25', title: 'Nov 25', counts: { search: 8, code: 2 } },
  { label: '26', title: 'Nov 26', counts: { search: 1, code: 5 } },
];

describe('ToolActivityChart', () => {
  it('reads the total, today and the size of the field as text', () => {
    render(<ToolActivityChart tools={TOOLS} days={DAYS} title="Research agent" />);
    expect(screen.getByRole('region', { name: 'Research agent' })).toBeInTheDocument();
    expect(screen.getByText('Total', { exact: false }).parentElement).toHaveTextContent(
      'Total 20 calls'
    );
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('3 days · 2 tools')).toBeInTheDocument();
    expect(screen.getByRole('grid')).toHaveAccessibleName(
      'Research agent: 20 calls over 3 days; arrow keys show each day and tool'
    );
  });

  it('names every dot with its tool, day and calls', () => {
    render(<ToolActivityChart tools={TOOLS} days={DAYS} />);
    expect(screen.getAllByRole('row')).toHaveLength(2);
    const cells = screen.getAllByRole('gridcell');
    expect(cells).toHaveLength(6);
    expect(cells[0]).toHaveAccessibleName('Web search, Nov 24: 4 calls');
    expect(cells[3]).toHaveAccessibleName('Code runner, Nov 24: 0 calls');
    expect(cells[3]).not.toHaveAttribute('data-used');
    expect(cells[5]).toHaveAccessibleName('Code runner, Nov 26: 5 calls');
  });

  it('measures every dot against its own tool’s busiest day', () => {
    render(<ToolActivityChart tools={TOOLS} days={DAYS} />);
    const cells = screen.getAllByRole('gridcell');
    expect(cells[1].style.getPropertyValue('--tool-activity-strength')).toBe('1');
    expect(cells[5].style.getPropertyValue('--tool-activity-strength')).toBe('1');
    expect(Number(cells[2].style.getPropertyValue('--tool-activity-strength'))).toBeLessThan(0.5);
  });

  it('walks the dots with the arrow keys, Home and End, and lets go on Escape', async () => {
    const onActiveCellChange = jest.fn();
    render(<ToolActivityChart tools={TOOLS} days={DAYS} onActiveCellChange={onActiveCellChange} />);
    const grid = screen.getByRole('grid');
    await userEvent.tab();
    expect(grid).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'search', day: '26' });
    await userEvent.keyboard('{ArrowDown}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'code', day: '26' });
    const id = grid.getAttribute('aria-activedescendant') as string;
    expect(document.getElementById(id)).toHaveAccessibleName('Code runner, Nov 26: 5 calls');
    expect(document.getElementById(id)).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Home}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'code', day: '24' });
    await userEvent.keyboard('{ArrowLeft}');
    expect(onActiveCellChange).toHaveBeenCalledTimes(3);
    await userEvent.keyboard('{End}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'code', day: '26' });
    await userEvent.keyboard('{Escape}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith(null);
    expect(grid).not.toHaveAttribute('aria-activedescendant');
  });

  it('starts Home and End at the first tool when no dot is picked', async () => {
    const onActiveCellChange = jest.fn();
    render(<ToolActivityChart tools={TOOLS} days={DAYS} onActiveCellChange={onActiveCellChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{Home}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'search', day: '24' });
    await userEvent.keyboard('{Escape}{End}');
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'search', day: '26' });
  });

  it('reads the picked dot in the left column instead of a tooltip in a narrow field', async () => {
    const NativeResizeObserver = window.ResizeObserver;
    window.ResizeObserver = class {
      constructor(private callback: ResizeObserverCallback) {}
      observe() {
        this.callback(
          [{ contentRect: { width: 150, height: 82 } } as ResizeObserverEntry],
          this as unknown as ResizeObserver
        );
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const { container } = render(
        <ToolActivityChart
          tools={TOOLS}
          days={DAYS}
          defaultActiveCell={{ toolId: 'code', day: '25' }}
        />
      );
      await waitFor(() => expect(container.querySelector('[data-readout]')).not.toBeNull());
      const readout = container.querySelector('[data-readout]');
      expect(readout).toHaveAttribute('aria-hidden', 'true');
      expect(readout).toHaveTextContent('Code runner2 callsNov 25');
      expect(container.querySelector('.mantine-Popover-dropdown')).toBeNull();
      expect(screen.queryByText('Today')).toBeNull();
    } finally {
      window.ResizeObserver = NativeResizeObserver;
    }
  });

  it('shows the picked dot, fades the others and keeps its day label', () => {
    const { container } = render(
      <ToolActivityChart
        tools={TOOLS}
        days={DAYS}
        defaultActiveCell={{ toolId: 'search', day: '25' }}
      />
    );
    const cells = screen.getAllByRole('gridcell');
    expect(cells[1]).toHaveAttribute('data-on');
    expect(cells[0]).toHaveAttribute('data-lit');
    expect(cells[4]).toHaveAttribute('data-lit');
    expect(cells[3]).not.toHaveAttribute('data-lit');
    expect(screen.getByRole('grid')).toHaveAttribute('data-picking');
    const tip = container.querySelector('[class*="tip"]');
    expect(tip).toHaveTextContent('Web searchNov 258 calls');
    expect(tip).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('[class*="axis"] [data-on]')).toHaveTextContent('25');
  });

  it('follows a controlled picked dot', async () => {
    function Controlled() {
      const [cell, setCell] = useState<ToolActivityChartCell | null>(null);
      return (
        <>
          <ToolActivityChart
            tools={TOOLS}
            days={DAYS}
            activeCell={cell}
            onActiveCellChange={setCell}
          />
          <output>{cell ? `${cell.toolId}@${cell.day}` : 'none'}</output>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}');
    expect(screen.getByRole('status')).toHaveTextContent('search@25');
  });

  it('picks the dot under a click and clears it on a second click', () => {
    const onActiveCellChange = jest.fn();
    const { container } = render(
      <ToolActivityChart tools={TOOLS} days={DAYS} onActiveCellChange={onActiveCellChange} />
    );
    const field = container.querySelector('[class*="field"]') as HTMLElement;
    field.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 300, height: 100, right: 300, bottom: 100 }) as DOMRect;
    const plot = screen.getByRole('grid');
    fireEvent.click(plot, { clientX: 250, clientY: 80 });
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'code', day: '26' });
    fireEvent.click(plot, { clientX: 250, clientY: 80 });
    expect(onActiveCellChange).toHaveBeenLastCalledWith(null);
  });

  it('previews the dot under the mouse without picking it', () => {
    const onActiveCellChange = jest.fn();
    const { container } = render(
      <ToolActivityChart tools={TOOLS} days={DAYS} onActiveCellChange={onActiveCellChange} />
    );
    const field = container.querySelector('[class*="field"]') as HTMLElement;
    field.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 300, height: 100, right: 300, bottom: 100 }) as DOMRect;
    const move = new MouseEvent('pointermove', { bubbles: true, clientX: 10, clientY: 10 });
    Object.defineProperty(move, 'pointerType', { value: 'mouse' });
    fireEvent(screen.getByRole('grid'), move);
    expect(screen.getAllByRole('gridcell')[0]).toHaveAttribute('data-on');
    expect(onActiveCellChange).not.toHaveBeenCalled();
  });

  it('follows a touch drag across the field and keeps the pick on the tap that ends it', () => {
    const onActiveCellChange = jest.fn();
    const { container } = render(
      <ToolActivityChart tools={TOOLS} days={DAYS} onActiveCellChange={onActiveCellChange} />
    );
    const field = container.querySelector('[class*="field"]') as HTMLElement;
    field.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 300, height: 100, right: 300, bottom: 100 }) as DOMRect;
    const grid = screen.getByRole('grid');
    const touch = (type: string, clientX: number, clientY: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX, clientY });
      Object.defineProperty(event, 'pointerType', { value: 'touch' });
      fireEvent(grid, event);
    };
    touch('pointerdown', 10, 10);
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'search', day: '24' });
    touch('pointermove', 150, 10);
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'search', day: '25' });
    touch('pointermove', 400, 90);
    expect(onActiveCellChange).toHaveBeenLastCalledWith({ toolId: 'code', day: '26' });
    touch('pointerup', 400, 90);
    fireEvent.click(grid, { clientX: 290, clientY: 90 });
    expect(onActiveCellChange).toHaveBeenCalledTimes(3);
    touch('pointermove', 10, 10);
    expect(onActiveCellChange).toHaveBeenCalledTimes(3);
  });

  it('shows Open only with onOpen', async () => {
    const onOpen = jest.fn();
    const { rerender } = render(<ToolActivityChart tools={TOOLS} days={DAYS} />);
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument();
    rerender(<ToolActivityChart tools={TOOLS} days={DAYS} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('has loading, empty and error states', async () => {
    const onRetry = jest.fn();
    const { rerender, container } = render(<ToolActivityChart tools={[]} days={[]} loading />);
    expect(container.querySelector('[aria-busy="true"]')).toHaveTextContent(
      'Loading tool activity'
    );
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    rerender(<ToolActivityChart tools={TOOLS} days={[]} />);
    expect(screen.getByText('No tool calls yet')).toBeInTheDocument();
    rerender(<ToolActivityChart tools={[]} days={[]} error="Could not load." onRetry={onRetry} />);
    expect(screen.getByText('Could not load.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('translates every text through labels', () => {
    render(
      <ToolActivityChart
        tools={TOOLS}
        days={DAYS}
        labels={{
          title: 'Werkzeuge',
          today: 'Heute',
          unit: (count) => (count === 1 ? 'Aufruf' : 'Aufrufe'),
          summary: (days, tools) => `${days} Tage · ${tools} Werkzeuge`,
        }}
      />
    );
    expect(screen.getByRole('region', { name: 'Werkzeuge' })).toBeInTheDocument();
    expect(screen.getByText('Heute')).toBeInTheDocument();
    expect(screen.getByText('3 Tage · 2 Werkzeuge')).toBeInTheDocument();
    expect(screen.getAllByRole('gridcell')[0]).toHaveAccessibleName(
      'Web search, Nov 24: 4 Aufrufe'
    );
  });

  it('keeps a tool’s own color', () => {
    render(
      <ToolActivityChart
        tools={[{ ...TOOLS[0], color: 'var(--mantine-color-red-6)' }]}
        days={DAYS}
      />
    );
    expect(screen.getAllByRole('gridcell')[0].style.getPropertyValue('--tool-activity-color')).toBe(
      'var(--mantine-color-red-6)'
    );
  });
});
