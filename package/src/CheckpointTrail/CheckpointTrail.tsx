import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  Paper,
  ScrollArea,
  Skeleton,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { IconArrowBackUp, IconFolder, IconGitBranch, IconGitCommit } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { TextShimmer } from '../TextShimmer/TextShimmer';
import { cx } from '../utils/cx';
import {
  canRewindByDefault,
  DEFAULT_CHECKPOINT_TRAIL_LABELS,
  defaultFormatCheckpointCost,
  defaultFormatCheckpointTime,
  getTotalCheckpointCost,
  layoutCheckpointTrail,
  type Checkpoint,
  type CheckpointTrailLabels,
  type CheckpointTrailRow,
} from './checkpoint-trail';
import classes from './CheckpointTrail.module.css';

export interface CheckpointTrailProps {
  /** Checkpoints in the order they were saved; pass them again whenever one is added or changes, and never drop the ones a rewind left behind */
  checkpoints: Checkpoint[];
  /** Id of the checkpoint the agent stands on, the last one by default; the way to it is drawn, everything off it fades back */
  head?: string;
  /** Called with the checkpoint picked with Rewind or Enter, usually to open `RewindDialog`; without it the trail is read-only */
  onRewind?: (checkpoint: Checkpoint) => void;
  /** Whether a checkpoint offers Rewind; by default every checkpoint but the head and the one in progress */
  canRewind?: (checkpoint: Checkpoint) => boolean;
  /** Heading, `labels.title` by default */
  title?: React.ReactNode;
  /** What the run is for, shown next to the heading */
  task?: string;
  /** Formats the time of a checkpoint since the start of the run, `1:05` by default */
  formatTime?: (ms: number) => string;
  /** Formats the total cost in the header, US dollars by default */
  formatCost?: (amount: number) => string;
  /** Rows shown before the list scrolls inside the card, `14` by default */
  maxRows?: number;
  /** Shows placeholder rows while the checkpoints load */
  loading?: boolean;
  /** Message shown instead of the rows when the checkpoints could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<CheckpointTrailLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 3;

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-checkpoint-trail-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-checkpoint-trail-icon-radius, var(--ae-tile-radius))',
  },
});

function segmentPath(row: CheckpointTrailRow) {
  const x = row.lane + 0.5;
  const y = row.index + 0.5;
  const px = row.parentLane + 0.5;
  const py = row.parentIndex + 0.5;
  if (row.lane === row.parentLane) {
    return `M${px} ${py}V${y}`;
  }
  return `M${px} ${py}C${px} ${py + 0.6} ${x} ${py + 0.4} ${x} ${py + 1}V${y}`;
}

/** The checkpoints of an agent run on a rail: a rewind opens a new attempt on its own lane, the attempt it left fades back but stays */
export const CheckpointTrail = memo(function CheckpointTrail({
  checkpoints,
  head,
  onRewind,
  canRewind,
  title,
  task,
  formatTime: formatTimeProp,
  formatCost: formatCostProp,
  maxRows = 14,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: CheckpointTrailProps) {
  const labels = { ...DEFAULT_CHECKPOINT_TRAIL_LABELS, ...labelsProp };
  const formatTime = formatTimeProp ?? defaultFormatCheckpointTime;
  const formatCost = formatCostProp ?? defaultFormatCheckpointCost;
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const layout = useMemo(() => layoutCheckpointTrail(checkpoints, head), [checkpoints, head]);
  const { rows, lanes, attempts, headId } = layout;
  const headIndex = rows.findIndex((row) => row.head);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [initialIds] = useState(() => new Set(checkpoints.map((checkpoint) => checkpoint.id)));
  const viewportRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const totalCost = getTotalCheckpointCost(checkpoints);
  const ready = !loading && !error && rows.length > 0;
  const interactive = Boolean(onRewind);
  const activeIndex =
    focusIndex !== null && focusIndex < rows.length
      ? focusIndex
      : headIndex >= 0
        ? headIndex
        : rows.length - 1;

  const isRewindable = (row: CheckpointTrailRow) =>
    interactive && (canRewind ? canRewind(row.checkpoint) : canRewindByDefault(row));

  useEffect(() => {
    const viewport = viewportRef.current;
    const element = headIndex >= 0 ? rowRefs.current[headIndex] : null;
    if (!viewport || !element || viewport.scrollHeight <= viewport.clientHeight) {
      return;
    }
    const top = element.offsetTop;
    const bottom = top + element.offsetHeight;
    if (top >= viewport.scrollTop && bottom <= viewport.scrollTop + viewport.clientHeight) {
      return;
    }
    viewport.scrollTo({
      top: Math.max(0, bottom - viewport.clientHeight / 2),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [headId, headIndex, rows.length, reducedMotion]);

  const moveFocus = (index: number) => {
    const next = Math.max(0, Math.min(rows.length - 1, index));
    setFocusIndex(next);
    rowRefs.current[next]?.focus();
  };

  const onRowKeyDown = (event: React.KeyboardEvent<HTMLLIElement>, row: CheckpointTrailRow) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(row.index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(row.index - 1);
        break;
      case 'Home':
        event.preventDefault();
        moveFocus(0);
        break;
      case 'End':
        event.preventDefault();
        moveFocus(rows.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (isRewindable(row)) {
          onRewind?.(row.checkpoint);
        }
        break;
      default:
    }
  };

  const describe = (row: CheckpointTrailRow, rewindable: boolean) => {
    const { checkpoint } = row;
    const parts = [checkpoint.title];
    if (row.attempt > 1) {
      parts.push(labels.attempt(row.attempt));
    }
    if (row.status === 'running') {
      parts.push(labels.running);
    } else if (row.status === 'failed') {
      parts.push(labels.failed);
    } else if (row.status === 'stopped') {
      parts.push(labels.stopped);
    }
    if (row.head) {
      parts.push(labels.current);
    } else if (!row.live) {
      parts.push(labels.leftBehind);
    }
    if (checkpoint.files !== undefined && row.status !== 'stopped') {
      parts.push(labels.files(checkpoint.files));
    }
    if (checkpoint.at !== undefined) {
      parts.push(formatTime(checkpoint.at));
    }
    const text = parts.join(', ');
    return rewindable ? `${text} – ${labels.rewindHint}` : text;
  };

  const renderMeta = (row: CheckpointTrailRow) => {
    const { checkpoint } = row;
    const showFiles = row.status !== 'stopped' && checkpoint.files !== undefined;
    return (
      <>
        {row.status === 'stopped' && <span>{labels.stopped}</span>}
        {showFiles && (
          <span className={classes.files}>
            <IconFolder size={12} aria-hidden />
            {labels.files(checkpoint.files!)}
          </span>
        )}
        {checkpoint.at !== undefined && (
          <span className={classes.time}>{formatTime(checkpoint.at)}</span>
        )}
      </>
    );
  };

  const renderRow = (row: CheckpointTrailRow) => {
    const { checkpoint } = row;
    const rewindable = isRewindable(row);
    const isNew = !initialIds.has(checkpoint.id);
    return (
      <li
        key={checkpoint.id}
        ref={(element) => {
          rowRefs.current[row.index] = element;
        }}
        className={classes.row}
        data-status={row.status}
        data-live={row.live || undefined}
        data-head={row.head || undefined}
        data-new={isNew || undefined}
        data-rewindable={rewindable || undefined}
        tabIndex={interactive ? (row.index === activeIndex ? 0 : -1) : undefined}
        aria-current={row.head ? 'step' : undefined}
        onFocus={(event) => {
          if (event.target === event.currentTarget) {
            setFocusIndex(row.index);
          }
        }}
        onKeyDown={interactive ? (event) => onRowKeyDown(event, row) : undefined}
        style={{ '--checkpoint-trail-lane': row.lane } as React.CSSProperties}
      >
        <VisuallyHidden component="span">{describe(row, rewindable)}</VisuallyHidden>
        <span className={classes.dot} aria-hidden />
        <ThemeIcon variant="tile" className={classes.icon} vars={TILE_VARS} aria-hidden>
          {checkpoint.icon ?? <IconGitCommit />}
        </ThemeIcon>
        <span className={classes.name} title={checkpoint.title} dir="auto" aria-hidden>
          {row.status === 'running' ? (
            <TextShimmer className={classes.shimmer}>{checkpoint.title}</TextShimmer>
          ) : (
            checkpoint.title
          )}
        </span>
        {row.opensAttempt && (
          <Badge size="xs" className={cx(classes.chip, classes.attempt)} aria-hidden>
            {labels.attempt(row.attempt)}
          </Badge>
        )}
        {row.status === 'failed' && (
          <StatusBadge
            status="error"
            size="xs"
            withIcon={false}
            label={labels.failed}
            className={classes.chip}
            aria-hidden
          />
        )}
        <span className={classes.meta} data-replaceable={rewindable || undefined} aria-hidden>
          {renderMeta(row)}
        </span>
        {rewindable && (
          <span className={classes.rewindSlot}>
            <Button
              size="xs"
              variant="default"
              className={classes.rewind}
              classNames={{ section: classes.rewindSection }}
              leftSection={<IconArrowBackUp size={12} />}
              tabIndex={-1}
              aria-hidden
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                setFocusIndex(row.index);
                rowRefs.current[row.index]?.focus();
                onRewind?.(checkpoint);
              }}
            >
              {labels.rewind}
            </Button>
          </span>
        )}
      </li>
    );
  };

  const renderSegments = () =>
    rows
      .filter((row) => row.parentIndex >= 0)
      .map((row) => (
        <path
          key={row.checkpoint.id}
          d={segmentPath(row)}
          className={classes.line}
          data-live={row.live || undefined}
          data-fork={row.lane !== row.parentLane || undefined}
          data-new={!initialIds.has(row.checkpoint.id) || undefined}
          vectorEffect="non-scaling-stroke"
        />
      ));

  const renderBody = () => {
    if (loading) {
      return (
        <ol className={classes.list} aria-label={labels.loading} aria-busy>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <li key={index} className={classes.row} data-skeleton>
              <Skeleton className={classes.skeletonDot} circle />
              <Skeleton className={classes.skeletonLine} data-index={index} />
            </li>
          ))}
        </ol>
      );
    }
    if (error) {
      return (
        <div className={classes.notice}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (rows.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconGitBranch />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <ScrollArea.Autosize
        className={classes.scroller}
        classNames={{ content: classes.scrollContent }}
        viewportRef={viewportRef}
        type="scroll"
        scrollbars="y"
        offsetScrollbars={false}
      >
        <ol
          className={classes.list}
          aria-labelledby={titleId}
          style={{ '--checkpoint-trail-rows': rows.length } as React.CSSProperties}
        >
          <svg
            className={classes.rail}
            viewBox={`0 0 ${lanes} ${rows.length}`}
            preserveAspectRatio="none"
            aria-hidden
            focusable="false"
          >
            {renderSegments()}
          </svg>
          {rows.map(renderRow)}
        </ol>
      </ScrollArea.Autosize>
    );
  };

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      aria-labelledby={titleId}
      data-attempts={attempts > 1 || undefined}
      style={
        {
          '--checkpoint-trail-lanes': Math.max(1, lanes),
          '--checkpoint-trail-max-rows': Math.max(1, maxRows),
          ...style,
        } as React.CSSProperties
      }
    >
      <div className={classes.header}>
        <IconGitBranch size={16} className={classes.mark} aria-hidden />
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {task && (
          <span className={classes.task} title={task} dir="auto">
            {task}
          </span>
        )}
        {ready && (
          <span className={classes.summary} aria-live="polite">
            {labels.checkpoints(rows.length)}
            {attempts > 1 && (
              <span className={classes.attempts}>
                <span className={classes.separator} aria-hidden>
                  {' · '}
                </span>
                <VisuallyHidden component="span">, </VisuallyHidden>
                {labels.attempts(attempts)}
              </span>
            )}
            {totalCost !== undefined && (
              <>
                <span className={classes.separator} aria-hidden>
                  {' · '}
                </span>
                <VisuallyHidden component="span">{`, ${labels.totalCost} `}</VisuallyHidden>
                {formatCost(totalCost)}
              </>
            )}
          </span>
        )}
      </div>
      {renderBody()}
    </Paper>
  );
});

CheckpointTrail.displayName = 'CheckpointTrail';
