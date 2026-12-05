import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Divider,
  EmptyState,
  Paper,
  Popover,
  Skeleton,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize, useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconBolt } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { cx } from '../utils/cx';
import {
  DEFAULT_TOOL_ACTIVITY_CHART_LABELS,
  defaultFormatToolActivityChartValue,
  getToolActivityChartLabelStep,
  layoutToolActivityChart,
  TOOL_ACTIVITY_CHART_TONES,
  type ToolActivityChartCell,
  type ToolActivityChartDay,
  type ToolActivityChartDot,
  type ToolActivityChartLabels,
  type ToolActivityChartTool,
} from './tool-activity-chart';
import classes from './ToolActivityChart.module.css';

export interface ToolActivityChartProps {
  /** Tools the agent called, one row each, top to bottom; eight colors before they repeat, `color` fixes a tool's own */
  tools: ToolActivityChartTool[];
  /** Days, oldest first; the last one is today. `counts` holds the calls per tool id */
  days: ToolActivityChartDay[];
  /** Heading, `labels.title` by default */
  title?: React.ReactNode;
  /** Mark on the tile before the heading, a bolt by default */
  icon?: React.ReactNode;
  /** Picked dot, controlled; `null` picks none. A click, a tap, a touch drag, the arrow keys, Home and End pick a dot, Escape lets go; pointing with the mouse only previews */
  activeCell?: ToolActivityChartCell | null;
  /** Dot picked at first, uncontrolled */
  defaultActiveCell?: ToolActivityChartCell | null;
  /** Called when the picked dot changes */
  onActiveCellChange?: (cell: ToolActivityChartCell | null) => void;
  /** Shows Open on the top right and calls this when it is pressed */
  onOpen?: () => void;
  /** Formats every number: `1,794`, from ten thousand `12.4k` by default */
  formatValue?: (value: number) => string;
  /** Shows placeholders while the activity loads */
  loading?: boolean;
  /** Message shown instead of the field when the activity could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<ToolActivityChartLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-tool-activity-chart-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-tool-activity-chart-icon-radius, var(--ae-tile-radius))',
  },
});

const ENTER_MS = 520;
const WAVE_STEP_MS = 10;
const WAVE_MAX_MS = 200;
const NARROW_PLOT_PX = 200;

function sameCell(
  a: ToolActivityChartCell | null | undefined,
  b: ToolActivityChartCell | null | undefined
) {
  return !!a && !!b && a.toolId === b.toolId && a.day === b.day;
}

/** Which tools an agent used day by day: a field of dots, one row per tool and one column per day, each as strong as that day's calls against the tool's busiest day */
export const ToolActivityChart = memo(function ToolActivityChart({
  tools,
  days,
  title,
  icon,
  activeCell,
  defaultActiveCell,
  onActiveCellChange,
  onOpen,
  formatValue: formatValueProp,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ToolActivityChartProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_ACTIVITY_CHART_LABELS, ...labelsProp }),
    [labelsProp]
  );
  const format = formatValueProp ?? defaultFormatToolActivityChartValue;
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const layout = useMemo(() => layoutToolActivityChart(tools, days), [tools, days]);
  const [picked, setPicked] = useUncontrolled<ToolActivityChartCell | null>({
    value: activeCell,
    defaultValue: defaultActiveCell,
    finalValue: null,
    onChange: onActiveCellChange,
  });
  const [pointed, setPointed] = useState<ToolActivityChartCell | null>(null);
  const [entered, setEntered] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const touchPicked = useRef(false);
  const { ref: plotRef, width: plotWidth } = useElementSize<HTMLDivElement>();
  const ready = !loading && !error && layout.total > 0;

  useEffect(() => {
    if (!ready) {
      return undefined;
    }
    const timer = window.setTimeout(() => setEntered(true), ENTER_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);

  const pickedDot = useMemo(
    () =>
      picked
        ? layout.dots.find((dot) => dot.toolId === picked.toolId && dot.day === picked.day)
        : undefined,
    [picked, layout.dots]
  );
  const pointedDot = useMemo(
    () =>
      pointed
        ? layout.dots.find((dot) => dot.toolId === pointed.toolId && dot.day === pointed.day)
        : undefined,
    [pointed, layout.dots]
  );
  const shown = pointedDot ?? pickedDot;
  const narrow = plotWidth > 0 && plotWidth < NARROW_PLOT_PX;
  const labelStep = getToolActivityChartLabelStep(days);
  const heading = title ?? labels.title;
  const headingText = typeof heading === 'string' ? heading : labels.title;

  const dotId = (dot: Pick<ToolActivityChartDot, 'row' | 'column'>) =>
    `${baseId}-dot-${dot.row}-${dot.column}`;
  const dayTitle = (column: number) => {
    const day = days[column];
    return day.title ?? labels.day(day.label);
  };
  const callsText = (count: number) => `${format(count)} ${labels.unit(count)}`;

  const cellAt = (
    event: React.MouseEvent | React.PointerEvent,
    clamp = false
  ): ToolActivityChartCell | null => {
    const field = fieldRef.current;
    if (!field || tools.length === 0 || days.length === 0) {
      return null;
    }
    const rect = field.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!clamp && (x < 0 || y < 0 || x > rect.width || y > rect.height)) {
      return null;
    }
    const column = Math.min(
      days.length - 1,
      Math.max(0, Math.floor((x / rect.width) * days.length))
    );
    const row = Math.min(
      tools.length - 1,
      Math.max(0, Math.floor((y / rect.height) * tools.length))
    );
    return { toolId: tools[row].id, day: layout.dayIds[column] };
  };

  const edge = (dot: ToolActivityChartDot | undefined, column: number) => ({
    toolId: tools[dot ? dot.row : 0].id,
    day: layout.dayIds[column],
  });

  const move = (dot: ToolActivityChartDot | undefined, columnStep: number, rowStep: number) => {
    if (!dot) {
      return { toolId: tools[0].id, day: layout.dayIds[days.length - 1] };
    }
    const column = Math.min(days.length - 1, Math.max(0, dot.column + columnStep));
    const row = Math.min(tools.length - 1, Math.max(0, dot.row + rowStep));
    return { toolId: tools[row].id, day: layout.dayIds[column] };
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    let next: ToolActivityChartCell | null | undefined;
    switch (event.key) {
      case 'ArrowRight':
        next = move(pickedDot, 1, 0);
        break;
      case 'ArrowLeft':
        next = move(pickedDot, -1, 0);
        break;
      case 'ArrowDown':
        next = move(pickedDot, 0, 1);
        break;
      case 'ArrowUp':
        next = move(pickedDot, 0, -1);
        break;
      case 'Home':
        next = edge(pickedDot, 0);
        break;
      case 'End':
        next = edge(pickedDot, days.length - 1);
        break;
      case 'Escape':
        if (!pickedDot) {
          return;
        }
        next = null;
        event.stopPropagation();
        break;
      default:
        return;
    }
    event.preventDefault();
    setPointed(null);
    if (!sameCell(next, picked)) {
      setPicked(next);
    }
  };

  const pickByTouch = (event: React.PointerEvent, clamp: boolean) => {
    const cell = cellAt(event, clamp);
    if (cell && !sameCell(cell, picked)) {
      touchPicked.current = true;
      setPicked(cell);
    }
  };

  const toneOf = (row: number) => ({
    tone: (row % TOOL_ACTIVITY_CHART_TONES) + 1,
    style: (tools[row].color ? { '--tool-activity-color': tools[row].color } : undefined) as
      | React.CSSProperties
      | undefined,
  });

  const renderTip = (columns: number) => {
    if (!shown || narrow) {
      return null;
    }
    const tool = tools[shown.row];
    const { tone, style: colorVar } = toneOf(shown.row);
    return (
      <Popover
        opened
        withinPortal={false}
        withRoles={false}
        trapFocus={false}
        returnFocus={false}
        closeOnEscape={false}
        closeOnClickOutside={false}
        position={shown.column >= columns / 2 ? 'left' : 'right'}
        offset={6}
      >
        <Popover.Target>
          <span
            key={`${shown.row}-${shown.column}`}
            className={classes.pin}
            style={
              {
                '--tool-activity-x': `${((shown.column + 0.5) / columns) * 100}%`,
                '--tool-activity-y': `${((shown.row + 0.5) / tools.length) * 100}%`,
              } as React.CSSProperties
            }
          />
        </Popover.Target>
        <Popover.Dropdown className={classes.tip} aria-hidden data-tone={tone} style={colorVar}>
          <span className={classes.tipHead}>
            <i className={classes.tipMark} />
            <span className={classes.tipName} dir="auto">
              {tool.name}
            </span>
          </span>
          <span className={classes.tipRow}>
            <span className={classes.tipDay}>{dayTitle(shown.column)}</span>
            <b className={classes.tipCount}>{callsText(shown.count)}</b>
          </span>
        </Popover.Dropdown>
      </Popover>
    );
  };

  const renderField = () => {
    const columns = days.length;
    return (
      <div
        className={classes.chart}
        role="grid"
        tabIndex={0}
        aria-readonly
        aria-label={labels.chart(headingText, callsText(layout.total), columns)}
        aria-activedescendant={pickedDot ? dotId(pickedDot) : undefined}
        data-picking={shown ? true : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse') {
            dragging.current = true;
            touchPicked.current = false;
            pickByTouch(event, false);
          }
        }}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse') {
            const cell = cellAt(event);
            if (!sameCell(cell, pointed)) {
              setPointed(cell);
            }
          } else if (dragging.current) {
            pickByTouch(event, true);
          }
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
        onPointerLeave={() => setPointed(null)}
        onClick={(event) => {
          if (touchPicked.current) {
            touchPicked.current = false;
            return;
          }
          const cell = cellAt(event);
          if (!cell) {
            return;
          }
          setPointed(null);
          setPicked(sameCell(cell, picked) ? null : cell);
        }}
      >
        <div ref={plotRef} className={classes.plot}>
          <div
            ref={fieldRef}
            className={classes.field}
            style={
              {
                '--tool-activity-days': columns,
                '--tool-activity-tools': tools.length,
              } as React.CSSProperties
            }
          >
            {tools.map((tool, row) => (
              <div key={tool.id} role="row" className={classes.row}>
                {layout.dots.slice(row * columns, row * columns + columns).map((dot) => {
                  const on = shown && shown.row === dot.row && shown.column === dot.column;
                  const lit = shown && (shown.row === dot.row || shown.column === dot.column);
                  return (
                    <span
                      key={dot.day}
                      id={dotId(dot)}
                      role="gridcell"
                      aria-label={labels.cell(
                        tool.name,
                        dayTitle(dot.column),
                        callsText(dot.count)
                      )}
                      aria-selected={pickedDot === dot}
                      className={classes.dot}
                      data-tone={(dot.row % TOOL_ACTIVITY_CHART_TONES) + 1}
                      data-used={dot.count > 0 || undefined}
                      data-on={on || undefined}
                      data-lit={lit || undefined}
                      style={
                        {
                          gridArea: `${dot.row + 1} / ${dot.column + 1}`,
                          '--tool-activity-strength': dot.strength,
                          '--tool-activity-wave': `${Math.min(WAVE_MAX_MS, (dot.row + dot.column) * WAVE_STEP_MS)}ms`,
                          ...(tool.color ? { '--tool-activity-color': tool.color } : null),
                        } as React.CSSProperties
                      }
                    />
                  );
                })}
              </div>
            ))}
          </div>
          {renderTip(columns)}
        </div>
        <div
          className={classes.axis}
          aria-hidden
          style={{ '--tool-activity-days': columns } as React.CSSProperties}
        >
          {days.map((day, column) => (
            <span
              key={layout.dayIds[column]}
              style={{ gridColumn: column + 1 }}
              data-show={(columns - 1 - column) % labelStep === 0 || undefined}
              data-on={(shown && shown.column === column) || undefined}
            >
              {day.label}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <>
          <VisuallyHidden component="span">{labels.loading}</VisuallyHidden>
          <div className={classes.now}>
            <Skeleton className={classes.skeletonPill} />
            <Skeleton className={classes.skeletonTotal} />
            <Skeleton className={classes.skeletonSummary} />
          </div>
          <div className={classes.chart}>
            <Skeleton className={classes.skeletonField} />
          </div>
        </>
      );
    }
    if (layout.total <= 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconBolt />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    if (narrow && shown) {
      const { tone, style: colorVar } = toneOf(shown.row);
      return (
        <>
          <div className={classes.now} data-readout aria-hidden>
            <span className={classes.readHead} data-tone={tone} style={colorVar}>
              <i className={classes.tipMark} />
              <span className={classes.tipName} dir="auto">
                {tools[shown.row].name}
              </span>
            </span>
            <span className={classes.total}>
              {format(shown.count)} <span className={classes.unit}>{labels.unit(shown.count)}</span>
            </span>
            <span className={classes.summary}>{dayTitle(shown.column)}</span>
            <Divider orientation="vertical" className={classes.rule} aria-hidden />
          </div>
          {renderField()}
        </>
      );
    }
    return (
      <>
        <div className={classes.now}>
          <span className={classes.pill}>
            {labels.today}
            <span className={classes.sep} aria-hidden>
              ·
            </span>
            <b className={classes.today}>{format(layout.today)}</b>
          </span>
          <span className={classes.total}>
            <VisuallyHidden component="span">{`${labels.total} `}</VisuallyHidden>
            {format(layout.total)} <span className={classes.unit}>{labels.unit(layout.total)}</span>
          </span>
          <span className={classes.summary}>{labels.summary(days.length, tools.length)}</span>
          <Divider orientation="vertical" className={classes.rule} aria-hidden />
        </div>
        {renderField()}
      </>
    );
  };

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      data-entered={entered || undefined}
    >
      <div className={classes.header}>
        <ThemeIcon variant="tile" className={classes.icon} vars={TILE_VARS} aria-hidden>
          {icon ?? <IconBolt />}
        </ThemeIcon>
        <span
          id={titleId}
          className={classes.title}
          title={typeof heading === 'string' ? heading : undefined}
        >
          {heading}
        </span>
        {onOpen && (
          <Button
            variant="default"
            size="sm"
            className={classes.open}
            classNames={{ section: classes.openArrow }}
            rightSection={<IconArrowRight size={14} />}
            onClick={onOpen}
          >
            {labels.open}
          </Button>
        )}
      </div>
      {error && !loading ? (
        <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
      ) : (
        <Paper
          variant="card"
          className={classes.panel}
          data-state={loading ? 'loading' : layout.total > 0 ? 'ready' : 'empty'}
          aria-busy={loading || undefined}
        >
          {renderBody()}
        </Paper>
      )}
    </Box>
  );
});

ToolActivityChart.displayName = 'ToolActivityChart';
