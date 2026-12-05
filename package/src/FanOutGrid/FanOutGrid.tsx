import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  EmptyState,
  Paper,
  Popover,
  Skeleton,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import { IconArrowsSplit2, IconLayoutGrid, IconRefresh } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { formatDuration } from '../utils/format-elapsed';
import { cx } from '../utils/cx';
import {
  DEFAULT_FAN_OUT_GRID_LABELS,
  FAN_OUT_LEGEND_ORDER,
  defaultFormatFanOutCost,
  formatRemaining,
  getFanOutStatusLabel,
  getFanOutUiStatus,
  getProgressStep,
  getTaskDuration,
  summarizeFanOut,
  type FanOutGridLabels,
  type FanOutTask,
  type FanOutTaskStatus,
} from './fan-out-grid';
import classes from './FanOutGrid.module.css';

export interface FanOutGridProps {
  /** Every task of the job, one cell each, in the order the cells should show; pass them all again whenever one changes */
  tasks: FanOutTask[];
  /** What the whole job does, next to the title, for example `Enrich 240 leads` */
  job?: React.ReactNode;
  /** Heading of the grid, `labels.title` (`Fan-out`) by default */
  title?: React.ReactNode;
  /** Mark before the title, a 16px icon; split arrows by default */
  icon?: React.ReactNode;
  /** Workers that run at once; the time left is worked out from it, the running and retrying tasks by default */
  workers?: number;
  /** Clock in the same units as `startedAt`, for the running time in the details and a finer time left */
  now?: number | Date;
  /** Formats every cost, US dollars by default */
  formatCost?: (amount: number) => string;
  /** Controlled id of the pinned task whose details stay open; `null` for none */
  selectedId?: string | null;
  /** Id of the task pinned at first in uncontrolled mode */
  defaultSelectedId?: string | null;
  /** Called when a task is pinned with a click, Enter or Space, and with `null` when it is let go */
  onSelect?: (task: FanOutTask | null) => void;
  /** Controlled status the legend shows alone, the other cells fade; `null` shows every status */
  filter?: FanOutTaskStatus | null;
  /** Status shown alone at first in uncontrolled mode */
  defaultFilter?: FanOutTaskStatus | null;
  /** Called when a legend key is pressed, with `null` when it is pressed again */
  onFilterChange?: (filter: FanOutTaskStatus | null) => void;
  /** Shows `Retry failed` while tasks have failed and gets their ids */
  onRetryFailed?: (ids: string[]) => void;
  /** Shows a placeholder grid while the tasks load */
  loading?: boolean;
  /** Message shown instead of the grid when the tasks could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<FanOutGridLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

interface CellBox {
  index: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

function cellAt(grid: HTMLElement | null, index: number): HTMLElement | null {
  const cell = grid?.children[index];
  return cell instanceof HTMLElement && cell.hasAttribute('data-fan-out-cell') ? cell : null;
}

function measureCell(grid: HTMLElement | null, index: number): CellBox | null {
  const cell = cellAt(grid, index);
  if (!cell) {
    return null;
  }
  return {
    index,
    left: cell.offsetLeft,
    top: cell.offsetTop,
    width: cell.offsetWidth,
    height: cell.offsetHeight,
  };
}

function sameBox(a: CellBox | null, b: CellBox | null) {
  return (
    a === b ||
    (a !== null &&
      b !== null &&
      a.index === b.index &&
      a.left === b.left &&
      a.top === b.top &&
      a.width === b.width &&
      a.height === b.height)
  );
}

function countColumns(grid: HTMLElement | null, total: number): number {
  const first = cellAt(grid, 0);
  if (!grid || !first) {
    return Math.max(1, total);
  }
  let columns = 0;
  while (columns < total && cellAt(grid, columns)?.offsetTop === first.offsetTop) {
    columns += 1;
  }
  return Math.max(1, columns);
}

const TOUCH_REACH = 20;

function nearestCell(grid: HTMLElement | null, x: number, y: number): number | null {
  if (!grid) {
    return null;
  }
  let nearest: number | null = null;
  let nearestDistance = TOUCH_REACH * TOUCH_REACH;
  for (let index = 0; index < grid.children.length; index += 1) {
    const cell = grid.children[index];
    if (!cell.hasAttribute('data-fan-out-cell')) {
      continue;
    }
    const box = cell.getBoundingClientRect();
    const dx = Math.max(box.left - x, 0, x - box.right);
    const dy = Math.max(box.top - y, 0, y - box.bottom);
    const distance = dx * dx + dy * dy;
    if (nearest === null ? distance <= nearestDistance : distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function isFinished(status: FanOutTaskStatus) {
  return status === 'completed' || status === 'failed';
}

function isFocusVisible(element: HTMLElement) {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

type Baseline = Map<string, FanOutTaskStatus | null>;

function takeBaseline(tasks: FanOutTask[]): Baseline {
  return new Map(tasks.map((task) => [task.id, task.status]));
}

function updateBaseline(current: Baseline | null, tasks: FanOutTask[]): Baseline {
  if (current === null || !tasks.some((task) => current.has(task.id))) {
    return takeBaseline(tasks);
  }
  let next: Baseline | null = null;
  for (const task of tasks) {
    const status = current.get(task.id);
    if (status !== undefined && status !== null && status !== task.status) {
      next ??= new Map(current);
      next.set(task.id, null);
    }
  }
  return next ?? current;
}

function cellFromEvent(event: React.SyntheticEvent): number | null {
  const target =
    event.target instanceof Element ? event.target.closest('[data-fan-out-cell]') : null;
  const index = target?.getAttribute('data-index');
  return index == null ? null : Number(index);
}

/** One job fanned out to many workers: a grid of cells that fill in as tasks run, retry, finish or fail, with progress, cost and time left above it and a legend that filters below */
export const FanOutGrid = memo(function FanOutGrid({
  tasks,
  job,
  title,
  icon,
  workers,
  now,
  formatCost = defaultFormatFanOutCost,
  selectedId: selectedIdProp,
  defaultSelectedId,
  onSelect,
  filter: filterProp,
  defaultFilter,
  onFilterChange,
  onRetryFailed,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: FanOutGridProps) {
  const labels = { ...DEFAULT_FAN_OUT_GRID_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const detailsId = `${baseId}-details`;
  const gridRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useUncontrolled<string | null>({
    value: selectedIdProp,
    defaultValue: defaultSelectedId,
    finalValue: null,
  });
  const [filter, setFilter] = useUncontrolled<FanOutTaskStatus | null>({
    value: filterProp,
    defaultValue: defaultFilter,
    finalValue: null,
    onChange: (value) => onFilterChange?.(value ?? null),
  });
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [keyboard, setKeyboard] = useState(false);
  const [anchor, setAnchor] = useState<CellBox | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const lastStep = useRef<string | null>(null);
  const scrub = useRef<{ start: number | null; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const ready = !loading && !error && tasks.length > 0;
  const [baseline, setBaseline] = useState<Baseline | null>(() =>
    ready ? takeBaseline(tasks) : null
  );

  const summary = useMemo(() => summarizeFanOut(tasks, { workers, now }), [tasks, workers, now]);
  const done = summary.counts.completed;
  const failed = summary.counts.failed;
  const cost = summary.cost === undefined ? undefined : formatCost(summary.cost);
  const pinnedIndex = selectedId == null ? -1 : tasks.findIndex((task) => task.id === selectedId);
  const activeIndex = Math.min(cursor, tasks.length - 1);
  const shownIndex = !ready
    ? null
    : hoverIndex !== null && hoverIndex < tasks.length
      ? hoverIndex
      : keyboard
        ? activeIndex
        : pinnedIndex >= 0
          ? pinnedIndex
          : null;
  const shownTask = shownIndex === null ? undefined : tasks[shownIndex];
  const opened = shownTask !== undefined && anchor !== null && anchor.index === shownIndex;

  useIsomorphicEffect(() => {
    if (ready) {
      setBaseline((current) => updateBaseline(current, tasks));
    }
  }, [ready, tasks]);

  useIsomorphicEffect(() => {
    const grid = gridRef.current;
    const update = () => {
      const next = shownIndex === null ? null : measureCell(gridRef.current, shownIndex);
      setAnchor((current) => (sameBox(current, next) ? current : next));
    };
    update();
    if (!grid || shownIndex === null || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(update);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [shownIndex, tasks]);

  const step = summary.finished ? 'finished' : `step-${getProgressStep(done, summary.total)}`;
  const stepMessage = summary.finished
    ? labels.announceFinished(done, failed, cost)
    : labels.announceProgress(done, summary.total, failed);
  useEffect(() => {
    if (!ready) {
      return;
    }
    if (lastStep.current === null || lastStep.current === step) {
      lastStep.current = step;
      return;
    }
    lastStep.current = step;
    setAnnouncement(stepMessage);
  }, [step, ready, stepMessage]);

  const pin = (index: number, toggle = true) => {
    const task = tasks[index];
    if (!task) {
      return;
    }
    const next = toggle && task.id === selectedId ? null : task.id;
    if (next === selectedId) {
      return;
    }
    setSelectedId(next);
    onSelect?.(next === null ? null : task);
  };

  const release = () => {
    setKeyboard(false);
    if (selectedId != null) {
      setSelectedId(null);
      onSelect?.(null);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const last = tasks.length - 1;
    const columns = countColumns(gridRef.current, tasks.length);
    const from = keyboard ? activeIndex : pinnedIndex >= 0 ? pinnedIndex : 0;
    let next: number | undefined;
    switch (event.key) {
      case 'ArrowRight':
        next = keyboard ? Math.min(last, from + 1) : from;
        break;
      case 'ArrowLeft':
        next = keyboard ? Math.max(0, from - 1) : from;
        break;
      case 'ArrowDown':
        next = keyboard && from + columns <= last ? from + columns : from;
        break;
      case 'ArrowUp':
        next = keyboard && from - columns >= 0 ? from - columns : from;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        setCursor(from);
        setKeyboard(true);
        pin(from);
        return;
      case 'Escape':
        if (keyboard || selectedId != null) {
          event.preventDefault();
          release();
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    setHoverIndex(null);
    setCursor(next);
    setKeyboard(true);
  };

  const renderSummary = () => {
    if (!ready) {
      return null;
    }
    const time = summary.finished
      ? summary.elapsed === undefined
        ? undefined
        : labels.finishedIn(formatDuration(summary.elapsed))
      : summary.remaining === undefined
        ? undefined
        : labels.timeLeft(formatRemaining(summary.remaining));
    return (
      <span className={classes.summary}>
        <span className={classes.progress}>
          <span aria-hidden>
            <span className={classes.strong}>{done}</span>
            {' / '}
            {summary.total}
          </span>
          <VisuallyHidden>{labels.progress(done, summary.total)}</VisuallyHidden>
        </span>
        {cost && (
          <span className={classes.cost}>
            <VisuallyHidden>{`${labels.totalCost} `}</VisuallyHidden>
            <span className={classes.strong}>{cost}</span>
          </span>
        )}
        {time && (
          <span className={classes.time} data-finished={summary.finished || undefined}>
            {time}
          </span>
        )}
      </span>
    );
  };

  const renderDetails = (task: FanOutTask) => {
    const duration = getTaskDuration(task, now);
    const meta = [
      task.worker,
      duration === undefined ? undefined : formatDuration(duration),
      task.cost === undefined ? undefined : formatCost(task.cost),
      task.attempts !== undefined && task.attempts >= 2 ? labels.attempt(task.attempts) : undefined,
    ].filter((part): part is string => Boolean(part));
    return (
      <span className={classes.details}>
        <span className={classes.detailsHead}>
          <span className={classes.detailsTitle} dir="auto">
            {task.title}
          </span>
          <StatusBadge
            size="xs"
            withIcon={false}
            status={getFanOutUiStatus(task.status)}
            label={getFanOutStatusLabel(task.status, labels)}
            className={classes.detailsStatus}
          />
        </span>
        {meta.length > 0 && (
          <span className={classes.detailsMeta}>
            {meta.map((part, index) => (
              <React.Fragment key={index}>
                {index > 0 && (
                  <span className={classes.separator} aria-hidden>
                    {' · '}
                  </span>
                )}
                {part}
              </React.Fragment>
            ))}
          </span>
        )}
        {task.error ? (
          <span className={classes.detailsError} dir="auto">
            {task.error}
          </span>
        ) : (
          task.result && (
            <span className={classes.detailsResult} dir="auto">
              {task.result}
            </span>
          )
        )}
      </span>
    );
  };

  const renderGrid = () => (
    <Popover
      opened={opened}
      position="bottom"
      offset={6}
      withRoles={false}
      trapFocus={false}
      returnFocus={false}
      closeOnEscape={false}
      closeOnClickOutside={false}
    >
      <div
        ref={gridRef}
        className={classes.grid}
        role="listbox"
        tabIndex={0}
        aria-label={labels.grid(tasks.length)}
        aria-activedescendant={keyboard ? `${baseId}-cell-${activeIndex}` : undefined}
        aria-describedby={opened ? detailsId : undefined}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          if (event.target === event.currentTarget && isFocusVisible(event.currentTarget)) {
            setHoverIndex(null);
            setCursor(pinnedIndex >= 0 ? pinnedIndex : 0);
            setKeyboard(true);
          }
        }}
        onBlur={() => setKeyboard(false)}
        onPointerDown={(event) => {
          skipClick.current = false;
          if (event.pointerType === 'mouse') {
            return;
          }
          const index = nearestCell(gridRef.current, event.clientX, event.clientY);
          scrub.current = { start: index, moved: false };
          setKeyboard(false);
          setHoverIndex(index);
        }}
        onPointerMove={(event) => {
          if (event.pointerType !== 'mouse') {
            if (!scrub.current) {
              return;
            }
            const index = nearestCell(gridRef.current, event.clientX, event.clientY);
            if (index !== null && index !== scrub.current.start) {
              scrub.current.moved = true;
            }
            if (index !== null && index !== hoverIndex) {
              setHoverIndex(index);
            }
            return;
          }
          const index = cellFromEvent(event);
          if (index !== hoverIndex) {
            setHoverIndex(index);
          }
        }}
        onPointerUp={(event) => {
          const current = scrub.current;
          if (event.pointerType === 'mouse' || !current) {
            return;
          }
          scrub.current = null;
          skipClick.current = true;
          const index = nearestCell(gridRef.current, event.clientX, event.clientY) ?? hoverIndex;
          setHoverIndex(null);
          if (index !== null) {
            setCursor(index);
            pin(index, !current.moved);
          }
        }}
        onPointerCancel={() => {
          scrub.current = null;
          setHoverIndex(null);
        }}
        onPointerLeave={() => {
          if (!scrub.current) {
            setHoverIndex(null);
          }
        }}
        onClick={(event) => {
          if (skipClick.current) {
            skipClick.current = false;
            return;
          }
          const index = cellFromEvent(event);
          if (index !== null) {
            setCursor(index);
            pin(index);
          }
        }}
      >
        {tasks.map((task, index) => (
          <span
            key={task.id}
            id={`${baseId}-cell-${index}`}
            role="option"
            aria-label={`${task.title}, ${getFanOutStatusLabel(task.status, labels)}`}
            aria-selected={index === pinnedIndex}
            className={classes.cell}
            data-fan-out-cell
            data-index={index}
            data-status={task.status}
            data-active={index === shownIndex || undefined}
            data-pinned={index === pinnedIndex || undefined}
            data-dim={(filter !== null && filter !== task.status) || undefined}
            data-settled={
              (isFinished(task.status) && baseline?.get(task.id) === task.status) || undefined
            }
            style={{ '--fan-out-i': index } as React.CSSProperties}
          />
        ))}
        {anchor && (
          <Popover.Target>
            <span
              key={`${anchor.index}-${anchor.left}-${anchor.top}`}
              className={classes.anchor}
              style={{
                left: anchor.left,
                top: anchor.top,
                width: anchor.width,
                height: anchor.height,
              }}
              aria-hidden
            />
          </Popover.Target>
        )}
      </div>
      <Popover.Dropdown
        id={detailsId}
        role="tooltip"
        className={classes.dropdown}
        data-pinned={(shownIndex !== null && shownIndex === pinnedIndex) || undefined}
      >
        {shownTask && renderDetails(shownTask)}
      </Popover.Dropdown>
    </Popover>
  );

  const renderFoot = () => {
    const keys = FAN_OUT_LEGEND_ORDER.filter(
      (status) => summary.counts[status] > 0 || status === filter
    );
    const retry = onRetryFailed && failed > 0;
    if (keys.length === 0 && !retry) {
      return null;
    }
    return (
      <div className={classes.foot}>
        {keys.length > 0 && (
          <div className={classes.legend} role="group" aria-label={labels.legend}>
            {keys.map((status) => (
              <UnstyledButton
                key={status}
                className={classes.key}
                data-status={status}
                data-off={(filter !== null && filter !== status) || undefined}
                aria-pressed={filter === status}
                onClick={() => setFilter(filter === status ? null : status)}
              >
                <span className={classes.swatch} data-status={status} aria-hidden />
                <span className={classes.count}>{summary.counts[status]}</span>
                <span>{labels[status]}</span>
              </UnstyledButton>
            ))}
          </div>
        )}
        {retry && (
          <Button
            variant="subtle"
            color="red"
            size="compact-xs"
            className={classes.retry}
            leftSection={<IconRefresh size={14} className={classes.retryIcon} />}
            onClick={() => onRetryFailed(summary.failedIds)}
          >
            {labels.retryFailed}
          </Button>
        )}
      </div>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <Paper
          variant="card"
          className={classes.panel}
          aria-busy
          aria-label={labels.loading}
          role="group"
        >
          <Skeleton className={classes.skeleton} />
        </Paper>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (tasks.length === 0) {
      return (
        <Paper variant="card" className={classes.panel}>
          <EmptyState
            className={classes.empty}
            icon={<IconLayoutGrid />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </Paper>
      );
    }
    return (
      <Paper variant="card" className={classes.panel}>
        {renderGrid()}
        {renderFoot()}
      </Paper>
    );
  };

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <div className={classes.header}>
        <span className={classes.mark} aria-hidden>
          {icon ?? <IconArrowsSplit2 size={16} />}
        </span>
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {job && (
          <span
            className={classes.job}
            dir="auto"
            title={typeof job === 'string' ? job : undefined}
          >
            {job}
          </span>
        )}
        {renderSummary()}
      </div>
      {renderBody()}
      <VisuallyHidden aria-live="polite" role="status">
        {announcement}
      </VisuallyHidden>
    </Box>
  );
});
