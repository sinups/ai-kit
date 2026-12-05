import React, { memo, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  EmptyState,
  Paper,
  Progress,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useIsomorphicEffect, useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconStopwatch } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { cx } from '../utils/cx';
import {
  DEFAULT_TIME_SPLIT_LABELS,
  defaultFormatTimeSplitDuration,
  formatTimeSplitShare,
  layoutTimeSplit,
  TIME_SPLIT_MAX_PARTS,
  type TimeSplitLabels,
  type TimeSplitPart,
  type TimeSplitSlice,
} from './time-split';
import classes from './TimeSplit.module.css';

export interface TimeSplitProps {
  /** Parts of the time in the order they read, usually working, tool calls, waiting on you and idle; past four, the three largest stay and the rest join one `Other (n)` */
  parts: TimeSplitPart[];
  /** Heading, `labels.title` by default */
  title?: React.ReactNode;
  /** Mark on the tile before the heading, a stopwatch by default */
  icon?: React.ReactNode;
  /** The agent is at work right now: the last tick of `livePart` shimmers */
  live?: boolean;
  /** Id of the part the agent is in right now, the first part by default */
  livePart?: string;
  /** Number of ticks on the strip, 12–160, `60` by default; every part with time gets at least one */
  ticks?: number;
  /** Id of the selected part, controlled; `null` selects none. A click, Enter or Space on a part selects it or clears it again, Escape clears it; pointing at or focusing a part only previews it. The merged rest has the id `TIME_SPLIT_OTHER_ID` */
  activePart?: string | null;
  /** Id of the part selected at first, uncontrolled */
  defaultActivePart?: string | null;
  /** Called when the selected part changes */
  onActivePartChange?: (id: string | null) => void;
  /** Shows Open on the top right and calls this when it is pressed */
  onOpen?: () => void;
  /** Formats every time: `45h 10m`, past 100 hours `4d 12h` by default */
  formatDuration?: (ms: number) => string;
  /** Shows placeholders while the time loads */
  loading?: boolean;
  /** Message shown instead of the split when the time could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<TimeSplitLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-time-split-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-time-split-icon-radius, var(--ae-tile-radius))',
  },
});

function sliceStyle(slice: TimeSplitSlice) {
  return slice.color ? ({ '--time-split-color': slice.color } as React.CSSProperties) : undefined;
}

function sectionStyle(slice: TimeSplitSlice) {
  return { ...sliceStyle(slice), '--time-split-slice-ticks': slice.ticks } as React.CSSProperties;
}

/** Where an agent's time went over a period: the total, a thin strip of ticks split into parts, and every part's time and share */
export const TimeSplit = memo(function TimeSplit({
  parts,
  title,
  icon,
  live = false,
  livePart,
  ticks,
  activePart,
  defaultActivePart,
  onActivePartChange,
  onOpen,
  formatDuration: formatDurationProp,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: TimeSplitProps) {
  const labels = useMemo(() => ({ ...DEFAULT_TIME_SPLIT_LABELS, ...labelsProp }), [labelsProp]);
  const format = formatDurationProp ?? defaultFormatTimeSplitDuration;
  const titleId = useId();
  const totalId = useId();
  const layout = useMemo(() => layoutTimeSplit(parts, ticks, labels), [parts, ticks, labels]);
  const { slices, total } = layout;
  const [selected, setSelected] = useUncontrolled<string | null>({
    value: activePart,
    defaultValue: defaultActivePart,
    finalValue: null,
    onChange: onActivePartChange,
  });
  const [pointed, setPointed] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const pressing = useRef(false);
  const [crowded, setCrowded] = useState(false);
  const [stacked, setStacked] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const legendRef = useRef<HTMLSpanElement>(null);
  const ready = !loading && !error && total > 0;

  const selectedId = useMemo(() => {
    if (selected === null || selected === undefined) {
      return null;
    }
    const slice = slices.find((item) => item.partIds.includes(selected) || item.id === selected);
    return slice ? slice.id : null;
  }, [selected, slices]);
  const previewId = focused ?? pointed;
  const activeId = previewId ?? selectedId;

  const liveId = useMemo(() => {
    if (!live) {
      return null;
    }
    const id = livePart ?? parts[0]?.id;
    const slice = slices.find((item) => id !== undefined && item.partIds.includes(id));
    return slice && slice.ticks > 0 ? slice.id : null;
  }, [live, livePart, parts, slices]);

  useIsomorphicEffect(() => {
    const top = topRef.current;
    const legend = legendRef.current;
    const value = totalRef.current;
    const list = listRef.current;
    if (!ready || !top || !legend || !value || !list || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const times = Array.from(list.getElementsByClassName(classes.time)) as HTMLElement[];
    const measure = () => {
      if (top.clientWidth === 0) {
        return;
      }
      const gap = parseFloat(getComputedStyle(top).columnGap) || 0;
      setCrowded(legend.scrollWidth > top.clientWidth - value.scrollWidth - gap);
      const partGap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const needed = times.reduce((sum, time) => {
        const inset = parseFloat(
          getComputedStyle(time.parentElement as HTMLElement).paddingInlineStart
        );
        return sum + time.scrollWidth + (inset || 0) + partGap;
      }, -partGap);
      setStacked(needed > list.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(top);
    observer.observe(legend);
    observer.observe(list);
    times.forEach((time) => observer.observe(time));
    measure();
    return () => observer.disconnect();
  }, [ready, slices, format]);

  const point = (id: string | null) => (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') {
      setPointed(id);
    }
  };

  const toggle = (slice: TimeSplitSlice) => () => {
    pressing.current = false;
    setSelected(selectedId === slice.id ? null : slice.id);
  };

  const dimmed = (slice: TimeSplitSlice) =>
    (activeId !== null && activeId !== slice.id) || undefined;
  const isActive = (slice: TimeSplitSlice) => activeId === slice.id || undefined;

  const describe = (slice: TimeSplitSlice) => {
    const text = labels.part(slice.label, format(slice.ms), formatTimeSplitShare(slice, labels));
    return liveId === slice.id ? `${text}, ${labels.live}` : text;
  };

  const renderStrip = () => (
    <Progress.Root
      className={classes.strip}
      aria-hidden
      style={{ '--time-split-ticks': layout.ticks } as React.CSSProperties}
    >
      {slices
        .filter((slice) => slice.ticks > 0)
        .map((slice) => (
          <Progress.Section
            key={slice.id}
            value={(slice.ticks / layout.ticks) * 100}
            withAria={false}
            color="var(--time-split-color)"
            className={classes.section}
            data-tone={slice.tone}
            data-dimmed={dimmed(slice)}
            data-live={liveId === slice.id || undefined}
            style={sectionStyle(slice)}
            onPointerEnter={point(slice.id)}
            onPointerLeave={point(null)}
            onClick={toggle(slice)}
          />
        ))}
    </Progress.Root>
  );

  const renderParts = () => (
    <ul ref={listRef} className={classes.parts} aria-labelledby={`${titleId} ${totalId}`}>
      {slices.map((slice) => {
        const share = formatTimeSplitShare(slice, labels);
        return (
          <li key={slice.id} className={classes.item}>
            <UnstyledButton
              className={classes.part}
              data-tone={slice.tone}
              data-active={isActive(slice)}
              data-dimmed={dimmed(slice)}
              data-live={liveId === slice.id || undefined}
              style={sliceStyle(slice)}
              aria-pressed={selectedId === slice.id}
              title={`${slice.label} · ${format(slice.ms)} · ${share}`}
              onClick={toggle(slice)}
              onKeyDown={(event: React.KeyboardEvent) => {
                if (event.key === 'Escape' && selectedId !== null) {
                  event.stopPropagation();
                  setSelected(null);
                }
              }}
              onPointerDown={() => {
                pressing.current = true;
              }}
              onFocus={() => {
                if (!pressing.current) {
                  setFocused(slice.id);
                }
                pressing.current = false;
              }}
              onBlur={() => setFocused(null)}
              onPointerEnter={point(slice.id)}
              onPointerLeave={point(null)}
            >
              <VisuallyHidden component="span">{describe(slice)}</VisuallyHidden>
              <span className={classes.time} aria-hidden>
                {format(slice.ms)}
              </span>
              <span className={classes.share} aria-hidden>
                {share}
                <span className={classes.name} dir="auto">
                  {` · ${slice.label}`}
                </span>
              </span>
            </UnstyledButton>
          </li>
        );
      })}
    </ul>
  );

  const renderLoading = () => (
    <>
      <div className={classes.top}>
        <Skeleton className={classes.skeletonTotal} />
      </div>
      <Skeleton className={classes.skeletonStrip} />
      <div className={classes.parts}>
        {Array.from({ length: TIME_SPLIT_MAX_PARTS }, (_, index) => (
          <Skeleton key={index} className={classes.skeletonPart} />
        ))}
      </div>
    </>
  );

  const renderBody = () => {
    if (loading) {
      return renderLoading();
    }
    if (total <= 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconStopwatch />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <>
        <div ref={topRef} className={classes.top}>
          <span ref={totalRef} id={totalId} className={classes.total}>
            <VisuallyHidden component="span">{`${labels.total} `}</VisuallyHidden>
            {format(total)}
          </span>
          <span ref={legendRef} className={classes.legend} aria-hidden>
            {slices.map((slice) => (
              <span
                key={slice.id}
                className={classes.legendItem}
                data-tone={slice.tone}
                data-active={isActive(slice)}
                data-dimmed={dimmed(slice)}
                style={sliceStyle(slice)}
              >
                <span className={classes.swatch} />
                {slice.label}
              </span>
            ))}
          </span>
        </div>
        {renderStrip()}
        {renderParts()}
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
          {icon ?? <IconStopwatch />}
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
        <ErrorMessage
          layout="row"
          fullWidth
          message={error}
          onRetry={onRetry}
          labels={labels.retry ? { retry: labels.retry } : undefined}
        />
      ) : (
        <Paper
          variant="card"
          className={classes.panel}
          data-crowded={(ready && crowded) || undefined}
          data-stacked={(ready && stacked) || undefined}
          data-state={loading ? 'loading' : total > 0 ? 'ready' : 'empty'}
          data-preview={(ready && previewId !== null) || undefined}
          aria-busy={loading || undefined}
          aria-label={loading ? labels.loading : undefined}
        >
          {renderBody()}
        </Paper>
      )}
    </Box>
  );
});

TimeSplit.displayName = 'TimeSplit';
