import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Box, Button, Divider, EmptyState, Paper, Skeleton, ThemeIcon } from '@mantine/core';
import { useElementSize, useIsomorphicEffect, useMergedRef, useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconDatabase } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { cx } from '../utils/cx';
import { formatTokens as defaultFormatTokens } from '../utils/format-tokens';
import {
  DEFAULT_TOKEN_BUDGET_LABELS,
  fitTokenBudgetTip,
  layoutTokenBudget,
  tokenBudgetBarAt,
  type TokenBudgetBar,
  type TokenBudgetLabels,
  type TokenBudgetModel,
  type TokenBudgetRun,
  type TokenBudgetTipSide,
} from './token-budget';
import classes from './TokenBudget.module.css';

export interface TokenBudgetProps {
  /** Runs, oldest first and the latest last; ids keep the bars in place as new runs come in */
  runs: TokenBudgetRun[];
  /** Tokens per run to stay under: a line with its number on the axis, and the part of a bar above it in the warning color; without a positive number there is no limit */
  limit: number;
  /** Models of the runs, in the order of their colors and the legend; built from `run.model` when left out */
  models?: TokenBudgetModel[];
  /** How many of the latest runs to show, 1–200, `40` by default */
  maxRuns?: number;
  /** Heading, `labels.title` by default */
  title?: React.ReactNode;
  /** Mark on the tile before the heading, a database by default */
  icon?: React.ReactNode;
  /** Id of the picked run, controlled; `null` picks none. Pointing, a tap or the arrow keys pick a run; leaving the chart, moving focus away or Escape report `null`, ignore it to keep a run pinned */
  activeRun?: string | null;
  /** Id of the run picked at first, uncontrolled */
  defaultActiveRun?: string | null;
  /** Called when the picked run changes */
  onActiveRunChange?: (id: string | null) => void;
  /** Called with the picked run on a click, a second tap, Enter or Space */
  onRunClick?: (run: TokenBudgetRun) => void;
  /** Shows Open on the top right and calls this when it is pressed */
  onOpen?: () => void;
  /** Formats every count: `184k`, `1.2M` by default */
  formatTokens?: (tokens: number) => string;
  /** Shows placeholders while the runs load */
  loading?: boolean;
  /** Message shown instead of the chart when the runs could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<TokenBudgetLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const STAGGER_MS = 8;
const STAGGER_MAX_MS = 160;
interface TipFit {
  id: string;
  side: TokenBudgetTipSide;
  shift: number;
}

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-token-budget-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-token-budget-icon-radius, var(--ae-tile-radius))',
  },
});

function toneStyle(color: string | undefined) {
  return color ? ({ '--token-budget-color': color } as React.CSSProperties) : undefined;
}

/** How many tokens an agent's runs take against a per-run limit: the average per run, a bar per run in its model's color with the part above the limit in the warning color, and how many runs went over */
export const TokenBudget = memo(function TokenBudget({
  runs,
  limit,
  models,
  maxRuns,
  title,
  icon,
  activeRun,
  defaultActiveRun,
  onActiveRunChange,
  onRunClick,
  onOpen,
  formatTokens: formatTokensProp,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: TokenBudgetProps) {
  const labels = useMemo(() => ({ ...DEFAULT_TOKEN_BUDGET_LABELS, ...labelsProp }), [labelsProp]);
  const format = formatTokensProp ?? defaultFormatTokens;
  const titleId = useId();
  const tipId = useId();
  const layout = useMemo(
    () => layoutTokenBudget(runs, { limit, models, maxRuns, labels }),
    [runs, limit, models, maxRuns, labels]
  );
  const { bars } = layout;
  const [picked, setPicked] = useUncontrolled<string | null>({
    value: activeRun,
    defaultValue: defaultActiveRun,
    finalValue: null,
    onChange: onActiveRunChange,
  });
  const [entering, setEntering] = useState(true);
  const plotRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [tipFit, setTipFit] = useState<TipFit | null>(null);
  const { ref: chartSizeRef, width: chartWidth } = useElementSize<HTMLDivElement>();
  const chartRefs = useMergedRef(chartRef, chartSizeRef);
  const keysRef = useRef<HTMLDivElement>(null);
  const { ref: keysSizeRef, width: keysWidth } = useElementSize<HTMLDivElement>();
  const keysRefs = useMergedRef(keysRef, keysSizeRef);
  const [wrappedKeys, setWrappedKeys] = useState(0);
  const tapWasPicked = useRef(false);
  const ready = !loading && !error && bars.length > 0;

  useEffect(() => {
    if (ready) {
      const frame = requestAnimationFrame(() => setEntering(false));
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, [ready]);

  const activeIndex = picked === null ? -1 : bars.findIndex((bar) => bar.id === picked);
  const active = activeIndex >= 0 ? bars[activeIndex] : null;

  const preferredSide: TokenBudgetTipSide =
    activeIndex >= 0 && (activeIndex + 0.5) / bars.length > 0.5 ? 'start' : 'end';

  useIsomorphicEffect(() => {
    const tip = tipRef.current;
    const chart = chartRef.current;
    const plot = plotRef.current;
    if (!active || !tip || !chart || !plot) {
      return;
    }
    const bounds = chart.getBoundingClientRect();
    const plotBox = plot.getBoundingClientRect();
    const width = tip.offsetWidth;
    if (bounds.width <= 0 || width <= 0) {
      return;
    }
    const x = plotBox.left + ((activeIndex + 0.5) / bars.length) * plotBox.width;
    const next = fitTokenBudgetTip(x, width, bounds, preferredSide);
    setTipFit((prev) =>
      prev && prev.id === active.id && prev.side === next.side && prev.shift === next.shift
        ? prev
        : { id: active.id, ...next }
    );
  }, [active?.id, activeIndex, bars.length, preferredSide, chartWidth]);

  useIsomorphicEffect(() => {
    const keys = keysRef.current;
    if (!keys) {
      return;
    }
    const items = Array.from(keys.children) as HTMLElement[];
    const firstTop = items.length > 0 ? items[0].offsetTop : 0;
    setWrappedKeys(items.filter((item) => item.offsetTop > firstTop).length);
  }, [keysWidth, layout.legend]);

  const pick = (index: number | null) => {
    const id = index === null ? null : (bars[index]?.id ?? null);
    if (id !== picked) {
      setPicked(id);
    }
  };

  const barAtPointer = (event: React.PointerEvent) => {
    const plot = plotRef.current;
    if (!plot) {
      return null;
    }
    const box = plot.getBoundingClientRect();
    if (box.width <= 0) {
      return null;
    }
    return tokenBudgetBarAt(bars.length, (event.clientX - box.left) / box.width);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const last = bars.length - 1;
    let next: number | null | undefined;
    if (event.key === 'ArrowRight') {
      next = activeIndex < 0 ? 0 : Math.min(activeIndex + 1, last);
    } else if (event.key === 'ArrowLeft') {
      next = activeIndex < 0 ? last : Math.max(activeIndex - 1, 0);
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = last;
    } else if (event.key === 'Escape' && active) {
      next = null;
    } else if ((event.key === 'Enter' || event.key === ' ') && active && onRunClick) {
      event.preventDefault();
      onRunClick(active.run);
      return;
    }
    if (next !== undefined) {
      event.preventDefault();
      if (event.key === 'Escape') {
        event.stopPropagation();
      }
      pick(next);
    }
  };

  const renderTip = (bar: TokenBudgetBar) => {
    const fit = tipFit && tipFit.id === bar.id ? tipFit : null;
    const side = fit ? fit.side : preferredSide;
    return (
      <Paper
        ref={tipRef}
        className={classes.tip}
        data-side={side}
        data-tone={bar.tone}
        style={
          {
            ...toneStyle(bar.color),
            '--token-budget-x': `${((activeIndex + 0.5) / bars.length) * 100}%`,
            '--token-budget-h': bar.height,
            '--token-budget-tip-shift': `${fit ? fit.shift : 0}px`,
          } as React.CSSProperties
        }
      >
        <span className={classes.tipHead}>
          <span className={classes.tipDot} aria-hidden />
          <span className={classes.tipName} dir="auto">
            {bar.label}
          </span>
          <span className={classes.tipModel} dir="auto">
            {` · ${bar.modelName}`}
          </span>
        </span>
        <span className={classes.tipRow}>
          <span>{labels.tokens}</span>
          <span className={classes.tipValue}>{format(bar.tokens)}</span>
        </span>
        {bar.over && (
          <span className={classes.tipRow} data-over>
            <span>{labels.overBy}</span>
            <span className={classes.tipValue}>{format(bar.overBy)}</span>
          </span>
        )}
      </Paper>
    );
  };

  const renderChart = () => (
    <div
      ref={chartRefs}
      className={classes.chart}
      role="group"
      tabIndex={0}
      aria-label={labels.chart(bars.length, layout.overCount)}
      aria-describedby={tipId}
      onKeyDown={handleKeyDown}
      onBlur={() => pick(null)}
    >
      {layout.limitHeight !== null && layout.limit !== null && (
        <span
          className={classes.axis}
          data-limit
          aria-hidden
          style={{ '--token-budget-h': layout.limitHeight } as React.CSSProperties}
        >
          {format(layout.limit)}
        </span>
      )}
      <span className={classes.axis} data-zero aria-hidden>
        {format(0)}
      </span>
      <div
        ref={plotRef}
        className={classes.plot}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse') {
            pick(barAtPointer(event));
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') {
            pick(null);
          }
        }}
        onPointerDown={(event) => {
          const index = barAtPointer(event);
          tapWasPicked.current = index !== null && index === activeIndex;
          if (event.pointerType !== 'mouse') {
            pick(index);
          }
        }}
        onClick={() => {
          const wasPicked = tapWasPicked.current;
          tapWasPicked.current = false;
          if (active && onRunClick && wasPicked) {
            onRunClick(active.run);
          }
        }}
      >
        <div
          className={classes.bars}
          style={{ '--token-budget-n': bars.length } as React.CSSProperties}
        >
          {layout.limitHeight !== null && (
            <span
              className={classes.limit}
              aria-hidden
              style={{ '--token-budget-h': layout.limitHeight } as React.CSSProperties}
            />
          )}
          {bars.map((bar, index) => (
            <span
              key={bar.id}
              className={classes.bar}
              aria-hidden
              data-tone={bar.tone}
              data-over={bar.over || undefined}
              data-clipped={bar.clipped || undefined}
              data-active={index === activeIndex || undefined}
              data-dimmed={(active !== null && index !== activeIndex) || undefined}
              style={
                {
                  ...toneStyle(bar.color),
                  '--token-budget-x': `${((index + 0.5) / bars.length) * 100}%`,
                  '--token-budget-h': bar.height,
                  '--token-budget-cut': `${bar.cut * 100}%`,
                  '--token-budget-delay': entering
                    ? `${Math.min(index * STAGGER_MS, STAGGER_MAX_MS)}ms`
                    : '0ms',
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div id={tipId} role="status" aria-live="polite" className={classes.tipSlot}>
          {active && renderTip(active)}
        </div>
      </div>
    </div>
  );

  const renderLegend = () => {
    const more = layout.moreModels + wrappedKeys;
    return (
      <div className={classes.legend} aria-hidden>
        <div ref={keysRefs} className={classes.keys}>
          {layout.legend.map((key) => (
            <span
              key={key.id}
              className={classes.key}
              data-tone={key.tone}
              style={toneStyle(key.color)}
              title={key.name}
            >
              <span className={classes.swatch} />
              <span className={classes.keyName} dir="auto">
                {key.name}
              </span>
            </span>
          ))}
        </div>
        {more > 0 && (
          <span className={classes.key} data-more>
            {labels.moreModels(more)}
          </span>
        )}
      </div>
    );
  };

  const renderTop = () => (
    <div className={classes.top}>
      <span className={classes.value}>
        {format(layout.average)}
        <span className={classes.unit}>{` ${labels.perRun}`}</span>
      </span>
      {layout.limit !== null ? (
        <Divider
          className={classes.way}
          classNames={{ label: classes.wayLabel }}
          labelPosition="center"
          aria-hidden
          label={
            <span className={classes.pill} data-over={layout.overCount > 0 || undefined}>
              <span>{labels.limit}</span>
              <span className={classes.pillSep}>·</span>
              <span className={classes.pillValue}>{format(layout.limit)}</span>
            </span>
          }
        />
      ) : (
        <span className={classes.spacer} />
      )}
      {layout.limit !== null && (
        <span
          className={classes.state}
          data-over={layout.overCount > 0 || undefined}
          aria-live="polite"
        >
          {layout.overCount > 0 ? labels.over(layout.overCount) : labels.within}
        </span>
      )}
    </div>
  );

  const renderLoading = () => (
    <>
      <div className={classes.top}>
        <Skeleton className={classes.skeletonValue} />
      </div>
      <Skeleton className={classes.skeletonChart} />
      <Skeleton className={classes.skeletonLegend} />
    </>
  );

  const renderBody = () => {
    if (loading) {
      return renderLoading();
    }
    if (bars.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconDatabase />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <>
        {renderTop()}
        {renderChart()}
        {renderLegend()}
      </>
    );
  };

  const heading = title ?? labels.title;

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <div className={classes.header}>
        <ThemeIcon variant="tile" className={classes.icon} vars={TILE_VARS} aria-hidden>
          {icon ?? <IconDatabase />}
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
          data-state={loading ? 'loading' : ready ? 'ready' : 'empty'}
          aria-busy={loading || undefined}
          aria-label={loading ? labels.loading : undefined}
        >
          {renderBody()}
        </Paper>
      )}
    </Box>
  );
});

TokenBudget.displayName = 'TokenBudget';
