import React, { memo, useEffect, useId, useRef, useState } from 'react';
import {
  Badge,
  Divider,
  EmptyState,
  Kbd,
  Paper,
  Skeleton,
  Switch,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconGripVertical, IconRobot, IconSparkles } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { Spinner } from '../Spinner/Spinner';
import { useNow } from '../tasks/use-now';
import { cx } from '../utils/cx';
import {
  DEFAULT_DELEGATE_BOARD_LABELS,
  getBusyUntil,
  getFreeFirstAgent,
  getHandoff,
  getQueuesCost,
  groupDelegateTasks,
  moveDelegateTask,
  type DelegateAgent,
  type DelegateBoardLabels,
  type DelegateMode,
  type DelegateSuggestion,
  type DelegateTask,
  type DelegateTaskTool,
} from './delegate-board';
import classes from './DelegateBoard.module.css';

export interface DelegateBoardProps {
  /** Agents in the order they show; number keys 1–9 follow this order */
  agents: DelegateAgent[];
  /** Controlled tasks: the ones without an agent sit in Unassigned, the rest in the queue of their agent in array order, the first one running. Update them in `onAssign` */
  tasks?: DelegateTask[];
  /** Tasks at mount when `tasks` is not given; the board then moves them itself */
  defaultTasks?: DelegateTask[];
  /** Called for every hand-off, controlled or not: a drop, a keyboard pick, a number key or Auto; `null` puts the task back to Unassigned */
  onAssign?: (taskId: string, agentId: string | null, task: DelegateTask) => void;
  /** Controlled mode: `auto` hands every unassigned task to the agent that is free first, `manual` waits for a person */
  mode?: DelegateMode;
  /** Mode at mount when `mode` is not given; `manual` by default */
  defaultMode?: DelegateMode;
  /** Called when the Auto switch is turned on or off */
  onModeChange?: (mode: DelegateMode) => void;
  /** Ms between two hand-offs in Auto mode, so each one can be followed; `1000` by default */
  autoInterval?: number;
  /** Proposed hand-off: the agent lights up with its new Busy until time and the task is marked */
  suggestion?: DelegateSuggestion | null;
  /** The clock in ms for the Busy until times; without it the board reads the time every 15 seconds */
  now?: number;
  /** Chips shown in a queue before the rest fold into a `+N` chip with a tooltip; `3` by default */
  maxVisibleQueue?: number;
  /** Tasks and queued chips can also be dragged with the mouse; `true` by default */
  draggable?: boolean;
  /** Heading; `labels.title`, `Delegate`, by default */
  title?: React.ReactNode;
  /** Shows placeholders while tasks and agents load */
  loading?: boolean;
  /** Message shown instead of the board when it could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels and formatters */
  labels?: Partial<DelegateBoardLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const UNASSIGNED = '';
const NUMBER_KEYS = 9;

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-delegate-board-tile-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-delegate-board-tile-radius, var(--ae-tile-radius))',
  },
});

function initial(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}

function modelName(agent: DelegateAgent) {
  return agent.model ? [agent.model.name, agent.model.version].filter(Boolean).join(' ') : '';
}

function ToolMarks({ tools }: { tools?: DelegateTaskTool[] }) {
  const marks = (tools ?? []).filter((tool) => tool.icon);
  if (marks.length === 0) {
    return null;
  }
  return (
    <span className={classes.tools} aria-hidden>
      {marks.map((tool) => (
        <span key={tool.name} className={classes.tool} title={tool.name}>
          {tool.icon}
        </span>
      ))}
    </span>
  );
}

/** Board that hands unassigned tasks to agents: each agent previews its new Busy until time, and Auto hands every task to whoever is free first */
export const DelegateBoard = memo(function DelegateBoard({
  agents,
  tasks: tasksProp,
  defaultTasks,
  onAssign,
  mode: modeProp,
  defaultMode = 'manual',
  onModeChange,
  autoInterval = 1000,
  suggestion,
  now: nowProp,
  maxVisibleQueue = 3,
  draggable = true,
  title,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: DelegateBoardProps) {
  const labels = { ...DEFAULT_DELEGATE_BOARD_LABELS, ...labelsProp };
  const id = useId();
  const titleId = `${id}-title`;
  const howId = `${id}-how`;
  const pileId = `${id}-pile`;
  const agentsId = `${id}-agents`;
  const ready = !loading && !error;
  const clock = useNow(nowProp === undefined && ready, 15_000);
  const now = nowProp ?? clock;

  const [innerTasks, setInnerTasks] = useState<DelegateTask[]>(() => defaultTasks ?? []);
  const controlled = tasksProp !== undefined;
  const tasks = tasksProp ?? innerTasks;

  const [mode, setMode] = useUncontrolled<DelegateMode>({
    value: modeProp,
    defaultValue: defaultMode,
    finalValue: 'manual',
    onChange: onModeChange,
  });
  const auto = mode === 'auto';

  const [pickedId, setPickedId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const items = useRef(new Map<string, HTMLElement>());
  const drops = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ kind: 'item' | 'drop'; id: string } | null>(null);

  const { queues, unassigned } = groupDelegateTasks(agents, tasks);
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const ownerOf = (taskId: string) => {
    const owner = byId.get(taskId)?.agentId;
    return owner && queues.has(owner) ? owner : null;
  };

  const activeId = pickedId ?? dragId;
  const activeTask = activeId ? byId.get(activeId) : undefined;
  const lit =
    activeTask && targetId !== null
      ? { taskId: activeTask.id, agentId: targetId }
      : !activeTask && suggestion && byId.has(suggestion.taskId) && queues.has(suggestion.agentId)
        ? suggestion
        : null;

  const targetsFor = (taskId: string) => {
    const owner = ownerOf(taskId);
    const ids = agents
      .filter((agent) => agent.available !== false && agent.id !== owner)
      .map((agent) => agent.id);
    return owner === null ? ids : [...ids, UNASSIGNED];
  };

  const assign = (taskId: string, agentId: string | null) => {
    const task = byId.get(taskId);
    if (!task || (task.agentId ?? null) === agentId) {
      return;
    }
    const agent = agents.find((item) => item.id === agentId);
    setAnnouncement(
      agent
        ? labels.announceAssigned(task.title, agent.name)
        : labels.announceUnassigned(task.title)
    );
    if (!controlled) {
      setInnerTasks((current) => moveDelegateTask(current, taskId, agentId));
    }
    onAssign?.(taskId, agentId, task);
  };

  const settle = (taskId: string, agentId: string | null) => {
    const fromPile = ownerOf(taskId) === null;
    const next = fromPile
      ? unassigned[unassigned.findIndex((task) => task.id === taskId) + 1]
      : undefined;
    const stay = unassigned.find((task) => task.id !== taskId);
    pendingFocus.current = { kind: 'item', id: fromPile ? ((next ?? stay)?.id ?? taskId) : taskId };
    assign(taskId, agentId);
    setPickedId(null);
    setDragId(null);
    setTargetId(null);
  };

  const pick = (taskId: string) => {
    const task = byId.get(taskId);
    if (!task) {
      return;
    }
    if (pickedId === taskId) {
      cancel();
      return;
    }
    const targets = targetsFor(taskId);
    const preferred =
      suggestion?.taskId === taskId && targets.includes(suggestion.agentId)
        ? suggestion.agentId
        : getFreeFirstAgent(
            agents.filter((agent) => targets.includes(agent.id)),
            queues,
            now
          )?.id;
    const first = preferred ?? targets[0];
    setPickedId(taskId);
    setTargetId(first ?? null);
    setAnnouncement(labels.announcePicked(task.title));
    if (first !== undefined) {
      pendingFocus.current = { kind: 'drop', id: first };
    }
  };

  const cancel = () => {
    if (pickedId === null) {
      return;
    }
    const task = byId.get(pickedId);
    pendingFocus.current = { kind: 'item', id: pickedId };
    if (task) {
      setAnnouncement(labels.announceCancelled(task.title));
    }
    setPickedId(null);
    setTargetId(null);
  };

  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) {
      return;
    }
    pendingFocus.current = null;
    const node =
      pending.kind === 'drop' ? drops.current.get(pending.id) : items.current.get(pending.id);
    node?.focus();
  });

  useEffect(() => {
    if (pickedId !== null && !byId.has(pickedId)) {
      setPickedId(null);
      setTargetId(null);
    }
  });

  const latest = useRef({ agents, queues, unassigned, now, assign });
  latest.current = { agents, queues, unassigned, now, assign };
  const assignmentKey = tasks.map((task) => `${task.id}:${task.agentId ?? ''}`).join('|');
  const agentKey = agents.map((agent) => `${agent.id}:${agent.available !== false}`).join('|');
  const handing = pickedId !== null || dragId !== null;

  useEffect(() => {
    if (!auto || !ready || handing) {
      return;
    }
    const timer = window.setTimeout(() => {
      const state = latest.current;
      const next = state.unassigned[0];
      const agent = next ? getFreeFirstAgent(state.agents, state.queues, state.now) : undefined;
      if (next && agent) {
        state.assign(next.id, agent.id);
      }
    }, autoInterval);
    return () => window.clearTimeout(timer);
  }, [auto, ready, handing, autoInterval, assignmentKey, agentKey]);

  const itemRef = (taskId: string) => (node: HTMLElement | null) => {
    if (node) {
      items.current.set(taskId, node);
    } else {
      items.current.delete(taskId);
    }
  };

  const dropRef = (key: string) => (node: HTMLButtonElement | null) => {
    if (node) {
      drops.current.set(key, node);
    } else {
      drops.current.delete(key);
    }
  };

  const onItemKey = (event: React.KeyboardEvent, taskId: string) => {
    if (event.key === 'Escape' && pickedId !== null) {
      event.preventDefault();
      cancel();
      return;
    }
    if (!/^[1-9]$/.test(event.key) || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const agent = agents[Number(event.key) - 1];
    if (agent && targetsFor(taskId).includes(agent.id)) {
      event.preventDefault();
      settle(taskId, agent.id);
    }
  };

  const onDropKey = (event: React.KeyboardEvent, key: string) => {
    if (!pickedId) {
      return;
    }
    const targets = targetsFor(pickedId);
    const index = targets.indexOf(key);
    let next: string | undefined;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = targets[Math.min(targets.length - 1, index + 1)];
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = targets[Math.max(0, index - 1)];
    } else if (event.key === 'Home') {
      next = targets[0];
    } else if (event.key === 'End') {
      next = targets[targets.length - 1];
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
      return;
    } else if (event.key === 'Tab') {
      cancel();
      return;
    }
    if (next !== undefined) {
      event.preventDefault();
      setTargetId(next);
      drops.current.get(next)?.focus();
    }
  };

  const dragProps = (taskId: string) =>
    draggable
      ? {
          draggable: true,
          onDragStart: (event: React.DragEvent) => {
            event.dataTransfer?.setData('text/plain', taskId);
            if (event.dataTransfer) {
              event.dataTransfer.effectAllowed = 'move';
            }
            setPickedId(null);
            setTargetId(null);
            setDragId(taskId);
          },
          onDragEnd: () => {
            setDragId(null);
            setTargetId(null);
          },
        }
      : {};

  const dropZoneProps = (key: string) => {
    const accepts = dragId !== null && targetsFor(dragId).includes(key);
    return accepts
      ? {
          'data-accepts': true,
          onDragOver: (event: React.DragEvent) => {
            event.preventDefault();
            if (event.dataTransfer) {
              event.dataTransfer.dropEffect = 'move';
            }
            if (targetId !== key) {
              setTargetId(key);
            }
          },
          onDragLeave: (event: React.DragEvent) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setTargetId((current) => (current === key ? null : current));
            }
          },
          onDrop: (event: React.DragEvent) => {
            event.preventDefault();
            settle(dragId, key === UNASSIGNED ? null : key);
          },
        }
      : {};
  };

  const onRootBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (pickedId !== null && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setPickedId(null);
      setTargetId(null);
    }
  };

  const previewText = (agent: DelegateAgent, task: DelegateTask) => {
    const handoff = getHandoff(agent, queues.get(agent.id) ?? [], task, now);
    const time = labels.preview(handoff.added, labels.time(handoff.until, now));
    const cost =
      handoff.cost === undefined ? undefined : labels.addedCost(labels.cost(handoff.cost));
    return { time, cost };
  };

  const renderTask = (task: DelegateTask) => {
    const picked = pickedId === task.id;
    return (
      <li key={task.id} className={classes.taskItem}>
        <UnstyledButton
          ref={itemRef(task.id)}
          className={classes.task}
          data-picked={picked || undefined}
          data-dragged={dragId === task.id || undefined}
          data-suggested={(lit?.taskId === task.id && !picked) || undefined}
          aria-describedby={howId}
          aria-pressed={picked}
          onClick={() => pick(task.id)}
          onKeyDown={(event: React.KeyboardEvent) => onItemKey(event, task.id)}
          {...dragProps(task.id)}
        >
          <IconGripVertical className={classes.grip} aria-hidden />
          <span className={classes.taskMain}>
            <span className={classes.taskTitle} title={task.title} dir="auto">
              {task.title}
            </span>
            <span className={classes.taskMeta}>
              <ToolMarks tools={task.tools} />
              <span>{labels.estimate(task.estimate)}</span>
            </span>
          </span>
        </UnstyledButton>
      </li>
    );
  };

  const renderChip = (task: DelegateTask, running: boolean) => {
    if (running) {
      return (
        <li key={task.id} className={classes.chipItem}>
          <span
            className={classes.chip}
            data-running
            title={`${task.title} · ${labels.estimate(task.estimate)}`}
          >
            <Spinner size={12} className={classes.spinner} />
            <VisuallyHidden component="span">{labels.running}: </VisuallyHidden>
            <span className={classes.chipTitle} dir="auto">
              {task.title}
            </span>
          </span>
        </li>
      );
    }
    return (
      <li key={task.id} className={classes.chipItem}>
        <UnstyledButton
          ref={itemRef(task.id)}
          className={classes.chip}
          data-picked={pickedId === task.id || undefined}
          data-dragged={dragId === task.id || undefined}
          title={`${task.title} · ${labels.estimate(task.estimate)}`}
          aria-describedby={howId}
          aria-pressed={pickedId === task.id}
          onClick={() => pick(task.id)}
          onKeyDown={(event: React.KeyboardEvent) => onItemKey(event, task.id)}
          {...dragProps(task.id)}
        >
          <ToolMarks tools={task.tools} />
          <span className={classes.chipTitle} dir="auto">
            {task.title}
          </span>
        </UnstyledButton>
      </li>
    );
  };

  const renderLoad = (agent: DelegateAgent, queue: DelegateTask[]) => {
    const previewTask = lit?.agentId === agent.id ? byId.get(lit.taskId) : undefined;
    if (previewTask && agent.available !== false) {
      const { time, cost } = previewText(agent, previewTask);
      return (
        <span key={`preview-${time}`} className={classes.load}>
          {cost && <span className={classes.price}>{cost}</span>}
          <Badge size="xs" variant="default" className={classes.previewTag}>
            {time}
          </Badge>
        </span>
      );
    }
    const text =
      agent.available === false
        ? labels.offline
        : queue.length === 0
          ? labels.free
          : labels.busyUntil(labels.time(getBusyUntil(agent, queue, now), now));
    return (
      <span key={`load-${text}`} className={classes.load}>
        <StatusBadge
          size="xs"
          withIcon={false}
          status={agent.available === false ? 'disabled' : queue.length === 0 ? 'success' : 'idle'}
          label={text}
          className={classes.tag}
        />
      </span>
    );
  };

  const renderAgent = (agent: DelegateAgent, index: number) => {
    const queue = queues.get(agent.id) ?? [];
    const visible = queue.slice(0, Math.max(1, maxVisibleQueue));
    const hidden = queue.slice(visible.length);
    const model = modelName(agent);
    const offline = agent.available === false;
    const droppable = pickedId !== null && targetsFor(pickedId).includes(agent.id);
    const glyph = agent.avatar ?? agent.model?.icon;
    let dropLabel = '';
    if (droppable && activeTask) {
      const { time, cost } = previewText(agent, activeTask);
      dropLabel = labels.handTo(
        activeTask.title,
        agent.name,
        [time, cost].filter(Boolean).join(', ')
      );
    }
    return (
      <li
        key={agent.id}
        className={classes.agent}
        data-target={lit?.agentId === agent.id || undefined}
        data-offline={offline || undefined}
        {...dropZoneProps(agent.id)}
      >
        <ThemeIcon variant="tile" className={classes.avatar} vars={TILE_VARS} aria-hidden>
          {glyph ? (
            <span className={classes.glyph}>{glyph}</span>
          ) : (
            <span className={classes.letter}>{initial(agent.name)}</span>
          )}
        </ThemeIcon>
        <span className={classes.who}>
          <span className={classes.nameLine}>
            <span className={classes.name} title={agent.name} dir="auto">
              {agent.name}
            </span>
            {index < NUMBER_KEYS && !offline && (
              <Kbd size="xs" className={classes.key} aria-hidden>
                {index + 1}
              </Kbd>
            )}
          </span>
          {(model || agent.rate !== undefined) && (
            <span className={classes.model}>
              {model && (
                <span className={classes.modelName} title={model} dir="auto">
                  {model}
                </span>
              )}
              {agent.rate !== undefined && (
                <span className={classes.rate}>{labels.rate(labels.cost(agent.rate))}</span>
              )}
            </span>
          )}
        </span>
        {renderLoad(agent, queue)}
        {queue.length > 0 && (
          <ul className={classes.queue} aria-label={labels.queue(agent.name)}>
            {visible.map((task, position) => renderChip(task, position === 0))}
            {hidden.length > 0 && (
              <li className={classes.chipItem}>
                <Tooltip
                  label={hidden.map((task) => task.title).join(' · ')}
                  multiline
                  maw={280}
                  events={{ hover: true, focus: true, touch: true }}
                >
                  <UnstyledButton
                    className={classes.chip}
                    data-more
                    aria-label={`${labels.more(hidden.length)}: ${hidden
                      .map((task) => task.title)
                      .join(', ')}`}
                  >
                    {labels.more(hidden.length)}
                  </UnstyledButton>
                </Tooltip>
              </li>
            )}
          </ul>
        )}
        {droppable && (
          <UnstyledButton
            ref={dropRef(agent.id)}
            className={classes.drop}
            aria-label={dropLabel}
            onFocus={() => setTargetId(agent.id)}
            onMouseEnter={() => setTargetId(agent.id)}
            onKeyDown={(event: React.KeyboardEvent) => onDropKey(event, agent.id)}
            onClick={() => pickedId && settle(pickedId, agent.id)}
          />
        )}
      </li>
    );
  };

  const renderLoading = () => (
    <div className={classes.body} aria-busy role="status" aria-label={labels.loading}>
      <div className={classes.pile}>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className={classes.skeletonTask} />
        ))}
      </div>
      <div className={classes.agents}>
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className={classes.skeletonAgent} />
        ))}
      </div>
    </div>
  );

  const spend = getQueuesCost(agents, queues);
  const canPutBack = pickedId !== null && targetsFor(pickedId).includes(UNASSIGNED);

  const renderBoard = () => (
    <div className={classes.body}>
      <section
        className={classes.pile}
        aria-labelledby={pileId}
        data-target={targetId === UNASSIGNED && activeTask ? true : undefined}
        {...dropZoneProps(UNASSIGNED)}
      >
        <div id={pileId} className={classes.head}>
          {labels.unassigned}
          <Badge size="xs" className={classes.count}>
            {unassigned.length}
          </Badge>
        </div>
        {unassigned.length === 0 ? (
          <p className={classes.nothing}>{labels.allHandedOut}</p>
        ) : (
          <ul className={classes.tasks}>{unassigned.map(renderTask)}</ul>
        )}
        {canPutBack && activeTask && (
          <UnstyledButton
            ref={dropRef(UNASSIGNED)}
            className={classes.drop}
            aria-label={labels.putBack(activeTask.title)}
            onFocus={() => setTargetId(UNASSIGNED)}
            onMouseEnter={() => setTargetId(UNASSIGNED)}
            onKeyDown={(event: React.KeyboardEvent) => onDropKey(event, UNASSIGNED)}
            onClick={() => pickedId && settle(pickedId, null)}
          />
        )}
      </section>
      <section className={classes.agents} aria-labelledby={agentsId}>
        <div id={agentsId} className={classes.head}>
          {labels.agents}
          {spend !== undefined && agents.length > 0 && (
            <span key={labels.cost(spend)} className={classes.spend}>
              {labels.inQueues(labels.cost(spend))}
            </span>
          )}
        </div>
        {agents.length === 0 ? (
          <EmptyState
            className={classes.empty}
            icon={<IconRobot />}
            title={labels.noAgents}
            description={labels.noAgentsDescription}
          />
        ) : (
          <ul className={classes.roster}>{agents.map(renderAgent)}</ul>
        )}
      </section>
    </div>
  );

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
      data-mode={mode}
      data-dragging={dragId !== null || undefined}
      data-picking={pickedId !== null || undefined}
      onBlur={onRootBlur}
    >
      <header className={classes.bar}>
        <IconSparkles size={16} className={classes.spark} aria-hidden />
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        <span className={classes.hint}>{auto ? labels.hintAuto : labels.hint}</span>
        {ready && (
          <Switch
            size="xs"
            label={labels.auto}
            labelPosition="left"
            checked={auto}
            onChange={(event) => setMode(event.currentTarget.checked ? 'auto' : 'manual')}
            className={classes.auto}
            classNames={{ label: classes.autoLabel }}
          />
        )}
      </header>
      <Divider />
      <VisuallyHidden component="span" id={howId}>
        {labels.howTo}
      </VisuallyHidden>
      <VisuallyHidden component="span" role="status">
        {announcement}
      </VisuallyHidden>
      {loading ? (
        renderLoading()
      ) : error ? (
        <div className={classes.notice}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      ) : (
        renderBoard()
      )}
    </Paper>
  );
});

DelegateBoard.displayName = 'DelegateBoard';
