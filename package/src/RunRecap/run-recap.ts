import type React from 'react';
import { DEFAULT_DURATION_UNITS, type DurationUnits } from '../utils/format-elapsed';

/** Lane of an event: it waits on a person, it failed, or an agent finished it */
export type RunRecapKind = 'needs' | 'failed' | 'done';

/** `open` waits for its action, `resolved` was acted on or finished, `undone` is a finished event taken back */
export type RunRecapStatus = 'open' | 'resolved' | 'undone';

export const RUN_RECAP_KINDS: RunRecapKind[] = ['needs', 'failed', 'done'];

/** One thing that happened while the person was away */
export type RunRecapEvent = {
  /** Stable unique id; undo, focus and the chart follow the card by it */
  id: string;
  /** When it happened; events without a readable time are left out, ones outside `since`–`until` sit at the edges of the chart */
  at: number | Date | string;
  /** Lane of the event */
  kind: RunRecapKind;
  /** What happened, one line: `Refund $240 to Acme Corp` */
  title: string;
  /** One line under the title: `Support agent · over the $200 auto-approve limit`; red while a failure is open */
  detail?: string;
  /** Logo of the source or the agent, shown on a small tile before the title */
  icon?: React.ReactNode;
  /** Number of merged events, `38` tickets in one card; makes its peak taller */
  count?: number;
  /** Main button of a `needs` or `failed` card: `Approve`, `Merge`; `labels.approve` and `labels.retry` by default */
  action?: string;
  /** Tag after the action, the past tense of `action`: `Approved`, `Merged`; `labels.fixed` for a failure, `labels.done` otherwise */
  doneLabel?: string;
  /** Status set by the host. Leave it out to let the recap remember actions itself */
  status?: RunRecapStatus;
};

export interface RunRecapLabels {
  /** Heading, `While you were away` by default */
  title: string;
  /** Line under the heading, `Since 6:40 PM` by default */
  since: (time: string) => string;
  /** Accessible name of the list of counts, `Summary` by default */
  summary: string;
  /** Word after the number of finished events, `done` by default */
  countDone: (count: number) => string;
  /** Word after the number of events that wait on the person, `need you` by default */
  countNeeds: (count: number) => string;
  /** Word after the number of open failures, `failed` by default */
  countFailed: (count: number) => string;
  /** Lane headings */
  laneNeeds: string;
  laneFailed: string;
  laneDone: string;
  /** Lines of empty lanes */
  emptyNeeds: string;
  emptyFailed: string;
  emptyDone: string;
  /** Title of the empty state shown instead of the chart and the lanes when nothing happened */
  empty: string;
  /** Text under the empty title */
  emptyDescription: string;
  /** Under a full lane, `+2 more` by default */
  more: (count: number) => string;
  /** Default main action of a `needs` card, `Approve` by default */
  approve: string;
  /** Main action of a `failed` card without `action`, `Retry` by default */
  retry: string;
  review: string;
  undo: string;
  redo: string;
  /** Tag of a finished event and default tag of an acted `needs` card, `Done` by default */
  done: string;
  /** Default tag of a failure that was retried, `Fixed` by default */
  fixed: string;
  /** Tag of a finished event that was taken back, `Undone` by default */
  undone: string;
  /** Line while an action runs, `Working…` by default */
  working: string;
  /** Line while a retry runs, `Retrying…` by default */
  retrying: string;
  /** Line when an action is rejected, `Didn’t go through – try again` by default */
  actionFailed: string;
  /** Accessible name of a card button: `Approve: Refund $240 to Acme Corp` */
  actionName: (action: string, title: string) => string;
  /** Announcement after an action, undo or redo: `Approved: Refund $240 to Acme Corp` */
  announce: (result: string, title: string) => string;
  /** Accessible name of the loading placeholder, `Loading the recap` by default */
  loading: string;
  /** Retry button of a load error */
  loadRetry: string;
  /** Suffixes of the time away next to `since`: `{ hours: ' ч', minutes: ' мин' }` gives `13 ч 30 мин` */
  durationUnits: Partial<DurationUnits>;
}

export const DEFAULT_RUN_RECAP_LABELS: RunRecapLabels = {
  title: 'While you were away',
  since: (time) => `Since ${time}`,
  summary: 'Summary',
  countDone: () => 'done',
  countNeeds: (count) => (count === 1 ? 'needs you' : 'need you'),
  countFailed: () => 'failed',
  laneNeeds: 'Needs you',
  laneFailed: 'Failed',
  laneDone: 'Done',
  emptyNeeds: 'Nothing waits on you',
  emptyFailed: 'Nothing failed',
  emptyDone: 'Nothing finished yet',
  empty: 'Nothing happened while you were away',
  emptyDescription: 'Finished runs, approvals and failures of this period show up here.',
  more: (count) => `+${count} more`,
  approve: 'Approve',
  retry: 'Retry',
  review: 'Review',
  undo: 'Undo',
  redo: 'Redo',
  done: 'Done',
  fixed: 'Fixed',
  undone: 'Undone',
  working: 'Working…',
  retrying: 'Retrying…',
  actionFailed: 'Didn’t go through – try again',
  actionName: (action, title) => `${action}: ${title}`,
  announce: (result, title) => `${result}: ${title}`,
  loading: 'Loading the recap',
  loadRetry: 'Retry',
  durationUnits: DEFAULT_DURATION_UNITS,
};

export function toRecapTime(value: number | Date | string | undefined | null): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

export function getRecapStatus(
  event: RunRecapEvent,
  own: Record<string, RunRecapStatus> = {}
): RunRecapStatus {
  if (event.status !== undefined) {
    return event.status;
  }
  return own[event.id] ?? (event.kind === 'done' ? 'resolved' : 'open');
}

export interface RunRecapSummary {
  done: number;
  needs: number;
  failed: number;
}

/** Counts of the heading: an acted `needs` or `failed` event counts as done, an undone one does not count */
export function summarizeRunRecap(
  events: RunRecapEvent[],
  own: Record<string, RunRecapStatus> = {}
): RunRecapSummary {
  const summary: RunRecapSummary = { done: 0, needs: 0, failed: 0 };
  for (const event of events) {
    if (toRecapTime(event.at) === null) {
      continue;
    }
    const status = getRecapStatus(event, own);
    if (status === 'resolved') {
      summary.done += 1;
    } else if (status === 'open' && event.kind !== 'done') {
      summary[event.kind] += 1;
    }
  }
  return summary;
}

/** Events of each lane in time order, without unreadable times */
export function groupRunRecapLanes(events: RunRecapEvent[]): Record<RunRecapKind, RunRecapEvent[]> {
  const lanes: Record<RunRecapKind, RunRecapEvent[]> = { needs: [], failed: [], done: [] };
  const timed = events
    .map((event) => ({ event, time: toRecapTime(event.at) }))
    .filter((item): item is { event: RunRecapEvent; time: number } => item.time !== null)
    .sort((a, b) => a.time - b.time);
  for (const { event } of timed) {
    lanes[event.kind]?.push(event);
  }
  return lanes;
}

/** How many cards of a lane are still waiting: open ones in `needs` and `failed`, finished ones in `done` */
export function countLane(
  kind: RunRecapKind,
  events: RunRecapEvent[],
  own: Record<string, RunRecapStatus> = {}
): number {
  return events.filter((event) => {
    const status = getRecapStatus(event, own);
    return kind === 'done' ? status === 'resolved' : status === 'open';
  }).length;
}

export interface RunRecapChartPoint {
  id: string;
  /** Position along the chart, 0 at `since` and 1 at `until` */
  x: number;
  /** Position from the top, 0 at the top and 1 at the bottom */
  y: number;
}

export interface RunRecapChart {
  /** Line of the chart in a `0 0 1000 100` view box */
  line: string;
  /** Area under the line in the same view box */
  area: string;
  /** Peak of every event */
  points: RunRecapChartPoint[];
  /** Positions of the vertical grid lines, 0 to 1 */
  ticks: number[];
}

const VIEW_WIDTH = 1000;
const BASELINE = 94;
const PEAK_ROOM = 82;
const SPREAD = 0.022;
const SAMPLES = 240;
const HOUR = 3_600_000;
const MAX_TICKS = 16;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Line chart of the night: one bell per event at its time, taller for a larger `count` */
export function layoutRunRecapChart(
  events: RunRecapEvent[],
  since: number,
  until: number
): RunRecapChart {
  const span = Math.max(until - since, 1);
  const timed = events
    .map((event) => ({ event, time: toRecapTime(event.at) }))
    .filter((item): item is { event: RunRecapEvent; time: number } => item.time !== null);
  const counts = timed.map(({ event }) => Math.max(1, event.count ?? 1));
  const most = Math.max(1, ...counts);
  const bells = timed.map(({ event, time }, index) => ({
    id: event.id,
    center: Math.min(1, Math.max(0, (time - since) / span)),
    height: most === 1 ? 0.8 : 0.72 + 0.28 * (Math.log1p(counts[index]) / Math.log1p(most)),
  }));
  const valueAt = (x: number) =>
    bells.reduce(
      (top, bell) =>
        Math.max(top, bell.height * Math.exp(-((x - bell.center) ** 2) / (2 * SPREAD ** 2))),
      0
    );
  const toY = (value: number) => BASELINE - PEAK_ROOM * Math.min(1, value);

  const coords: string[] = [];
  for (let step = 0; step < SAMPLES; step += 1) {
    const x = step / (SAMPLES - 1);
    coords.push(`${round(x * VIEW_WIDTH)} ${round(toY(valueAt(x)))}`);
  }
  const line = `M ${coords.join(' L ')}`;
  const area = `${line} L ${VIEW_WIDTH} 100 L 0 100 Z`;

  let step = HOUR;
  while (span / step > MAX_TICKS) {
    step *= 2;
  }
  const ticks: number[] = [];
  for (let tick = Math.ceil(since / step) * step; tick < until; tick += step) {
    if (tick > since) {
      ticks.push((tick - since) / span);
    }
  }

  return {
    line,
    area,
    points: bells.map((bell) => ({
      id: bell.id,
      x: bell.center,
      y: toY(valueAt(bell.center)) / 100,
    })),
    ticks,
  };
}

/** Event whose peak is the closest to `x`, if it lies within `reach` */
export function findNearestPoint(
  points: RunRecapChartPoint[],
  x: number,
  reach: number
): RunRecapChartPoint | undefined {
  let best: RunRecapChartPoint | undefined;
  for (const point of points) {
    const distance = Math.abs(point.x - x);
    if (distance <= reach && (!best || distance < Math.abs(best.x - x))) {
      best = point;
    }
  }
  return best;
}
