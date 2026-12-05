import React, { memo, useId, useMemo, useRef, useState } from 'react';
import { Box, Paper, ScrollArea, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { useElementSize, usePrevious } from '@mantine/hooks';
import { cx } from '../../utils/cx';
import { formatCount } from '../../utils/format-count';
import { FileIcon } from '../DiffMeta';
import classes from './DiffTimeline.module.css';

export interface DiffEdit {
  /** Seconds since the run started */
  at: number;
  /** Path of the edited file, relative to the repository root */
  file: string;
  /** Lines added by this edit */
  added: number;
  /** Lines removed by this edit */
  removed: number;
  /** Changed lines of this edit, each starting with `+`, `-` or a space */
  diff?: string[];
  /** Binary file: it has no line counts */
  binary?: boolean;
}

export interface DiffTimelineAgent {
  /** Stable id, it picks the agent's pixel mark */
  id: string;
  /** Name shown in the header */
  name: string;
}

export interface DiffTimelineLabels {
  /** Status while live before the first edit */
  waiting: string;
  /** Prefix of the status while live, followed by the file */
  editing: string;
  /** Status when the run is not live */
  done: (edits: number, time: string) => string;
  /** Text after the totals */
  across: (files: number) => string;
  /** Legend and tip label of the added line */
  added: string;
  /** Legend and tip label of the removed line */
  removed: string;
  /** Legend label of the dashed net line */
  net: string;
  /** Count shown for a binary file */
  binary: string;
  /** Row shown in place of the files when a finished run changed nothing */
  none: string;
  /** Accessible name of the file list */
  files: string;
  /** Accessible name of the chart */
  chart: (agent: string) => string;
}

export const DEFAULT_DIFF_TIMELINE_LABELS: DiffTimelineLabels = {
  waiting: 'Waiting for the first edit',
  editing: 'Editing',
  done: (edits, time) => `Done · ${formatCount(edits, 'edit', 'edits')} in ${time}`,
  across: (files) => `across ${formatCount(files, 'file', 'files')}`,
  added: 'Added',
  removed: 'Removed',
  net: 'Net',
  binary: 'binary',
  none: 'No files changed',
  files: 'Files',
  chart: (agent) =>
    `${agent} – lines added and removed over time; use the arrow keys to step through the edits`,
};

export interface DiffTimelineProps {
  /** The agent that made the edits */
  agent: DiffTimelineAgent;
  /** Quiet text after the name, for example the pull request */
  context?: string;
  /** Every edit of the run; the scales come from all of them, so nothing rescales while the run plays */
  edits: DiffEdit[];
  /** Seconds since the run started, the last edit by default; later edits stay hidden */
  elapsed?: number;
  /** The agent is still writing: the mark twinkles, the line ends breathe and the status names the file */
  live?: boolean;
  /** Length of the time axis in seconds, the run rounded up to a minute by default */
  duration?: number;
  /** File rows shown before the list scrolls, `7` by default */
  maxRows?: number;
  /** Locale of the numbers, the locale of the runtime by default */
  locale?: string;
  /** Overrides of the default English labels */
  labels?: Partial<DiffTimelineLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const CHART_HEIGHT = 156;
const TIP_WIDTH = 232;
const TIP_GAP = 10;
const SAMPLE_STEP = 2;
const NICE_STEPS = [1, 2, 2.5, 5, 10];

const smoothstep = (value: number) => {
  const clamped = Math.min(Math.max(value, 0), 1);
  return clamped * clamped * (3 - 2 * clamped);
};

const toY = (value: number, max: number, min: number) =>
  Math.min(CHART_HEIGHT, Math.max(0, CHART_HEIGHT - ((value - min) / (max - min)) * CHART_HEIGHT));

function lineKind(line: string) {
  if (line.startsWith('+')) {
    return 'add';
  }
  if (line.startsWith('-')) {
    return 'del';
  }
  return undefined;
}

function editKind(edit: DiffEdit) {
  if (edit.binary && edit.added + edit.removed === 0) {
    return 'bin';
  }
  return edit.added === 0 && edit.removed > 0 ? 'del' : 'add';
}

function niceMax(value: number) {
  if (value <= 0) {
    return 4;
  }
  const raw = value / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = NICE_STEPS.find((nice) => nice * power >= raw) ?? 10;
  return step * power * 4;
}

export function cumulative(
  edits: DiffEdit[],
  time: number,
  kind: 'added' | 'removed',
  ramp: number
) {
  let sum = 0;
  for (const edit of edits) {
    if (edit.at - ramp > time) {
      break;
    }
    sum += edit[kind] * smoothstep((time - edit.at + ramp) / ramp);
  }
  return sum;
}

function minuteStep(duration: number) {
  const minutes = duration / 60;
  return [1, 2, 5, 10, 15, 30, 60].find((step) => minutes / step <= 6) ?? 60;
}

export function formatRunTime(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

function splitPath(path: string) {
  const index = path.lastIndexOf('/');
  return index === -1
    ? { directory: '', name: path }
    : { directory: path.slice(0, index + 1), name: path.slice(index + 1) };
}

function agentPattern(id: string) {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const cells = Array.from({ length: 9 }, (_, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const bit = row * 2 + (column === 1 ? 1 : 0);
    return ((hash >>> bit) & 1) === 1;
  });
  if (cells.filter(Boolean).length < 3) {
    [0, 4, 8].forEach((index) => {
      cells[index] = true;
    });
  }
  return cells;
}

function AgentMark({ id }: { id: string }) {
  const cells = useMemo(() => agentPattern(id), [id]);
  return (
    <svg className={classes.mark} viewBox="0 0 12 12" aria-hidden="true">
      {cells.map((on, index) => (
        <rect
          key={index}
          x={(index % 3) * 4 + 0.5}
          y={Math.floor(index / 3) * 4 + 0.5}
          width="3"
          height="3"
          rx="0.8"
          data-on={on || undefined}
          style={{
            animationDelay: `${((index % 3) + Math.floor(index / 3)) * 120}ms`,
          }}
        />
      ))}
    </svg>
  );
}

function focusVisible(element: HTMLElement) {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

function PathText({ path }: { path: string }) {
  const { directory, name } = splitPath(path);
  return (
    <>
      {directory && <span className={classes.dir}>{directory}</span>}
      <span className={classes.file}>{name}</span>
    </>
  );
}

interface FileRow {
  file: string;
  edits: { edit: DiffEdit; index: number }[];
  added: number;
  removed: number;
  binary: boolean;
}

export const DiffTimeline = memo(function DiffTimeline({
  agent,
  context,
  edits: editsProp,
  elapsed: elapsedProp,
  live = false,
  duration: durationProp,
  maxRows = 7,
  locale,
  labels: labelsProp,
  className,
  style,
}: DiffTimelineProps) {
  const labels = { ...DEFAULT_DIFF_TIMELINE_LABELS, ...labelsProp };
  const tipId = useId();
  const { ref: chartRef, width } = useElementSize();
  const [active, setActive] = useState<number | null>(null);
  const [pointerOpen, setPointerOpen] = useState(false);
  const [hoveredFile, setHoveredFile] = useState<string | null>(null);
  const [pinnedFile, setPinnedFile] = useState<string | null>(null);
  const [focusedFile, setFocusedFile] = useState<string | null>(null);
  const [listAtEnd, setListAtEnd] = useState(false);
  const listViewport = useRef<HTMLDivElement>(null);

  const edits = useMemo(() => [...editsProp].sort((a, b) => a.at - b.at), [editsProp]);
  const lastAt = edits.length ? edits[edits.length - 1].at : 0;
  const elapsed = elapsedProp ?? lastAt;
  const duration =
    durationProp !== undefined && Number.isFinite(durationProp) && durationProp > 0
      ? durationProp
      : Math.max(60, Math.ceil(lastAt / 60) * 60);
  const ramp = Math.min(6, duration * 0.025);

  const scale = useMemo(() => {
    let added = 0;
    let removed = 0;
    let lowestNet = 0;
    const byFile = new Map<string, number>();
    for (const edit of edits) {
      added += edit.added;
      removed += edit.removed;
      lowestNet = Math.min(lowestNet, added - removed);
      byFile.set(edit.file, (byFile.get(edit.file) ?? 0) + edit.added + edit.removed);
    }
    const max = niceMax(Math.max(added, removed));
    const step = max / 4;
    const below = lowestNet < 0 ? Math.ceil(-lowestNet / step) : 0;
    return {
      y: max,
      min: -below * step,
      ticks: Array.from({ length: 5 + below }, (_, index) => max - index * step),
      file: Math.max(1, ...byFile.values()),
      files: byFile.size,
    };
  }, [edits]);

  const visible = useMemo(() => edits.filter((edit) => edit.at <= elapsed), [edits, elapsed]);
  const activeIndex = active !== null && active < visible.length ? active : null;
  const activeEdit = activeIndex !== null ? visible[activeIndex] : null;
  const previousActive = usePrevious(activeIndex);
  const following = activeIndex !== null && previousActive != null;

  const rows = useMemo(() => {
    const byFile = new Map<string, FileRow>();
    visible.forEach((edit, index) => {
      const row = byFile.get(edit.file) ?? {
        file: edit.file,
        edits: [],
        added: 0,
        removed: 0,
        binary: false,
      };
      row.edits.push({ edit, index });
      row.added += edit.added;
      row.removed += edit.removed;
      row.binary = row.binary || Boolean(edit.binary);
      byFile.set(edit.file, row);
    });
    return [...byFile.values()];
  }, [visible]);

  const totals = useMemo(
    () =>
      visible.reduce(
        (sum, edit) => ({
          added: sum.added + edit.added,
          removed: sum.removed + edit.removed,
        }),
        { added: 0, removed: 0 }
      ),
    [visible]
  );

  const format = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const brief = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        notation: 'compact',
        maximumFractionDigits: 1,
      }),
    [locale]
  );

  const valueAt = (time: number, kind: 'added' | 'removed') =>
    cumulative(visible, time, kind, ramp);
  const x = (time: number) => (Math.min(time, duration) / duration) * width;
  const y = (value: number) => toY(value, scale.y, scale.min);

  const paths = useMemo(() => {
    if (width <= 0) {
      return null;
    }
    const x = (time: number) => (Math.min(time, duration) / duration) * width;
    const y = (value: number) => toY(value, scale.y, scale.min);
    const valueAt = (time: number, kind: 'added' | 'removed') =>
      cumulative(visible, time, kind, ramp);
    const end = Math.min(x(elapsed), width);
    const points: { px: number; added: number; removed: number }[] = [];
    for (let px = 0; px < end; px += SAMPLE_STEP) {
      const time = (px / width) * duration;
      points.push({
        px,
        added: valueAt(time, 'added'),
        removed: valueAt(time, 'removed'),
      });
    }
    const endTime = Math.min(elapsed, duration);
    points.push({
      px: end,
      added: valueAt(endTime, 'added'),
      removed: valueAt(endTime, 'removed'),
    });
    const line = (pick: (point: (typeof points)[number]) => number) =>
      points
        .map(
          (point, index) =>
            `${index ? 'L' : 'M'}${point.px.toFixed(1)} ${y(pick(point)).toFixed(1)}`
        )
        .join('');
    const base = y(0).toFixed(1);
    const area = (path: string) => `${path}L${end.toFixed(1)} ${base}L0 ${base}Z`;
    const added = line((point) => point.added);
    const removed = line((point) => point.removed);
    return {
      added,
      removed,
      net: line((point) => point.added - point.removed),
      addedArea: area(added),
      removedArea: area(removed),
    };
  }, [width, elapsed, duration, visible, scale.y, scale.min, ramp]);

  const markerTime = activeEdit ? activeEdit.at : Math.min(elapsed, duration);
  const markerAdded = valueAt(markerTime, 'added');
  const markerRemoved = valueAt(markerTime, 'removed');
  const markerValues = {
    add: markerAdded,
    del: markerRemoved,
    net: markerAdded - markerRemoved,
  };
  const showDots = width > 0 && visible.length > 0;
  const waiting = width > 0 && live && visible.length === 0;

  const step = minuteStep(duration);
  const ticks: number[] = [];
  for (let minute = 0; minute * 60 <= duration; minute += step) {
    ticks.push(minute * 60);
  }

  const open = (index: number | null) => setActive(index);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const count = visible.length;
    if (count === 0) {
      return;
    }
    let next: number | null | undefined;
    if (event.key === 'ArrowRight') {
      next = activeIndex === null ? 0 : Math.min(activeIndex + 1, count - 1);
    } else if (event.key === 'ArrowLeft') {
      next = activeIndex === null ? count - 1 : Math.max(activeIndex - 1, 0);
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = count - 1;
    } else if (event.key === 'Escape' && activeIndex !== null) {
      next = null;
    }
    if (next !== undefined) {
      event.preventDefault();
      setPointerOpen(false);
      open(next);
    }
  };

  const nearestEdit = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const time = ((event.clientX - box.left) / width) * duration;
    let nearest = 0;
    visible.forEach((edit, index) => {
      if (Math.abs(edit.at - time) < Math.abs(visible[nearest].at - time)) {
        nearest = index;
      }
    });
    return nearest;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (visible.length === 0 || width <= 0 || event.pointerType !== 'mouse') {
      return;
    }
    setPointerOpen(true);
    open(nearestEdit(event));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (visible.length === 0 || width <= 0 || event.pointerType === 'mouse') {
      return;
    }
    const nearest = nearestEdit(event);
    setPointerOpen(false);
    open(nearest === activeIndex ? null : nearest);
  };

  const current = live && visible.length ? visible[visible.length - 1] : null;
  const currentRow = current ? rows.findIndex((row) => row.file === current.file) : -1;
  const pinned =
    pinnedFile !== null && rows.some((row) => row.file === pinnedFile) ? pinnedFile : null;
  const markedFile = hoveredFile ?? focusedFile ?? pinned;
  const focusFile = activeEdit?.file ?? markedFile;
  const markedEdits = markedFile
    ? visible.flatMap((edit, index) => (edit.file === markedFile ? [{ edit, index }] : []))
    : [];
  const listFades = rows.length > maxRows && !listAtEnd;

  const tipX = activeEdit ? x(activeEdit.at) : 0;
  const tipWidth = Math.min(TIP_WIDTH, width);
  let tipLeft = tipX + TIP_GAP;
  if (tipLeft + tipWidth > width && tipX - TIP_GAP - tipWidth >= 0) {
    tipLeft = tipX - TIP_GAP - tipWidth;
  } else if (tipLeft + tipWidth > width) {
    tipLeft = Math.min(Math.max(tipX - tipWidth / 2, 0), width - tipWidth);
  }
  const before =
    activeIndex !== null
      ? visible.slice(0, activeIndex).reduce(
          (sum, edit) => ({
            added: sum.added + edit.added,
            removed: sum.removed + edit.removed,
          }),
          { added: 0, removed: 0 }
        )
      : null;

  let status: React.ReactNode;
  if (current) {
    status = (
      <>
        {labels.editing} <PathText path={current.file} />
      </>
    );
  } else if (live) {
    status = labels.waiting;
  } else {
    status = labels.done(visible.length, formatRunTime(visible.length ? elapsed : 0));
  }

  const net = totals.added - totals.removed;
  const netText = `${net >= 0 ? '+' : '−'}${format.format(Math.abs(net))}`;

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={{ '--dtl-chart': `${CHART_HEIGHT}px`, ...style } as React.CSSProperties}
      data-live={live || undefined}
      data-focus={focusFile ? true : undefined}
    >
      <header className={classes.head}>
        <span className={classes.tile}>
          <AgentMark id={agent.id} />
        </span>
        <div className={classes.heading}>
          <h3 className={classes.title} title={context ? `${agent.name} · ${context}` : agent.name}>
            <span className={classes.name}>{agent.name}</span>
            {context && <span className={classes.context}> · {context}</span>}
          </h3>
          <p className={classes.status} aria-live="polite">
            {status}
          </p>
        </div>
        <p className={classes.totals}>
          <span className={classes.add}>+{format.format(totals.added)}</span>
          <span className={classes.del}>−{format.format(totals.removed)}</span>
          <span className={classes.across}>{labels.across(rows.length)}</span>
          <VisuallyHidden>
            {labels.net} {netText}
          </VisuallyHidden>
        </p>
      </header>

      <div className={classes.body}>
        <div className={classes.scale} aria-hidden="true">
          {scale.ticks.map((tick) => (
            <span
              key={tick}
              style={{
                top: `${((scale.y - tick) / (scale.y - scale.min)) * 100}%`,
              }}
            >
              {format.format(tick)}
            </span>
          ))}
        </div>
        <div
          className={classes.main}
          tabIndex={0}
          role="group"
          aria-label={labels.chart(agent.name)}
          aria-describedby={tipId}
          onKeyDown={handleKeyDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            if (pointerOpen) {
              setPointerOpen(false);
              open(null);
            }
          }}
          onBlur={() => {
            if (!pointerOpen) {
              open(null);
            }
          }}
        >
          <div ref={chartRef} className={classes.chart}>
            <svg className={classes.svg} width={width} height={CHART_HEIGHT} aria-hidden="true">
              <defs>
                <linearGradient id={`${tipId}-add`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className={classes.stopAdd} />
                  <stop offset="1" className={classes.stopAddEnd} />
                </linearGradient>
                <linearGradient id={`${tipId}-del`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className={classes.stopDel} />
                  <stop offset="1" className={classes.stopDelEnd} />
                </linearGradient>
              </defs>
              {scale.ticks.map((tick) => (
                <line
                  key={tick}
                  className={tick === 0 ? classes.base : classes.grid}
                  x1="0"
                  x2={width}
                  y1={Math.min(toY(tick, scale.y, scale.min) + 0.5, CHART_HEIGHT - 0.5)}
                  y2={Math.min(toY(tick, scale.y, scale.min) + 0.5, CHART_HEIGHT - 0.5)}
                />
              ))}
              {paths && !waiting && (
                <>
                  <path d={paths.addedArea} fill={`url(#${tipId}-add)`} />
                  <path d={paths.removedArea} fill={`url(#${tipId}-del)`} />
                  <path className={classes.line} data-kind="net" d={paths.net} />
                  <path className={classes.line} data-kind="del" d={paths.removed} />
                  <path className={classes.line} data-kind="add" d={paths.added} />
                </>
              )}
              {live && !waiting && (
                <line
                  className={classes.now}
                  x1={x(elapsed) + 0.5}
                  x2={x(elapsed) + 0.5}
                  y1="0"
                  y2={CHART_HEIGHT}
                />
              )}
            </svg>
            {activeEdit && (
              <span
                className={classes.cursor}
                aria-hidden="true"
                style={{ left: x(activeEdit.at) }}
              />
            )}
            {showDots &&
              (['net', 'del', 'add'] as const).map((kind) => {
                const value = markerValues[kind];
                return (
                  <span
                    key={kind}
                    className={classes.dot}
                    data-kind={kind}
                    aria-hidden="true"
                    style={{ left: x(markerTime), top: y(value) }}
                  />
                );
              })}
            {waiting && (
              <span
                className={classes.dot}
                data-kind="wait"
                aria-hidden="true"
                style={{ left: 0, top: y(0) }}
              />
            )}
            {markedEdits.map(({ edit, index }) => (
              <span
                key={index}
                className={classes.pin}
                data-kind={editKind(edit)}
                aria-hidden="true"
                style={{ left: x(edit.at), top: y(0) }}
              />
            ))}
          </div>
          <div className={classes.axis} aria-hidden="true">
            {ticks.map((tick, index) => (
              <span
                key={tick}
                data-edge={index === 0 ? 'start' : tick === duration ? 'end' : undefined}
                style={{ left: `${(tick / duration) * 100}%` }}
              >
                {formatRunTime(tick)}
              </span>
            ))}
          </div>
          <div
            id={tipId}
            role="status"
            aria-live="polite"
            className={classes.tipSlot}
            data-follow={following || undefined}
            style={{ left: tipLeft, width: tipWidth }}
          >
            {activeEdit && before && (
              <Paper className={classes.tip}>
                <div className={classes.tipHead}>
                  <span className={classes.tipPath}>
                    <PathText path={activeEdit.file} />
                  </span>
                  <span className={classes.tipTime}>{formatRunTime(activeEdit.at)}</span>
                </div>
                <div className={classes.tipStat} data-kind="add">
                  <span className={classes.tipLabel}>{labels.added}</span>
                  <span className={classes.tipValue}>
                    {format.format(Math.round(before.added + activeEdit.added))}
                  </span>
                  <span className={classes.tipDelta}>+{format.format(activeEdit.added)}</span>
                </div>
                <div className={classes.tipStat} data-kind="del">
                  <span className={classes.tipLabel}>{labels.removed}</span>
                  <span className={classes.tipValue}>
                    {format.format(Math.round(before.removed + activeEdit.removed))}
                  </span>
                  <span className={classes.tipDelta}>−{format.format(activeEdit.removed)}</span>
                </div>
                {activeEdit.diff && activeEdit.diff.length > 0 && (
                  <pre className={classes.tipDiff}>
                    {activeEdit.diff.slice(0, 4).map((line, index) => (
                      <span key={index} className={classes.tipLine} data-kind={lineKind(line)}>
                        <span className={classes.tipSign}>{line.slice(0, 1)}</span>
                        <span className={classes.tipCode}>{line.slice(1)}</span>
                      </span>
                    ))}
                  </pre>
                )}
              </Paper>
            )}
          </div>
        </div>
      </div>

      <ScrollArea.Autosize
        className={classes.files}
        data-fade={listFades || undefined}
        mah={`calc(${maxRows} * var(--dtl-row))`}
        type="hover"
        offsetScrollbars="y"
        viewportRef={listViewport}
        onScrollPositionChange={() => {
          const viewport = listViewport.current;
          if (viewport) {
            setListAtEnd(viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1);
          }
        }}
      >
        <ul
          className={classes.list}
          aria-label={labels.files}
          style={{
            minHeight: `calc(${Math.min(scale.files, maxRows)} * var(--dtl-row))`,
          }}
        >
          {edits.length === 0 && !live && <li className={classes.none}>{labels.none}</li>}
          {currentRow >= 0 && !focusFile && (
            <li
              className={classes.wash}
              aria-hidden="true"
              style={{
                transform: `translateY(calc(${currentRow} * var(--dtl-row)))`,
              }}
            />
          )}
          {rows.map((row) => {
            const width = ((row.added + row.removed) / scale.file) * 100;
            return (
              <li
                key={row.file}
                className={classes.row}
                data-active={focusFile === row.file || undefined}
                data-current={current?.file === row.file || undefined}
                data-pinned={pinned === row.file || undefined}
              >
                <UnstyledButton
                  className={classes.rowButton}
                  aria-pressed={pinned === row.file}
                  onPointerEnter={(event: React.PointerEvent) => {
                    if (event.pointerType === 'mouse') {
                      setHoveredFile(row.file);
                    }
                  }}
                  onPointerLeave={() => setHoveredFile(null)}
                  onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
                    if (focusVisible(event.currentTarget)) {
                      setFocusedFile(row.file);
                    }
                  }}
                  onBlur={() => setFocusedFile(null)}
                  onClick={() => setPinnedFile((file) => (file === row.file ? null : row.file))}
                >
                  <FileIcon path={row.file} size={14} />
                  <span className={classes.path} title={row.file}>
                    <PathText path={row.file} />
                  </span>
                  <span
                    className={classes.track}
                    aria-hidden="true"
                    data-binary={(row.binary && row.added + row.removed === 0) || undefined}
                  >
                    {row.binary && row.added + row.removed === 0 ? (
                      <span className={classes.binaryDot} />
                    ) : (
                      <span className={classes.bar} style={{ width: `${Math.max(width, 2)}%` }}>
                        {row.edits.map(({ edit, index }) => (
                          <span
                            key={index}
                            className={classes.edit}
                            data-active={activeIndex === index || undefined}
                            style={{
                              flexGrow: Math.max(edit.added + edit.removed, 1),
                            }}
                          >
                            {edit.added > 0 && (
                              <i
                                className={classes.piece}
                                data-kind="add"
                                style={{ flexGrow: edit.added }}
                              />
                            )}
                            {edit.removed > 0 && (
                              <i
                                className={classes.piece}
                                data-kind="del"
                                style={{ flexGrow: edit.removed }}
                              />
                            )}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className={classes.count}>
                    {row.binary && row.added + row.removed === 0 ? (
                      <span className={classes.binary}>{labels.binary}</span>
                    ) : (
                      <>
                        <span data-kind="add" data-zero={row.added === 0 || undefined}>
                          <span className={classes.full}>+{format.format(row.added)}</span>
                          <span className={classes.brief}>+{brief.format(row.added)}</span>
                        </span>
                        <span data-kind="del" data-zero={row.removed === 0 || undefined}>
                          <span className={classes.full}>−{format.format(row.removed)}</span>
                          <span className={classes.brief}>−{brief.format(row.removed)}</span>
                        </span>
                      </>
                    )}
                  </span>
                </UnstyledButton>
              </li>
            );
          })}
        </ul>
      </ScrollArea.Autosize>

      <footer className={classes.legend} aria-hidden="true">
        <span data-kind="add">{labels.added}</span>
        <span data-kind="del">{labels.removed}</span>
        <span data-kind="net">
          {labels.net} <b>{netText}</b>
        </span>
      </footer>
    </Box>
  );
});

DiffTimeline.displayName = 'DiffTimeline';
