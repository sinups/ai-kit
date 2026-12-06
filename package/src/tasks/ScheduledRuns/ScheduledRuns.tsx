import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Divider,
  EmptyState,
  Popover,
  Progress,
  SegmentedControl,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import {
  IconAlertTriangle,
  IconCalendarTime,
  IconHandMove,
  IconSparkles,
} from '@tabler/icons-react';
import { ErrorMessage } from '../../ErrorMessage/ErrorMessage';
import { cx } from '../../utils/cx';
import {
  checkScheduledDrop,
  collectAgents,
  DEFAULT_SCHEDULED_CAPACITY,
  DEFAULT_SCHEDULED_LIMIT,
  DEFAULT_SCHEDULED_MIN_PIECE,
  DEFAULT_SCHEDULED_SESSIONS,
  formatShare,
  mergeScheduledRunsLabels,
  moveSlot,
  normalizeDays,
  planWeek,
  slotIndex,
  type ScheduledAgent,
  type ScheduledDay,
  type ScheduledDropCheck,
  type ScheduledPart,
  type ScheduledRunsLabelOverrides,
  type ScheduledRunsMode,
  type ScheduledRunsUnscheduled,
  type ScheduledSlot,
  type ScheduledTask,
} from './scheduled-runs';
import classes from './ScheduledRuns.module.css';

export interface ScheduledRunsProps {
  /** Tasks to plan; booked ones carry `at`, the rest wait in the stack and are sorted in, in this order */
  tasks: ScheduledTask[];
  /** Day columns, `Mon`–`Wed` by default; three read best, more scroll sideways when narrow */
  days?: (string | ScheduledDay)[];
  /** Session rows: when each session starts, `["07:00", "12:00", "17:00"]` by default */
  sessions?: string[];
  /** Session running now; earlier ones are dimmed and take nothing new, `{ day: 0, session: 0 }` by default */
  now?: ScheduledSlot;
  /** What one session can take, in the unit of `usage`, `100` by default */
  limit?: number;
  /** Smallest piece a split leaves in a session, `15` by default */
  minPiece?: number;
  /** Cards one session holds, `2` by default */
  capacity?: number;
  /** Agents in the header as toggles that fade the other agents' tasks; every task's agent by default */
  agents?: ScheduledAgent[];
  /** Agent whose tasks stay in focus while the others fade, `null` for none; controlled */
  activeAgent?: string | null;
  /** Initial picked agent when uncontrolled, `null` by default */
  defaultActiveAgent?: string | null;
  /** Called when the person picks an agent or clears the pick */
  onActiveAgentChange?: (agent: string | null) => void;
  /** Auto sorts the stack in, Manual leaves it on the stack; controlled */
  mode?: ScheduledRunsMode;
  /** Initial mode when uncontrolled, `auto` by default */
  defaultMode?: ScheduledRunsMode;
  /** Called when the person switches Auto / Manual */
  onModeChange?: (mode: ScheduledRunsMode) => void;
  /** Sessions where tasks were placed by hand, by task id; controlled, wins over `at` */
  placements?: Record<string, ScheduledSlot>;
  /** Initial hand placements when uncontrolled */
  defaultPlacements?: Record<string, ScheduledSlot>;
  /** Called with every hand placement after a task is placed or moved */
  onPlacementsChange?: (placements: Record<string, ScheduledSlot>) => void;
  /** Called after a task was placed or moved by hand, with the session and the pieces it was split into */
  onPlace?: (task: ScheduledTask, to: ScheduledSlot, parts: ScheduledPart[]) => void;
  /** Called with the whole plan whenever it changes, on mount too – every piece in the week and every task left in the stack */
  onPlanChange?: (parts: ScheduledPart[], unscheduled: ScheduledRunsUnscheduled[]) => void;
  /** Heading, `labels.title` by default */
  title?: React.ReactNode;
  /** Quiet note next to the heading, for example `5-hour sessions` */
  note?: React.ReactNode;
  /** Shows a placeholder week while the tasks load */
  loading?: boolean;
  /** Message shown instead of the week when the tasks could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: ScheduledRunsLabelOverrides;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Held = {
  taskId: string;
  origin: string;
  aim: ScheduledSlot | null;
  via: 'keyboard' | 'pointer' | 'drag';
};

type CardEntry = {
  key: string;
  task: ScheduledTask;
  part?: ScheduledPart;
  reason?: ScheduledRunsUnscheduled['reason'];
};

const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const MAX_STATS = 3;
const SKELETON_CELLS = 9;
const DETAILS_WIDTH = 264;

const MARK_VARS = () => ({ root: { '--ti-size': 'var(--sr-mark)' } });

const DEFAULT_NOW: ScheduledSlot = { day: 0, session: 0 };

const sameSlot = (a: ScheduledSlot | null | undefined, b: ScheduledSlot | null | undefined) =>
  !!a && !!b && a.day === b.day && a.session === b.session;

/** A week of agent sessions with a usage limit each: tasks packed into sessions, big ones split, the rest waiting in a stack; Auto sorts the stack in, Manual leaves it to the person, and cards move by keyboard, buttons or drag */
export const ScheduledRuns = memo(function ScheduledRuns({
  tasks,
  days: daysProp,
  sessions = DEFAULT_SCHEDULED_SESSIONS,
  now: nowProp = DEFAULT_NOW,
  limit = DEFAULT_SCHEDULED_LIMIT,
  minPiece = DEFAULT_SCHEDULED_MIN_PIECE,
  capacity = DEFAULT_SCHEDULED_CAPACITY,
  agents: agentsProp,
  activeAgent: activeAgentProp,
  defaultActiveAgent = null,
  onActiveAgentChange,
  mode: modeProp,
  defaultMode = 'auto',
  onModeChange,
  placements: placementsProp,
  defaultPlacements,
  onPlacementsChange,
  onPlace,
  onPlanChange,
  title,
  note,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ScheduledRunsProps) {
  const labels = mergeScheduledRunsLabels(labelsProp);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const stackId = `${baseId}-stack`;
  const hintId = `${baseId}-hint`;
  const hintPastId = `${baseId}-hint-past`;
  const daysKey = JSON.stringify(daysProp ?? null);
  const days = useMemo(() => {
    const parsed = JSON.parse(daysKey) as ScheduledRunsProps['days'] | null;
    return normalizeDays(parsed ?? undefined);
  }, [daysKey]);
  const now = useMemo(
    () => ({ day: nowProp.day, session: nowProp.session }),
    [nowProp.day, nowProp.session]
  );
  const [mode, setMode] = useUncontrolled<ScheduledRunsMode>({
    value: modeProp,
    defaultValue: defaultMode,
    finalValue: 'auto',
    onChange: onModeChange,
  });
  const [placements, setPlacements] = useUncontrolled<Record<string, ScheduledSlot>>({
    value: placementsProp,
    defaultValue: defaultPlacements,
    finalValue: {},
    onChange: onPlacementsChange,
  });
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const [activeAgent, setActiveAgent] = useUncontrolled<string | null>({
    value: activeAgentProp,
    defaultValue: defaultActiveAgent,
    finalValue: null,
    onChange: onActiveAgentChange,
  });
  const [announcement, setAnnouncement] = useState('');
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const rootRef = useRef<HTMLElement>(null);
  const pendingFocus = useRef<{ taskId: string; slot?: ScheduledSlot; key?: string } | null>(null);
  const seenKeys = useRef<Set<string> | null>(null);
  const planSignature = useRef<string | null>(null);

  const planOptions = useMemo(
    () => ({
      days: days.length,
      sessions: sessions.length,
      now,
      limit,
      minPiece,
      capacity,
      mode,
      placements,
    }),
    [days.length, sessions.length, now, limit, minPiece, capacity, mode, placements]
  );
  const plan = useMemo(() => planWeek(tasks, planOptions), [tasks, planOptions]);
  const agents = useMemo(() => collectAgents(tasks, agentsProp), [tasks, agentsProp]);
  const nowIndex = slotIndex(now, sessions.length);
  const effectiveLimit = limit > 0 ? limit : DEFAULT_SCHEDULED_LIMIT;

  const heldTask = held ? tasks.find((task) => task.id === held.taskId) : undefined;
  const heldId = held?.taskId;
  const checks = useMemo(() => {
    if (!heldId) {
      return null;
    }
    const map = new Map<number, ScheduledDropCheck>();
    for (let day = 0; day < planOptions.days; day += 1) {
      for (let session = 0; session < planOptions.sessions; session += 1) {
        map.set(
          slotIndex({ day, session }, planOptions.sessions),
          checkScheduledDrop(tasks, heldId, { day, session }, planOptions)
        );
      }
    }
    return map;
  }, [heldId, tasks, planOptions]);

  const ready = !loading && !error && tasks.length > 0;
  const partKey = (part: ScheduledPart) => `${part.task.id}:${part.day}-${part.session}`;
  const currentKeys = new Set(plan.parts.map(partKey));
  const entering = new Map<string, number>();
  if (seenKeys.current) {
    plan.parts.forEach((part) => {
      const key = partKey(part);
      if (!seenKeys.current?.has(key)) {
        entering.set(key, entering.size);
      }
    });
  }

  useEffect(() => {
    if (ready) {
      seenKeys.current = currentKeys;
    }
  });

  useEffect(() => {
    if (!ready || !onPlanChange) {
      return;
    }
    const signature = JSON.stringify([
      plan.parts.map((part) => [
        part.task.id,
        part.day,
        part.session,
        part.usage,
        part.part,
        part.parts,
      ]),
      plan.unscheduled.map((item) => [item.task.id, item.reason]),
    ]);
    if (signature !== planSignature.current) {
      planSignature.current = signature;
      onPlanChange(plan.parts, plan.unscheduled);
    }
  }, [plan, ready, onPlanChange]);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) {
      return;
    }
    pendingFocus.current = null;
    const key =
      target.key ??
      (target.slot ? `${target.taskId}:${target.slot.day}-${target.slot.session}` : undefined);
    const element = (key && cardRefs.current.get(key)) || cardRefs.current.get(target.taskId);
    element?.focus();
  });

  useEffect(() => {
    if (!held || held.via === 'keyboard') {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const dayLabel = (day: ScheduledDay) =>
    day.date !== undefined ? `${day.name} ${day.date}` : day.name;
  const slotLabel = (slot: ScheduledSlot) =>
    labels.slot(dayLabel(days[slot.day] ?? { name: '' }), sessions[slot.session] ?? '');
  const share = (usage: number) => formatShare(usage, effectiveLimit);

  const checkAt = (slot: ScheduledSlot): ScheduledDropCheck =>
    checks?.get(slotIndex(slot, sessions.length)) ?? 'no-room';

  const announceAim = (slot: ScheduledSlot) => {
    const result = checkAt(slot);
    setAnnouncement(
      result === 'ok' ? labels.aimOk(slotLabel(slot)) : labels.aimBlocked(slotLabel(slot), result)
    );
  };

  const pickUp = (entry: CardEntry, via: Held['via']) => {
    const start: ScheduledSlot = entry.part
      ? { day: entry.part.day, session: entry.part.session }
      : { day: now.day, session: now.session };
    setOpenKey(null);
    setHeld({
      taskId: entry.task.id,
      origin: entry.key,
      aim: via === 'keyboard' ? start : null,
      via,
    });
    setAnnouncement(labels.pickedUp(entry.task.title, slotLabel(start)));
  };

  function cancel(refocus = true) {
    if (!held) {
      return;
    }
    if (heldTask) {
      setAnnouncement(labels.cancelled(heldTask.title));
    }
    if (refocus) {
      pendingFocus.current = { taskId: held.taskId, key: held.origin };
    }
    setHeld(null);
  }

  const drop = (to: ScheduledSlot) => {
    if (!held || !heldTask) {
      return;
    }
    const result = checkAt(to);
    if (result !== 'ok') {
      setAnnouncement(labels.aimBlocked(slotLabel(to), result));
      return;
    }
    const next = { ...placements, [held.taskId]: to };
    const nextPlan = planWeek(tasks, { ...planOptions, placements: next });
    setPlacements(next);
    setHeld(null);
    pendingFocus.current = { taskId: held.taskId, slot: to };
    setAnnouncement(labels.dropped(heldTask.title, slotLabel(to)));
    onPlace?.(
      heldTask,
      to,
      nextPlan.parts.filter((part) => part.task.id === held.taskId)
    );
  };

  const changeMode = (value: string) => {
    const nextMode = value === 'manual' ? 'manual' : 'auto';
    if (nextMode === mode) {
      return;
    }
    setMode(nextMode);
    if (nextMode === 'auto') {
      const nextPlan = planWeek(tasks, { ...planOptions, mode: 'auto' });
      setAnnouncement(
        labels.sorted(
          new Set(nextPlan.parts.filter((p) => p.source === 'auto').map((p) => p.task.id)).size
        )
      );
    }
  };

  const onCardKeyDown = (event: React.KeyboardEvent, entry: CardEntry, movable: boolean) => {
    const holding = held?.via === 'keyboard' && held.taskId === entry.task.id;
    if (holding && held) {
      if (ARROWS.has(event.key)) {
        event.preventDefault();
        const aim = moveSlot(
          held.aim ?? now,
          event.key as 'ArrowLeft',
          days.length,
          sessions.length
        );
        setHeld({ ...held, aim });
        announceAim(aim);
        return;
      }
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (held.aim) {
          drop(held.aim);
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        cancel();
        return;
      }
      if (event.key === 'Tab') {
        cancel(false);
      }
      return;
    }
    if (event.key === ' ') {
      event.preventDefault();
      if (movable) {
        pickUp(entry, 'keyboard');
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      setOpenKey(openKey === entry.key ? null : entry.key);
      return;
    }
    if (event.key === 'Escape' && openKey === entry.key) {
      event.preventDefault();
      setOpenKey(null);
    }
  };

  const renderStat = (stat: NonNullable<ScheduledTask['stats']>[number], index: number) => (
    <span key={index} className={classes.stat} title={`${stat.label}: ${stat.value}`}>
      {stat.icon && (
        <span className={classes.statIcon} aria-hidden>
          {stat.icon}
        </span>
      )}
      <span className={classes.statValue}>{stat.value}</span>
    </span>
  );

  const renderDetails = (entry: CardEntry, movable: boolean) => {
    const { task, part } = entry;
    const pieces = plan.parts.filter((item) => item.task.id === task.id);
    return (
      <div className={classes.details}>
        <div className={classes.detailsHead}>
          <ThemeIcon variant="tile" vars={MARK_VARS} className={classes.mark} aria-hidden>
            {task.icon ?? <IconSparkles />}
          </ThemeIcon>
          <span className={classes.detailsTitle} dir="auto">
            {task.title}
          </span>
        </div>
        {task.description && (
          <p className={classes.detailsText} dir="auto">
            {task.description}
          </p>
        )}
        <Divider />
        <dl className={classes.rows}>
          {task.agent && (
            <div className={classes.rowItem}>
              <dt>{labels.agent}</dt>
              <dd>{task.agent}</dd>
            </div>
          )}
          {pieces.length > 0 && (
            <div className={classes.rowItem}>
              <dt>{pieces.length > 1 ? labels.sessions : labels.session}</dt>
              <dd>
                {pieces
                  .map((piece) =>
                    pieces.length > 1
                      ? `${slotLabel(piece)} (${share(piece.usage)})`
                      : slotLabel(piece)
                  )
                  .join('; ')}
              </dd>
            </div>
          )}
          {task.stats?.map((stat, index) => (
            <div key={index} className={classes.rowItem}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
          <div className={classes.rowItem}>
            <dt>{labels.needs}</dt>
            <dd>{labels.needsValue(share(part?.usage ?? task.usage))}</dd>
          </div>
        </dl>
        <div className={classes.detailsFoot}>
          <span className={classes.detailsHint}>
            {movable ? labels.detailsHint : labels.detailsHintPast}
          </span>
          {movable && (
            <Button
              size="xs"
              variant="default"
              className={classes.move}
              leftSection={<IconHandMove size={14} />}
              onClick={() => {
                pickUp(entry, 'pointer');
                pendingFocus.current = null;
              }}
            >
              {labels.move}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderCard = (entry: CardEntry) => {
    const { task, part, reason, key } = entry;
    const past = !!part && slotIndex(part, sessions.length) < nowIndex;
    const movable = !past && reason !== 'invalid';
    const isHeld = held?.taskId === task.id;
    const usage = part?.usage ?? task.usage;
    const partText = part && part.parts > 1 ? labels.part(part.part, part.parts) : undefined;
    const enter = entering.get(key);
    const reasonText =
      reason === 'no-room' ? labels.noRoom : reason === 'invalid' ? labels.invalid : undefined;
    const name = [
      labels.card(task.title, reason === 'invalid' ? '' : share(usage), task.agent, partText),
      reasonText,
    ]
      .filter(Boolean)
      .join(', ');
    const meta = [task.agent, task.description].filter(Boolean).join(' · ');
    return (
      <li key={key} className={classes.slot}>
        <Popover
          opened={openKey === key}
          onChange={(opened) => !opened && setOpenKey(null)}
          position="bottom-start"
          width={DETAILS_WIDTH}
          returnFocus
        >
          <Popover.Target>
            <UnstyledButton
              ref={(node: HTMLButtonElement | null) => {
                if (node) {
                  cardRefs.current.set(key, node);
                } else {
                  cardRefs.current.delete(key);
                }
              }}
              className={classes.card}
              aria-label={name}
              aria-describedby={movable ? hintId : hintPastId}
              aria-pressed={isHeld && held?.via === 'keyboard' ? true : undefined}
              data-task={task.id}
              data-past={past || undefined}
              data-held={isHeld || undefined}
              data-dim={(activeAgent && task.agent !== activeAgent) || undefined}
              data-enter={enter !== undefined || undefined}
              data-reason={reason}
              style={enter !== undefined ? ({ '--i': enter } as React.CSSProperties) : undefined}
              draggable={movable && !held}
              onDragStart={(event: React.DragEvent) => {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', task.id);
                pickUp(entry, 'drag');
              }}
              onDragEnd={() => held?.via === 'drag' && setHeld(null)}
              onClick={() => {
                if (held) {
                  if (isHeld) {
                    cancel();
                  }
                  return;
                }
                setOpenKey(openKey === key ? null : key);
              }}
              onKeyDown={(event: React.KeyboardEvent) => onCardKeyDown(event, entry, movable)}
            >
              <span className={classes.top}>
                <ThemeIcon variant="tile" vars={MARK_VARS} className={classes.mark} aria-hidden>
                  {task.icon ?? <IconSparkles />}
                </ThemeIcon>
                <span className={classes.cardTitle} title={task.title} dir="auto">
                  {task.title}
                </span>
                {partText && <span className={classes.part}>{partText}</span>}
              </span>
              {meta && (
                <span className={classes.meta} dir="auto">
                  {meta}
                </span>
              )}
              <span className={classes.stats}>
                {!!task.stats?.length && (
                  <span className={classes.statList}>
                    {task.stats.slice(0, MAX_STATS).map(renderStat)}
                  </span>
                )}
                {reasonText ? (
                  <span className={classes.reason} title={reasonText}>
                    <IconAlertTriangle size={12} className={classes.reasonIcon} aria-hidden />
                    <span className={classes.reasonText}>{reasonText}</span>
                  </span>
                ) : (
                  <Badge size="xs" variant="light" color="gray" className={classes.share}>
                    {labels.share(share(usage))}
                  </Badge>
                )}
              </span>
            </UnstyledButton>
          </Popover.Target>
          <Popover.Dropdown className={classes.dropdown}>
            {renderDetails(entry, movable)}
          </Popover.Dropdown>
        </Popover>
      </li>
    );
  };

  const renderCell = (day: number, session: number) => {
    const slot = { day, session };
    const index = slotIndex(slot, sessions.length);
    const past = index < nowIndex;
    const parts = plan.parts.filter((part) => part.day === day && part.session === session);
    const used = plan.used[index] ?? 0;
    const label = labels.cell(slotLabel(slot), share(used));
    const check = checks?.get(index);
    const aimed = held && sameSlot(held.aim, slot);
    const showNow = nowIndex > 0 && day === now.day && session === now.session;
    return (
      <div
        key={day}
        role="cell"
        className={classes.cell}
        data-past={past || undefined}
        data-blocked={(held && check !== 'ok') || undefined}
        data-target={(aimed && check === 'ok') || undefined}
        data-aim={aimed || undefined}
        data-droppable={(held && held.via !== 'keyboard' && check === 'ok') || undefined}
      >
        {showNow && (
          <span className={classes.now}>
            <VisuallyHidden>{labels.now}</VisuallyHidden>
          </span>
        )}
        <ul className={classes.chips} aria-label={label}>
          {parts.map((part) => renderCard({ key: partKey(part), task: part.task, part }))}
        </ul>
        {aimed && check && check !== 'ok' && (
          <span className={classes.aimReason} aria-hidden>
            <span className={classes.aimChip}>{labels.blocked(check)}</span>
          </span>
        )}
        {held && held.via !== 'keyboard' && check === 'ok' && (
          <UnstyledButton
            className={classes.dropHere}
            aria-label={labels.moveHere(slotLabel(slot))}
            data-drop-index={index}
            onClick={() => drop(slot)}
            onDragOver={(event) => {
              if (held.via === 'drag') {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                if (!sameSlot(held.aim, slot)) {
                  setHeld({ ...held, aim: slot });
                }
              }
            }}
            onDragLeave={() => {
              if (held.via === 'drag' && sameSlot(held.aim, slot)) {
                setHeld({ ...held, aim: null });
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              drop(slot);
            }}
          />
        )}
        <Progress
          className={classes.meter}
          value={Math.min(100, (used / effectiveLimit) * 100)}
          color="var(--sr-meter)"
          size="var(--sr-meter-size)"
          aria-hidden
        />
      </div>
    );
  };

  useEffect(() => {
    if (held?.via === 'pointer') {
      const first = rootRef.current?.querySelector<HTMLButtonElement>('[data-drop-index]');
      first?.focus();
    }
  }, [held?.via, held?.taskId]);

  const renderBoard = () => (
    <div className={classes.board}>
      <section className={classes.stack} aria-labelledby={stackId}>
        <header className={classes.stackHead}>
          <span id={stackId}>{labels.stack}</span>
          <Badge size="xs" variant="light" color="gray" className={classes.count}>
            {plan.unscheduled.length}
          </Badge>
        </header>
        {plan.unscheduled.length > 0 ? (
          <ul className={classes.stackList}>
            {plan.unscheduled.map((item) =>
              renderCard({
                key: item.task.id,
                task: item.task,
                reason: item.reason === 'stack' ? undefined : item.reason,
              })
            )}
          </ul>
        ) : (
          <p className={classes.stackEmpty}>{labels.stackEmpty}</p>
        )}
      </section>
      <div className={classes.scroll}>
        <div
          role="table"
          className={classes.week}
          aria-labelledby={titleId}
          style={{ '--sr-days': days.length } as React.CSSProperties}
        >
          <div role="row" className={classes.row}>
            <span role="columnheader">
              <VisuallyHidden>{labels.session}</VisuallyHidden>
            </span>
            {days.map((day, index) => (
              <span
                key={index}
                role="columnheader"
                className={classes.day}
                data-today={index === now.day || undefined}
              >
                <span className={classes.dayName}>{day.name}</span>
                {day.date !== undefined && <span className={classes.dayDate}>{day.date}</span>}
              </span>
            ))}
          </div>
          {sessions.map((time, session) => (
            <div key={session} role="row" className={classes.row}>
              <span role="rowheader" className={classes.time}>
                {time}
              </span>
              {days.map((_, day) => renderCell(day, session))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.skeleton} role="status" aria-busy aria-label={labels.loading}>
          <Skeleton className={classes.skeletonStack} />
          <div className={classes.skeletonWeek}>
            {Array.from({ length: SKELETON_CELLS }, (_, index) => (
              <Skeleton key={index} className={classes.skeletonCell} />
            ))}
          </div>
        </div>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (tasks.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconCalendarTime />}
          title={labels.emptyTitle}
          description={labels.emptyDescription}
        />
      );
    }
    return renderBoard();
  };

  return (
    <section
      ref={rootRef}
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      data-holding={held ? held.via : undefined}
    >
      <div className={classes.bar}>
        <div className={classes.heading}>
          <span id={titleId} className={classes.title}>
            {title ?? labels.title}
          </span>
          {note && <span className={classes.note}>{note}</span>}
        </div>
        {ready && (
          <div className={classes.tools}>
            {held && held.via === 'pointer' && (
              <Button size="xs" variant="default" onClick={() => cancel()}>
                {labels.cancel}
              </Button>
            )}
            {agents.length > 1 && (
              <div role="group" aria-label={labels.agents} className={classes.crew}>
                {agents.map((agent) => {
                  const active = activeAgent === agent.name;
                  return (
                    <UnstyledButton
                      key={agent.name}
                      className={classes.agent}
                      aria-pressed={active}
                      aria-label={agent.name}
                      title={agent.name}
                      data-active={active || undefined}
                      onClick={() => setActiveAgent(active ? null : agent.name)}
                    >
                      <ThemeIcon variant="tile" className={classes.agentTile} aria-hidden>
                        {agent.icon ?? (
                          <span className={classes.initial}>{agent.name.slice(0, 1)}</span>
                        )}
                      </ThemeIcon>
                      <span className={classes.agentName} aria-hidden>
                        <span className={classes.agentNameInner}>{agent.name}</span>
                      </span>
                    </UnstyledButton>
                  );
                })}
              </div>
            )}
            <span className={classes.total}>{labels.total(tasks.length)}</span>
            <SegmentedControl
              size="xs"
              variant="tray"
              value={mode}
              onChange={changeMode}
              aria-label={labels.mode}
              data={[
                {
                  value: 'auto',
                  label: (
                    <span className={classes.modeLabel}>
                      <IconSparkles size={12} aria-hidden />
                      {labels.auto}
                    </span>
                  ),
                },
                { value: 'manual', label: labels.manual },
              ]}
            />
          </div>
        )}
      </div>
      {renderBody()}
      <VisuallyHidden id={hintId}>{labels.hint}</VisuallyHidden>
      <VisuallyHidden id={hintPastId}>{labels.hintPast}</VisuallyHidden>
      <VisuallyHidden role="status" aria-live="polite">
        {announcement}
      </VisuallyHidden>
    </section>
  );
});

ScheduledRuns.displayName = 'ScheduledRuns';
