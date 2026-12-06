import React from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { RunRecap } from './RunRecap';
import {
  DEFAULT_RUN_RECAP_LABELS,
  countLane,
  findNearestPoint,
  getRecapStatus,
  groupRunRecapLanes,
  layoutRunRecapChart,
  summarizeRunRecap,
  toRecapTime,
  type RunRecapEvent,
} from './run-recap';

const since = new Date(2026, 11, 4, 18, 40).getTime();
const until = new Date(2026, 11, 5, 8, 10).getTime();
const at = (hours: number, minutes = 0) => since + hours * 3_600_000 + minutes * 60_000;

const events: RunRecapEvent[] = [
  {
    id: 'merge',
    at: at(9, 57),
    kind: 'needs',
    title: 'Merge the checkout fix',
    detail: 'All 212 tests green · needs a code owner',
    action: 'Merge',
    doneLabel: 'Merged',
  },
  {
    id: 'refund',
    at: at(7, 34),
    kind: 'needs',
    title: 'Refund $240 to Acme Corp',
    detail: 'Support agent · over the $200 auto-approve limit',
    action: 'Approve',
    doneLabel: 'Approved',
  },
  {
    id: 'sync',
    at: at(8, 22),
    kind: 'failed',
    title: 'Contact sync to the CRM',
    detail: 'Token expired after 1,284 of 3,900 contacts',
  },
  { id: 'tickets', at: at(0, 25), kind: 'done', title: 'Answered support tickets', count: 38 },
  { id: 'prs', at: at(1, 30), kind: 'done', title: 'Closed stale pull requests', count: 6 },
  { id: 'triage', at: at(3, 50), kind: 'done', title: 'Triaged new issues', count: 17 },
];

function renderRecap(props: Partial<React.ComponentProps<typeof RunRecap>> = {}) {
  return render(
    <RunRecap events={events} since={since} until={until} animateAppearance={false} {...props} />
  );
}

const card = (title: string) => screen.getByText(title).closest('li') as HTMLElement;
const summary = () => screen.getByRole('list', { name: 'Summary' });

describe('run-recap helpers', () => {
  it('reads numbers, dates and strings as times and drops the rest', () => {
    expect(toRecapTime(since)).toBe(since);
    expect(toRecapTime(new Date(since))).toBe(since);
    expect(toRecapTime(new Date(since).toISOString())).toBe(since);
    expect(toRecapTime('soon')).toBeNull();
    expect(toRecapTime(undefined)).toBeNull();
  });

  it('opens needs and failures, finishes done events and lets the host decide', () => {
    expect(getRecapStatus(events[0])).toBe('open');
    expect(getRecapStatus(events[3])).toBe('resolved');
    expect(getRecapStatus(events[0], { merge: 'resolved' })).toBe('resolved');
    expect(getRecapStatus({ ...events[0], status: 'open' }, { merge: 'resolved' })).toBe('open');
  });

  it('counts acted events as done and leaves undone and unreadable ones out', () => {
    expect(summarizeRunRecap(events)).toEqual({ done: 3, needs: 2, failed: 1 });
    expect(summarizeRunRecap(events, { refund: 'resolved', tickets: 'undone' })).toEqual({
      done: 3,
      needs: 1,
      failed: 1,
    });
    expect(summarizeRunRecap([...events, { ...events[0], id: 'x', at: 'never' }])).toEqual({
      done: 3,
      needs: 2,
      failed: 1,
    });
  });

  it('sorts every lane by time and counts what still waits in it', () => {
    const lanes = groupRunRecapLanes(events);
    expect(lanes.needs.map((event) => event.id)).toEqual(['refund', 'merge']);
    expect(lanes.done.map((event) => event.id)).toEqual(['tickets', 'prs', 'triage']);
    expect(countLane('needs', lanes.needs, { refund: 'resolved' })).toBe(1);
    expect(countLane('done', lanes.done, { prs: 'undone' })).toBe(2);
  });

  it('puts a peak at the time of every event, taller for a larger count, inside the view box', () => {
    const chart = layoutRunRecapChart(events, since, until);
    const tickets = chart.points.find((point) => point.id === 'tickets');
    const prs = chart.points.find((point) => point.id === 'prs');
    expect(tickets?.x).toBeCloseTo(25 / 810, 3);
    expect(tickets!.y).toBeLessThan(prs!.y);
    for (const point of chart.points) {
      expect(point.y).toBeGreaterThan(0);
      expect(point.y).toBeLessThan(1);
    }
    expect(chart.line.startsWith('M 0 ')).toBe(true);
    expect(chart.area.endsWith('Z')).toBe(true);
    expect(chart.ticks).toHaveLength(14);
  });

  it('keeps events outside the night at the edges of the chart', () => {
    const chart = layoutRunRecapChart(
      [{ id: 'early', at: since - 60_000, kind: 'done', title: 'Early' }],
      since,
      until
    );
    expect(chart.points[0].x).toBe(0);
  });

  it('snaps the pointer to the closest peak within reach only', () => {
    const points = [
      { id: 'a', x: 0.2, y: 0.5 },
      { id: 'b', x: 0.25, y: 0.5 },
    ];
    expect(findNearestPoint(points, 0.24, 0.03)?.id).toBe('b');
    expect(findNearestPoint(points, 0.6, 0.03)).toBeUndefined();
  });
});

describe('RunRecap', () => {
  it('names the region by its heading and sums up the night', () => {
    renderRecap();
    expect(screen.getByRole('region', { name: 'While you were away' })).toBeInTheDocument();
    expect(screen.getByText('13h 30m')).toBeInTheDocument();
    expect(summary()).toHaveTextContent('3done');
    expect(summary()).toHaveTextContent('2need you');
    expect(summary()).toHaveTextContent('1failed');
  });

  it('shows three lanes with their cards in time order and every time as a time element', () => {
    renderRecap();
    const needs = screen.getByRole('region', { name: /Needs you/ });
    const titles = within(needs)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(titles[0]).toContain('Refund $240 to Acme Corp');
    expect(titles[1]).toContain('Merge the checkout fix');
    expect(screen.getByRole('region', { name: /Failed/ })).toHaveTextContent('Contact sync');
    expect(screen.getByRole('region', { name: /^Done/ })).toHaveTextContent('Triaged new issues');
    expect(card('Answered support tickets').querySelector('time')).toHaveAttribute('dateTime');
    expect(card('Answered support tickets')).toHaveTextContent('38');
  });

  it('names every button after its card', async () => {
    renderRecap({ onAction: jest.fn(), onReview: jest.fn(), onUndo: jest.fn() });
    expect(
      screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Review: Refund $240 to Acme Corp' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Retry: Contact sync to the CRM' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo: Triaged new issues' })).toBeInTheDocument();
  });

  it('renders no action without its handler', () => {
    renderRecap();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('resolves a card in place, moves the focus to Undo and announces it', async () => {
    const onAction = jest.fn();
    renderRecap({ onAction, onUndo: jest.fn() });
    await userEvent.click(
      screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' })
    );
    expect(onAction).toHaveBeenCalledWith(events[1]);
    const refund = card('Refund $240 to Acme Corp');
    expect(refund).toHaveAttribute('data-status', 'resolved');
    expect(refund).toHaveTextContent('Approved');
    const undo = screen.getByRole('button', { name: 'Undo: Refund $240 to Acme Corp' });
    expect(undo).toHaveFocus();
    expect(undo).toHaveAttribute('data-variant', 'subtle');
    expect(screen.getByRole('button', { name: 'Undo: Triaged new issues' })).toHaveAttribute(
      'data-variant',
      'subtle'
    );
    expect(screen.getByRole('status')).toHaveTextContent('Approved: Refund $240 to Acme Corp');
    expect(summary()).toHaveTextContent('4done');
    expect(summary()).toHaveTextContent('1needs you');
    expect(screen.getByRole('region', { name: /Needs you/ })).toHaveTextContent('Needs you1');
  });

  it('puts an acted card back on Undo with the focus on its action', async () => {
    renderRecap({ onAction: jest.fn(), onUndo: jest.fn() });
    await userEvent.click(screen.getByRole('button', { name: 'Retry: Contact sync to the CRM' }));
    expect(card('Contact sync to the CRM')).toHaveTextContent('Fixed');
    await userEvent.click(screen.getByRole('button', { name: 'Undo: Contact sync to the CRM' }));
    expect(card('Contact sync to the CRM')).toHaveAttribute('data-status', 'open');
    expect(screen.getByRole('button', { name: 'Retry: Contact sync to the CRM' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Undone: Contact sync to the CRM');
  });

  it('undoes and redoes a finished event', async () => {
    const onUndo = jest.fn();
    const onRedo = jest.fn();
    renderRecap({ onUndo, onRedo });
    await userEvent.click(screen.getByRole('button', { name: 'Undo: Closed stale pull requests' }));
    expect(onUndo).toHaveBeenCalledWith(events[4]);
    expect(card('Closed stale pull requests')).toHaveAttribute('data-status', 'undone');
    expect(card('Closed stale pull requests')).toHaveTextContent('Undone');
    expect(summary()).toHaveTextContent('2done');
    await userEvent.click(screen.getByRole('button', { name: 'Redo: Closed stale pull requests' }));
    expect(onRedo).toHaveBeenCalledWith(events[4]);
    expect(card('Closed stale pull requests')).toHaveAttribute('data-status', 'resolved');
  });

  it('keeps the button waiting on a promise and puts the card back when it is rejected', async () => {
    let reject: (reason: unknown) => void = () => {};
    const onAction = jest.fn(
      () =>
        new Promise((_, no) => {
          reject = no;
        })
    );
    renderRecap({ onAction });
    await userEvent.click(screen.getByRole('button', { name: 'Retry: Contact sync to the CRM' }));
    expect(card('Contact sync to the CRM')).toHaveTextContent('Retrying…');
    expect(screen.getByRole('button', { name: 'Retry: Contact sync to the CRM' })).toHaveAttribute(
      'data-loading'
    );
    await act(async () => {
      reject(new Error('offline'));
    });
    const button = screen.getByRole('button', { name: 'Retry: Contact sync to the CRM' });
    expect(button).not.toHaveAttribute('data-loading');
    expect(card('Contact sync to the CRM')).toHaveAttribute('data-status', 'open');
    expect(button).toHaveAccessibleDescription(DEFAULT_RUN_RECAP_LABELS.actionFailed);
  });

  it('waits for the host when it sets the status itself', async () => {
    const controlled = events.map((event) =>
      event.id === 'refund' ? { ...event, status: 'open' as const } : event
    );
    function Host({ saves }: { saves: boolean }) {
      const [list, setList] = React.useState<RunRecapEvent[]>(controlled);
      return (
        <RunRecap
          events={list}
          since={since}
          until={until}
          animateAppearance={false}
          onUndo={jest.fn()}
          onAction={(acted) => {
            if (saves) {
              setList((all) =>
                all.map((event) =>
                  event.id === acted.id ? { ...event, status: 'resolved' } : event
                )
              );
            }
          }}
        />
      );
    }
    const approve = () =>
      userEvent.click(screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' }));

    const { unmount } = render(<Host saves={false} />);
    await approve();
    expect(card('Refund $240 to Acme Corp')).toHaveAttribute('data-status', 'open');
    expect(screen.getByRole('status')).toHaveTextContent('');
    unmount();

    render(<Host saves />);
    await approve();
    expect(card('Refund $240 to Acme Corp')).toHaveAttribute('data-status', 'resolved');
    expect(screen.getByRole('status')).toHaveTextContent('Approved: Refund $240 to Acme Corp');
  });

  it('sets the heading levels and translates the time away', () => {
    renderRecap({
      headingOrder: 2,
      labels: { durationUnits: { hours: ' ч', minutes: ' мин' } },
    });
    expect(
      screen.getByRole('heading', { level: 2, name: 'While you were away' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(screen.getByText('13 ч 30 мин')).toBeInTheDocument();
  });

  it('moves the counts only after they change', async () => {
    renderRecap({ onAction: jest.fn() });
    const numbers = () => Array.from(summary().querySelectorAll('b'));
    expect(numbers().some((node) => node.hasAttribute('data-changed'))).toBe(false);
    await userEvent.click(
      screen.getByRole('button', { name: 'Approve: Refund $240 to Acme Corp' })
    );
    expect(numbers().filter((node) => node.hasAttribute('data-changed'))).toHaveLength(2);
  });

  it('opens Review without acting on the card', async () => {
    const onReview = jest.fn();
    renderRecap({ onReview, onAction: jest.fn() });
    await userEvent.click(screen.getByRole('button', { name: 'Review: Merge the checkout fix' }));
    expect(onReview).toHaveBeenCalledWith(events[0]);
    expect(card('Merge the checkout fix')).toHaveAttribute('data-status', 'open');
  });

  it('shows at most limit cards per lane and the rest as a count or a button', async () => {
    const onShowAll = jest.fn();
    const { rerender } = renderRecap({ limit: 1 });
    expect(screen.getByRole('region', { name: /^Done/ })).toHaveTextContent('+2 more');
    expect(screen.queryByText('Closed stale pull requests')).not.toBeInTheDocument();
    rerender(
      <RunRecap
        events={events}
        since={since}
        until={until}
        animateAppearance={false}
        limit={1}
        onShowAll={onShowAll}
      />
    );
    await userEvent.click(screen.getAllByRole('button', { name: '+1 more' })[0]);
    expect(onShowAll).toHaveBeenCalledWith('needs');
    expect(screen.getByRole('region', { name: /^Done/ })).toHaveTextContent('Done3');
  });

  it('says so in words when a lane or the whole night is empty', () => {
    const { rerender } = renderRecap({ events: events.filter((event) => event.kind === 'done') });
    expect(screen.getByText('Nothing waits on you')).toBeInTheDocument();
    expect(screen.getByText('Nothing failed')).toBeInTheDocument();
    rerender(<RunRecap events={[]} since={since} until={until} />);
    expect(screen.getByText('Nothing happened while you were away')).toBeInTheDocument();
    expect(
      screen.getByText('Finished runs, approvals and failures of this period show up here.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Summary' })).not.toBeInTheDocument();
  });

  it('shows placeholders while loading and the error with Retry', async () => {
    const onRetry = jest.fn();
    const { rerender } = renderRecap({ loading: true });
    expect(screen.getByRole('status', { name: 'Loading the recap' })).toBeInTheDocument();
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
    rerender(
      <RunRecap since={since} until={until} error="Could not load the night" onRetry={onRetry} />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load the night');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('lights the card and its dot together', () => {
    const { container } = renderRecap({ onAction: jest.fn() });
    fireEvent.pointerEnter(card('Triaged new issues'));
    expect(card('Triaged new issues')).toHaveAttribute('data-hot');
    expect(container.querySelectorAll('[data-hot]')).toHaveLength(2);
    fireEvent.pointerLeave(card('Triaged new issues'));
    expect(container.querySelectorAll('[data-hot]')).toHaveLength(0);
  });

  it('replays the night once and then stops', () => {
    jest.useFakeTimers();
    const { container } = render(<RunRecap events={events} since={since} until={until} />);
    const root = container.querySelector('section') as HTMLElement;
    expect(root).toHaveAttribute('data-replay');
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(root).not.toHaveAttribute('data-replay');
    jest.useRealTimers();
  });

  it('translates every word through labels', () => {
    renderRecap({
      labels: { title: 'Пока вас не было', laneNeeds: 'Ждут вас', countDone: () => 'готово' },
    });
    expect(screen.getByRole('region', { name: 'Пока вас не было' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Ждут вас/ })).toBeInTheDocument();
    expect(summary()).toHaveTextContent('3готово');
  });
});
