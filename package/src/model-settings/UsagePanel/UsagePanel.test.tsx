import React from 'react';
import { fireEvent, within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { UsagePanel } from './UsagePanel';

const NOW = new Date('2026-09-17T10:00:00Z');

function view(container: HTMLElement, name: string) {
  return within(container.querySelector(`[data-view="${name}"]`) as HTMLElement);
}

describe('model-settings/UsagePanel', () => {
  it('renders totals, limit levels with reset time, models and days', async () => {
    const onPeriodChange = jest.fn();
    const { container } = render(
      <UsagePanel
        period="week"
        onPeriodChange={onPeriodChange}
        now={NOW}
        summary={{ tokens: 1_250_000, cost: 12.5, requests: 320 }}
        limits={[
          {
            id: 'session',
            label: '5-hour limit',
            used: 92,
            limit: 100,
            unit: 'requests',
            resetsAt: '2026-09-17T12:00:00Z',
          },
          { id: 'weekly', label: 'Weekly', used: 10, limit: 100, unit: 'requests' },
        ]}
        models={[{ model: 'Qwen 2.5 Coder 32B', tokens: 900_000, cost: 10 }]}
        daily={[
          { date: '2026-09-16', tokens: 500_000 },
          { date: '2026-09-15', tokens: 250_000 },
        ]}
      />
    );

    expect(screen.getByText('1.3M')).toBeInTheDocument();
    expect(screen.getByText('$12.50')).toBeInTheDocument();
    expect(screen.getByText('320')).toBeInTheDocument();
    expect(screen.getByText('Resets in 2h')).toBeInTheDocument();
    expect(container.querySelector('[data-level="danger"]')).toHaveTextContent('5-hour limit');
    expect(container.querySelector('[data-level="normal"]')).toHaveTextContent('Weekly');
    expect(view(container, 'table').getByText('Qwen 2.5 Coder 32B')).toBeInTheDocument();
    const days = view(container, 'days')
      .getAllByText(/^Sep 1[56]$/)
      .map((node) => node.textContent);
    expect(days).toEqual(['Sep 15', 'Sep 16']);

    await userEvent.click(screen.getByRole('radio', { name: 'Month' }));
    expect(onPeriodChange).toHaveBeenCalledWith('month');
  });

  it('renders loading, error and empty states', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<UsagePanel period="day" loading />);
    expect(screen.getByRole('status', { name: 'Loading usage' })).toHaveAttribute(
      'aria-busy',
      'true'
    );

    rerender(<UsagePanel period="day" error="Usage unavailable" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<UsagePanel period="day" error="Usage unavailable" />);
    expect(screen.getByText('Usage unavailable')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();

    rerender(<UsagePanel period="day" summary={{ tokens: 0 }} />);
    expect(screen.getByText('No usage yet')).toBeInTheDocument();
  });

  it('names the level of a limit in words and reads its numbers to a screen reader', () => {
    render(
      <UsagePanel
        period="week"
        warnAt={0.5}
        dangerAt={0.8}
        limits={[
          { id: 'a', label: 'Calm', used: 10, limit: 100, unit: 'requests' },
          { id: 'b', label: 'Warm', used: 60, limit: 100, unit: 'requests' },
          { id: 'c', label: 'Hot', used: 85, limit: 100, unit: 'requests' },
          { id: 'd', label: 'Full', used: 120, limit: 100, unit: 'requests' },
        ]}
      />
    );

    expect(screen.getAllByRole('img').map((mark) => mark.getAttribute('aria-label'))).toEqual([
      'Approaching the limit',
      'Close to the limit',
      'Limit reached',
    ]);
    const bar = screen.getByRole('progressbar', { name: 'Hot' });
    expect(bar).toHaveAttribute('aria-valuenow', '85');
    expect(bar).toHaveAttribute('aria-valuetext', '85 / 100 · 85%');
    expect(screen.getByRole('progressbar', { name: 'Full' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    );
  });

  it('never rounds a limit to 100% before its end or to 0% after its start', () => {
    const { container } = render(
      <UsagePanel
        period="week"
        limits={[
          { id: 'a', label: 'Almost', used: 996, limit: 1000, unit: 'requests' },
          { id: 'b', label: 'Barely', used: 4, limit: 1000, unit: 'requests' },
        ]}
      />
    );
    expect(container).toHaveTextContent('996 / 1,000 · 99%');
    expect(container).toHaveTextContent('4 / 1,000 · 1%');
  });

  it('shows a limit without an end as unlimited', () => {
    const { container } = render(
      <UsagePanel
        period="week"
        limits={[{ id: 'a', label: 'Projects', used: 12, limit: Infinity, unit: 'requests' }]}
      />
    );
    expect(container.querySelector('[data-unlimited]')).toHaveTextContent('12 / ∞');
    expect(container).not.toHaveTextContent('%');
    expect(screen.getByRole('progressbar', { name: 'Projects' })).toHaveAttribute(
      'aria-valuetext',
      '12, No limit'
    );
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('hides the period switch without onPeriodChange and the heading with withTitle={false}', () => {
    const { rerender } = render(<UsagePanel period="week" summary={{ tokens: 10 }} />);
    expect(screen.getByRole('heading', { name: 'Usage' })).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).toBeNull();

    rerender(
      <UsagePanel
        period="week"
        withTitle={false}
        onPeriodChange={() => {}}
        periods={['day', 'week']}
        summary={{ tokens: 10 }}
        labels={{ periods: { day: 'Сутки' } as never, periodLabel: 'Период' }}
      />
    );
    expect(screen.queryByRole('heading', { name: 'Usage' })).toBeNull();
    expect(screen.getByRole('radiogroup', { name: 'Период' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual([
      'day',
      'week',
    ]);
    expect(screen.getByRole('radio', { name: 'Сутки' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Week' })).toBeInTheDocument();
  });

  it('formats costs with the currency and the locale', () => {
    const { container } = render(
      <UsagePanel
        period="week"
        currency="EUR"
        locale="de-DE"
        summary={{ tokens: 1000, cost: 12.5, requests: 1284 }}
        models={[
          { model: 'With cost', tokens: 800, cost: 3.5 },
          { model: 'Without cost', tokens: 200 },
        ]}
      />
    );
    expect(screen.getByText(/^12,50\s€$/)).toBeInTheDocument();
    expect(screen.getByText('1.284')).toBeInTheDocument();
    const table = view(container, 'table');
    expect(table.getByText(/^3,50\s€$/)).toBeInTheDocument();
    expect(table.getByText('—')).toBeInTheDocument();
  });

  it('labels the model table by its heading and marks column headers', () => {
    render(
      <UsagePanel period="week" models={[{ model: 'Qwen 2.5 Coder 32B', tokens: 10, cost: 1 }]} />
    );
    const table = screen.getByRole('table', { name: 'By model' });
    const headers = within(table).getAllByRole('columnheader');
    expect(headers.map((header) => header.getAttribute('scope'))).toEqual(['col', 'col', 'col']);
  });

  it('splits models into shares and folds the smallest past five into one row', () => {
    const { container } = render(
      <UsagePanel
        period="week"
        models={[
          { model: 'F', tokens: 50, cost: 1 },
          { model: 'A', tokens: 500, cost: 5 },
          { model: 'B', tokens: 200 },
          { model: 'C', tokens: 100 },
          { model: 'D', tokens: 100 },
          { model: 'E', tokens: 50, cost: 2 },
        ]}
      />
    );
    const rows = view(container, 'breakdown').getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual([
      'A500$550%',
      'B200—20%',
      'C100—10%',
      'D100—10%',
      'Other100$310%',
    ]);
    expect(within(rows[0]).getByLabelText('50% of tokens')).toBeInTheDocument();
    const tones = [...container.querySelectorAll('[data-view="breakdown"] li [data-tone]')].map(
      (node) => node.getAttribute('data-tone')
    );
    expect(tones).toEqual(['0', '1', '2', '3', 'rest']);
  });

  it('keeps rows with the same model name or the same day apart', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <UsagePanel
        period="week"
        models={[
          { model: 'Same', tokens: 10 },
          { model: 'Same', tokens: 20 },
        ]}
        daily={[
          { date: '2026-09-16', tokens: 1 },
          { date: '2026-09-16', tokens: 2 },
        ]}
      />
    );
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('reads one day of the daily chart on focus and moves between days with arrows', async () => {
    const { container } = render(
      <UsagePanel
        period="week"
        daily={[
          { date: '2026-09-15', tokens: 250_000 },
          { date: '2026-09-16', tokens: 500_000 },
          { date: '2026-09-17', tokens: 0 },
        ]}
      />
    );
    const chart = screen.getByRole('group', { name: 'By day' });
    const bars = within(chart).getAllByRole('button');
    expect(bars.map((bar) => bar.getAttribute('aria-label'))).toEqual([
      'Sep 15: 250k',
      'Sep 16: 500k',
      'Sep 17: 0',
    ]);
    expect(bars.map((bar) => bar.tabIndex)).toEqual([-1, -1, 0]);
    expect(container).toHaveTextContent('Avg 250k / day');

    await userEvent.tab();
    expect(bars[2]).toHaveFocus();
    expect(container).toHaveTextContent('Sep 17 · 0');
    await userEvent.keyboard('{ArrowLeft}');
    expect(bars[1]).toHaveFocus();
    expect(bars[1]).toHaveAttribute('data-active', 'true');
    expect(container).toHaveTextContent('Sep 16 · 500k');
    await userEvent.keyboard('{Home}');
    expect(bars[0]).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(bars[2]).toHaveFocus();
    expect(bars.map((bar) => bar.tabIndex)).toEqual([-1, -1, 0]);

    fireEvent.blur(bars[2]);
    expect(container).toHaveTextContent('Avg 250k / day');
  });

  it('adds a footer with what is left of the tightest limit next to the action', () => {
    const limits = [
      { id: 'a', label: 'Weekly', used: 10, limit: 100, unit: 'requests' as const },
      { id: 'b', label: '5-hour limit', used: 184, limit: 200, unit: 'requests' as const },
    ];
    const { rerender } = render(<UsagePanel period="week" limits={limits} />);
    expect(screen.queryByText('16 left · 5-hour limit')).toBeNull();

    rerender(
      <UsagePanel period="week" limits={limits} action={<button type="button">Upgrade</button>} />
    );
    expect(screen.getByText('16 left · 5-hour limit')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Upgrade' })).toBeInTheDocument();

    rerender(
      <UsagePanel
        period="week"
        limits={[...limits, { id: 'c', label: 'Seats', used: 10, limit: 10, unit: 'requests' }]}
        action={<button type="button">Add seats</button>}
      />
    );
    expect(screen.getAllByText('Limit reached')).toHaveLength(1);
  });

  it('fades the data in only after the view has changed', () => {
    const { container, rerender } = render(<UsagePanel period="week" summary={{ tokens: 10 }} />);
    expect(container.querySelector('[data-swap]')).toBeNull();

    rerender(<UsagePanel period="week" summary={{ tokens: 20 }} />);
    expect(container.querySelector('[data-swap]')).toBeNull();

    rerender(<UsagePanel period="month" summary={{ tokens: 30 }} />);
    expect(container.querySelector('[data-swap]')).not.toBeNull();
  });

  it('marks the root when the surface is turned off', () => {
    const { container, rerender } = render(<UsagePanel period="week" summary={{ tokens: 10 }} />);
    expect(container.querySelector('[data-surface]')).toBeNull();
    rerender(<UsagePanel period="week" summary={{ tokens: 10 }} withSurface={false} />);
    expect(container.querySelector('[data-surface="false"]')).not.toBeNull();
  });
});
