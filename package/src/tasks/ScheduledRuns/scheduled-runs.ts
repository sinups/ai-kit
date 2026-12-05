import type { ReactNode } from 'react';

export type ScheduledRunsMode = 'auto' | 'manual';

export interface ScheduledSlot {
  /** Index into `days` */
  day: number;
  /** Index into `sessions` */
  session: number;
}

export interface ScheduledTaskStat {
  /** What the number counts, `Files`; read with the value and shown in the details */
  label: string;
  /** The number, `63` */
  value: string | number;
  /** A 12px glyph before the number */
  icon?: ReactNode;
}

export interface ScheduledTask {
  /** Stable unique id; placing, moving and focus follow it */
  id: string;
  /** Short name on the card */
  title: string;
  /** Share of one session's limit the task takes, in the unit of `limit` (percent by default); over the limit it is split across sessions */
  usage: number;
  /** Name of the agent that runs it; matches `ScheduledAgent.name` */
  agent?: string;
  /** One sentence on what the task does, after the agent on the card and in full in the details */
  description?: string;
  /** A 12–14px logo on the tile of the card */
  icon?: ReactNode;
  /** Up to three numbers under the title, `{ label: "Files", value: 63, icon }` */
  stats?: ScheduledTaskStat[];
  /** Booked session; the task starts there and runs on into the next sessions when it does not fit */
  at?: ScheduledSlot;
}

export interface ScheduledAgent {
  /** Name, the same as `ScheduledTask.agent` */
  name: string;
  /** A 12–14px logo */
  icon?: ReactNode;
}

export interface ScheduledDay {
  /** Short name, `Tue` */
  name: string;
  /** Date next to the name, `27` */
  date?: string | number;
}

export type ScheduledPartSource = 'booked' | 'placed' | 'auto';

export interface ScheduledPart {
  task: ScheduledTask;
  day: number;
  session: number;
  /** What this piece takes from the session, in the unit of `limit` */
  usage: number;
  /** 1-based number of the piece, in time order */
  part: number;
  /** How many pieces the task has */
  parts: number;
  /** How the task got into the week */
  source: ScheduledPartSource;
}

export type ScheduledRunsUnscheduledReason = 'stack' | 'no-room' | 'invalid';

export interface ScheduledRunsUnscheduled {
  task: ScheduledTask;
  /** `stack` waits to be sorted in, `no-room` does not fit this week, `invalid` has no usable `usage` */
  reason: ScheduledRunsUnscheduledReason;
}

export interface ScheduledRunsPlan {
  parts: ScheduledPart[];
  unscheduled: ScheduledRunsUnscheduled[];
  /** Booked share per slot, index `day * sessions + session`, in the unit of `limit` */
  used: number[];
  /** Pieces per slot, same index */
  counts: number[];
}

export interface PlanWeekOptions {
  /** Number of day columns */
  days: number;
  /** Number of sessions per day */
  sessions: number;
  /** Session running now; earlier ones take nothing new, `{ day: 0, session: 0 }` by default */
  now?: ScheduledSlot;
  /** What one session can take, `100` by default */
  limit?: number;
  /** Smallest piece a split leaves in a session, `15` by default */
  minPiece?: number;
  /** Cards one session holds, `2` by default */
  capacity?: number;
  /** `auto` sorts the stack in, `manual` leaves it; `auto` by default */
  mode?: ScheduledRunsMode;
  /** Sessions where tasks were placed by hand, by task id; wins over `at` */
  placements?: Record<string, ScheduledSlot>;
}

export const DEFAULT_SCHEDULED_DAYS: ScheduledDay[] = [
  { name: 'Mon' },
  { name: 'Tue' },
  { name: 'Wed' },
];
export const DEFAULT_SCHEDULED_SESSIONS = ['07:00', '12:00', '17:00'];
export const DEFAULT_SCHEDULED_LIMIT = 100;
export const DEFAULT_SCHEDULED_MIN_PIECE = 15;
export const DEFAULT_SCHEDULED_CAPACITY = 2;

export function normalizeUsage(usage: number): number | undefined {
  if (!Number.isFinite(usage)) {
    return undefined;
  }
  return usage <= 0 ? 1 : usage;
}

export function slotIndex(slot: ScheduledSlot, sessions: number): number {
  return slot.day * sessions + slot.session;
}

export function indexSlot(index: number, sessions: number): ScheduledSlot {
  return { day: Math.floor(index / sessions), session: index % sessions };
}

function inWeek(
  slot: ScheduledSlot | undefined,
  days: number,
  sessions: number
): slot is ScheduledSlot {
  return (
    !!slot &&
    Number.isInteger(slot.day) &&
    Number.isInteger(slot.session) &&
    slot.day >= 0 &&
    slot.day < days &&
    slot.session >= 0 &&
    slot.session < sessions
  );
}

interface Board {
  used: number[];
  counts: number[];
  limit: number;
  minPiece: number;
  capacity: number;
  nowIndex: number;
}

type Piece = { index: number; usage: number };

function pieceAt(board: Board, index: number, remaining: number): number {
  if (board.counts[index] >= board.capacity) {
    return 0;
  }
  const free = board.limit - board.used[index];
  if (free >= remaining) {
    return remaining;
  }
  const piece = Math.min(free, remaining - board.minPiece);
  return piece >= board.minPiece ? piece : 0;
}

function commit(board: Board, pieces: Piece[]) {
  pieces.forEach(({ index, usage }) => {
    board.used[index] += usage;
    board.counts[index] += 1;
  });
}

function fillFrom(
  board: Board,
  start: number,
  usage: number,
  allowPastStart: boolean
): Piece[] | null {
  const total = board.used.length;
  const order: number[] = [];
  for (let index = start; index < total; index += 1) {
    order.push(index);
  }
  for (let index = board.nowIndex; index < start; index += 1) {
    order.push(index);
  }
  let remaining = usage;
  const pieces: Piece[] = [];
  for (const index of order) {
    if (remaining <= 0) {
      break;
    }
    if (index < board.nowIndex && !(allowPastStart && index === start)) {
      continue;
    }
    const piece = pieceAt(board, index, remaining);
    if (piece > 0) {
      pieces.push({ index, usage: piece });
      remaining -= piece;
    }
  }
  if (remaining > 0) {
    return null;
  }
  return pieces.sort((a, b) => a.index - b.index);
}

function fitWhole(board: Board, usage: number): Piece[] | null {
  for (let index = board.nowIndex; index < board.used.length; index += 1) {
    if (board.counts[index] < board.capacity && board.limit - board.used[index] >= usage) {
      return [{ index, usage }];
    }
  }
  return null;
}

function emptyBoard(options: PlanWeekOptions): Board {
  const total = Math.max(0, options.days) * Math.max(0, options.sessions);
  const now = inWeek(options.now, options.days, options.sessions)
    ? options.now
    : { day: 0, session: 0 };
  return {
    used: Array.from({ length: total }, () => 0),
    counts: Array.from({ length: total }, () => 0),
    limit: options.limit && options.limit > 0 ? options.limit : DEFAULT_SCHEDULED_LIMIT,
    minPiece: Math.max(0, options.minPiece ?? DEFAULT_SCHEDULED_MIN_PIECE),
    capacity: Math.max(1, Math.floor(options.capacity ?? DEFAULT_SCHEDULED_CAPACITY)),
    nowIndex: slotIndex(now, options.sessions),
  };
}

/** Sorts tasks into a week of sessions: booked and hand-placed tasks first, then the stack in Auto. The same plan the component shows */
export function planWeek(tasks: ScheduledTask[], options: PlanWeekOptions): ScheduledRunsPlan {
  const board = emptyBoard(options);
  const { days, sessions } = options;
  const placements = options.placements ?? {};
  const parts: ScheduledPart[] = [];
  const unscheduled: ScheduledRunsUnscheduled[] = [];
  const stack: ScheduledTask[] = [];

  const toParts = (task: ScheduledTask, pieces: Piece[], source: ScheduledPartSource) => {
    pieces.forEach((piece, index) => {
      const slot = indexSlot(piece.index, sessions);
      parts.push({
        task,
        day: slot.day,
        session: slot.session,
        usage: piece.usage,
        part: index + 1,
        parts: pieces.length,
        source,
      });
    });
  };

  tasks.forEach((task) => {
    const usage = normalizeUsage(task.usage);
    if (usage === undefined) {
      unscheduled.push({ task, reason: 'invalid' });
      return;
    }
    const placed = placements[task.id];
    const start = inWeek(placed, days, sessions)
      ? placed
      : inWeek(task.at, days, sessions)
        ? task.at
        : undefined;
    if (!start) {
      stack.push(task);
      return;
    }
    const startIndex = slotIndex(start, sessions);
    const isPlaced = start === placed;
    const pieces = fillFrom(board, startIndex, usage, !isPlaced);
    if (!pieces) {
      unscheduled.push({ task, reason: 'no-room' });
      return;
    }
    commit(board, pieces);
    toParts(task, pieces, isPlaced ? 'placed' : 'booked');
  });

  stack.forEach((task) => {
    if (options.mode === 'manual') {
      unscheduled.push({ task, reason: 'stack' });
      return;
    }
    const usage = normalizeUsage(task.usage) as number;
    const pieces =
      usage <= board.limit ? fitWhole(board, usage) : fillFrom(board, board.nowIndex, usage, false);
    if (!pieces) {
      unscheduled.push({ task, reason: 'no-room' });
      return;
    }
    commit(board, pieces);
    toParts(task, pieces, 'auto');
  });

  const order = new Map(tasks.map((task, index) => [task.id, index]));
  parts.sort(
    (a, b) =>
      slotIndex(a, sessions) - slotIndex(b, sessions) ||
      (order.get(a.task.id) ?? 0) - (order.get(b.task.id) ?? 0)
  );
  unscheduled.sort((a, b) => (order.get(a.task.id) ?? 0) - (order.get(b.task.id) ?? 0));

  return { parts, unscheduled, used: board.used, counts: board.counts };
}

export type ScheduledDropCheck = 'ok' | 'past' | 'full' | 'no-room';

/** Whether a task can be placed by hand in a session: the session is not over, has a free place, at least `minPiece` (or the whole task) of room, and the rest fits after it */
export function checkScheduledDrop(
  tasks: ScheduledTask[],
  taskId: string,
  to: ScheduledSlot,
  options: PlanWeekOptions
): ScheduledDropCheck {
  const task = tasks.find((item) => item.id === taskId);
  const usage = task ? normalizeUsage(task.usage) : undefined;
  if (!task || usage === undefined || !inWeek(to, options.days, options.sessions)) {
    return 'no-room';
  }
  const board = emptyBoard(options);
  const index = slotIndex(to, options.sessions);
  if (index < board.nowIndex) {
    return 'past';
  }
  const others = tasks.filter((item) => item.id !== taskId);
  const rest = { ...options.placements };
  delete rest[taskId];
  const plan = planWeek(others, { ...options, mode: 'manual', placements: rest });
  if (plan.counts[index] >= board.capacity) {
    return 'full';
  }
  const free = board.limit - plan.used[index];
  if (free < Math.min(board.minPiece, usage)) {
    return 'full';
  }
  const fill = fillFrom(
    { ...board, used: [...plan.used], counts: [...plan.counts] },
    index,
    usage,
    false
  );
  return fill && fill[0]?.index === index ? 'ok' : 'no-room';
}

export function moveSlot(
  slot: ScheduledSlot,
  key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown',
  days: number,
  sessions: number
): ScheduledSlot {
  const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max - 1);
  switch (key) {
    case 'ArrowLeft':
      return { ...slot, day: clamp(slot.day - 1, days) };
    case 'ArrowRight':
      return { ...slot, day: clamp(slot.day + 1, days) };
    case 'ArrowUp':
      return { ...slot, session: clamp(slot.session - 1, sessions) };
    default:
      return { ...slot, session: clamp(slot.session + 1, sessions) };
  }
}

export function normalizeDays(days: (string | ScheduledDay)[] | undefined): ScheduledDay[] {
  if (!days || days.length === 0) {
    return DEFAULT_SCHEDULED_DAYS;
  }
  return days.map((day) => (typeof day === 'string' ? { name: day } : day));
}

export function collectAgents(tasks: ScheduledTask[], agents?: ScheduledAgent[]): ScheduledAgent[] {
  if (agents) {
    return agents;
  }
  const seen = new Map<string, ScheduledAgent>();
  tasks.forEach((task) => {
    if (task.agent && !seen.has(task.agent)) {
      seen.set(task.agent, { name: task.agent, icon: task.icon });
    }
  });
  return [...seen.values()];
}

export function formatShare(usage: number, limit: number): string {
  const share = (usage / limit) * 100;
  return `${Math.round(share)}%`;
}

export interface ScheduledRunsLabels {
  /** Heading, `This week` */
  title: string;
  /** Total next to the mode switch, `11 tasks` */
  total: (count: number) => string;
  /** Accessible name of the agent toggles */
  agents: string;
  /** Accessible name of the Auto / Manual switch */
  mode: string;
  /** Auto option */
  auto: string;
  /** Manual option */
  manual: string;
  /** Heading of the stack */
  stack: string;
  /** Stack without tasks */
  stackEmpty: string;
  /** Mark of a task that does not fit this week */
  noRoom: string;
  /** Mark of a task without a usable usage */
  invalid: string;
  /** Day head and session in text, `Tue 27, 12:00` */
  slot: (day: string, session: string) => string;
  /** Accessible name of a session, `Tue 27, 12:00 · 40% booked` */
  cell: (slot: string, share: string) => string;
  /** Usage tag of a card, `40%` */
  share: (share: string) => string;
  /** Number of a piece of a split task, `1/2` */
  part: (part: number, parts: number) => string;
  /** Accessible name of a card */
  card: (
    title: string,
    share: string,
    agent: string | undefined,
    part: string | undefined
  ) => string;
  /** Hint of a card that can move */
  hint: string;
  /** Hint of a card in a past session */
  hintPast: string;
  /** Details: agent row */
  agent: string;
  /** Details: session row */
  session: string;
  /** Details: sessions of a split task */
  sessions: string;
  /** Details: usage row */
  needs: string;
  /** Details: usage value, `40% of a session` */
  needsValue: (share: string) => string;
  /** Details: hint under the rows */
  detailsHint: string;
  /** Details: hint of a past card */
  detailsHintPast: string;
  /** Button that picks a card up */
  move: string;
  /** Button on a session while a card is held */
  moveHere: (slot: string) => string;
  /** Button that puts a held card back */
  cancel: string;
  /** Live: card picked up */
  pickedUp: (title: string, slot: string) => string;
  /** Chip on the aimed session that can't take the held card, `Over`, `Full`, `No room` */
  blocked: (reason: 'past' | 'full' | 'no-room') => string;
  /** Live: aimed at a session that takes the card */
  aimOk: (slot: string) => string;
  /** Live: aimed at a session that does not, with the reason */
  aimBlocked: (slot: string, reason: 'past' | 'full' | 'no-room') => string;
  /** Live: card dropped */
  dropped: (title: string, slot: string) => string;
  /** Live: card put back */
  cancelled: (title: string) => string;
  /** Live: the stack was sorted in */
  sorted: (count: number) => string;
  /** Mark of the session running now, for screen readers */
  now: string;
  /** Title of the board without tasks */
  emptyTitle: string;
  /** Text under the title of the board without tasks */
  emptyDescription: string;
  /** Accessible name while the board loads */
  loading: string;
}

export type ScheduledRunsLabelOverrides = Partial<ScheduledRunsLabels>;

const AIM_REASONS = {
  past: 'already over',
  full: 'no free place',
  'no-room': 'not enough room',
} as const;

const BLOCKED_CHIPS = {
  past: 'Over',
  full: 'Full',
  'no-room': 'No room',
} as const;

export const DEFAULT_SCHEDULED_RUNS_LABELS: ScheduledRunsLabels = {
  title: 'This week',
  total: (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
  agents: "Show one agent's tasks",
  mode: 'Scheduling',
  auto: 'Auto',
  manual: 'Manual',
  stack: 'To schedule',
  stackEmpty: "Everything's scheduled",
  noRoom: 'No room this week',
  invalid: "Can't be scheduled",
  slot: (day, session) => `${day}, ${session}`,
  cell: (slot, share) => `${slot} · ${share} booked`,
  share: (share) => share,
  part: (part, parts) => `${part}/${parts}`,
  card: (title, share, agent, part) =>
    [title, part, `${share} of a session`, agent].filter(Boolean).join(', '),
  hint: 'Enter shows details, Space picks it up to move',
  hintPast: 'Enter shows details; past sessions can’t move',
  agent: 'Agent',
  session: 'Session',
  sessions: 'Sessions',
  needs: 'Needs',
  needsValue: (share) => `${share} of a session`,
  detailsHint: 'Move it, or press Space on the card',
  detailsHintPast: 'This session is over',
  move: 'Move',
  moveHere: (slot) => `Move here: ${slot}`,
  cancel: 'Cancel',
  pickedUp: (title, slot) =>
    `Picked up ${title}. Arrow keys choose a session, Space drops it, Escape cancels. ${slot}.`,
  blocked: (reason) => BLOCKED_CHIPS[reason],
  aimOk: (slot) => `${slot} – room to drop`,
  aimBlocked: (slot, reason) => `${slot} – ${AIM_REASONS[reason]}`,
  dropped: (title, slot) => `Moved ${title} to ${slot}`,
  cancelled: (title) => `${title} put back`,
  sorted: (count) =>
    count === 0 ? 'Nothing to sort in' : `Sorted in ${count} ${count === 1 ? 'task' : 'tasks'}`,
  now: 'Now',
  emptyTitle: 'Nothing planned yet',
  emptyDescription: 'Tasks you queue for your agents show up here and get sorted into sessions.',
  loading: 'Loading the week',
};

export function mergeScheduledRunsLabels(
  overrides?: ScheduledRunsLabelOverrides
): ScheduledRunsLabels {
  return { ...DEFAULT_SCHEDULED_RUNS_LABELS, ...overrides };
}
