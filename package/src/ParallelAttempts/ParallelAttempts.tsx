import React, { memo, useId, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  EmptyState,
  Paper,
  Progress,
  Skeleton,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { IconAlignLeft, IconCheck } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { TaskElapsed } from '../tasks/TaskMeta';
import { cx } from '../utils/cx';
import {
  DEFAULT_PARALLEL_ATTEMPTS_LABELS,
  defaultFormatCost,
  getBarPercent,
  getBestAttempt,
  getTotalCost,
  isPickable,
  isSettled,
  modelName,
  resolvePicked,
  toTaskStatus,
  type ParallelAttempt,
  type ParallelAttemptsLabels,
} from './parallel-attempts';
import classes from './ParallelAttempts.module.css';

export interface ParallelAttemptsProps {
  /** Every attempt at the task, in the order the rows show */
  attempts: ParallelAttempt[];
  /** What all of the attempts try to do, shown next to the heading */
  task?: string;
  /** Heading; `labels.title` with the number of attempts, `Best of 3`, by default */
  title?: React.ReactNode;
  /** Controlled id of the attempt in use; `null` for none */
  picked?: string | null;
  /** Id of the attempt in use in uncontrolled mode; without it, or while it is not a done attempt, the best one is picked once all are settled */
  defaultPicked?: string | null;
  /** Called with the attempt picked with Use this one */
  onPick?: (attempt: ParallelAttempt) => void;
  /** Picks the best finished attempt on its own when nothing is picked, `true` by default */
  autoPick?: boolean;
  /** Hides Use this one; the attempt in use is still marked */
  readOnly?: boolean;
  /** Formats every cost, US dollars by default */
  formatCost?: (amount: number) => string;
  /** Shows placeholder rows while the attempts load */
  loading?: boolean;
  /** Message shown instead of the rows when the attempts could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<ParallelAttemptsLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 3;
const STAGGER_LIMIT = 4;

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-parallel-attempts-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-parallel-attempts-icon-radius, var(--ae-tile-radius))',
  },
});

function emphasizeCount(text: string, count: number) {
  const value = String(count);
  const index = text.indexOf(value);
  if (index === -1) {
    return text;
  }
  return (
    <>
      {text.slice(0, index)}
      <b className={classes.count}>{value}</b>
      {text.slice(index + value.length)}
    </>
  );
}

function modelInitial(name: string) {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}

/** Several attempts at one task racing side by side, each with its model, live step, bar, score and cost; the best is picked */
export const ParallelAttempts = memo(function ParallelAttempts({
  attempts,
  task,
  title,
  picked: pickedProp,
  defaultPicked,
  onPick,
  autoPick = true,
  readOnly = false,
  formatCost = defaultFormatCost,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ParallelAttemptsProps) {
  const labels = { ...DEFAULT_PARALLEL_ATTEMPTS_LABELS, ...labelsProp };
  const titleId = useId();
  const [innerPicked, setInnerPicked] = useState<string | null | undefined>(defaultPicked);
  const ownPicked =
    typeof innerPicked === 'string' &&
    !attempts.some((attempt) => attempt.id === innerPicked && isPickable(attempt))
      ? undefined
      : innerPicked;
  const picked = resolvePicked(
    attempts,
    pickedProp !== undefined ? pickedProp : ownPicked,
    autoPick
  );
  const best = getBestAttempt(attempts);
  const finished = attempts.filter(isSettled).length;
  const totalCost = getTotalCost(attempts);
  const ready = !loading && !error && attempts.length > 0;

  const pick = (attempt: ParallelAttempt) => {
    if (attempt.id === picked) {
      return;
    }
    if (pickedProp === undefined) {
      setInnerPicked(attempt.id);
    }
    onPick?.(attempt);
  };

  const renderScore = (attempt: ParallelAttempt, isBest: boolean) => {
    switch (attempt.status) {
      case 'running':
        return (
          <span className={classes.percent}>
            <VisuallyHidden component="span">{`${labels.progress} `}</VisuallyHidden>
            {`${Math.round(getBarPercent(attempt))}%`}
          </span>
        );
      case 'done':
        return (
          <>
            {isBest && (
              <Badge size="xs" variant="light" color="var(--ae-success)" className={classes.best}>
                {labels.best}
              </Badge>
            )}
            {attempt.score === undefined ? (
              <span className={classes.word}>{labels.finished}</span>
            ) : (
              <span className={classes.score}>
                <VisuallyHidden component="span">{`${labels.score} `}</VisuallyHidden>
                {Math.round(attempt.score)}
              </span>
            )}
          </>
        );
      case 'failed':
        return (
          <span className={classes.word} data-tone="danger">
            {labels.failed}
          </span>
        );
      case 'cancelled':
        return <span className={classes.word}>{labels.cancelled}</span>;
      default:
        return null;
    }
  };

  const renderLine = (attempt: ParallelAttempt) => {
    const text =
      attempt.status === 'queued'
        ? labels.queued
        : attempt.status === 'running'
          ? (attempt.step ?? labels.running)
          : (attempt.note ?? '');
    return (
      <span
        key={`${attempt.status}:${text}`}
        className={classes.line}
        data-status={attempt.status}
        title={text || undefined}
        dir="auto"
      >
        {text}
      </span>
    );
  };

  const renderMeta = (attempt: ParallelAttempt) => {
    const cost = attempt.cost === undefined ? undefined : formatCost(attempt.cost);
    const timed =
      isSettled(attempt) && attempt.startedAt !== undefined && attempt.endedAt !== undefined;
    if (!cost && !timed) {
      return null;
    }
    return (
      <>
        {timed && (
          <TaskElapsed
            task={{
              status: toTaskStatus(attempt.status),
              startedAt: attempt.startedAt,
              endedAt: attempt.endedAt,
            }}
          />
        )}
        {timed && cost && ' · '}
        {cost}
      </>
    );
  };

  const renderRow = (attempt: ParallelAttempt, index: number) => {
    const name = modelName(attempt.model);
    const isPicked = attempt.id === picked;
    const isBest = best?.id === attempt.id;
    const canPick = !readOnly && isPickable(attempt);
    const quiet =
      (picked !== null && !isPicked) ||
      attempt.status === 'queued' ||
      attempt.status === 'cancelled';
    const score = attempt.score === undefined ? undefined : Math.round(attempt.score);
    const fullName = attempt.approach ? `${name} · ${attempt.approach}` : name;

    return (
      <Paper
        component="li"
        variant="card"
        key={attempt.id}
        className={classes.row}
        data-status={attempt.status}
        data-picked={isPicked || undefined}
        data-best={isBest || undefined}
        data-quiet={quiet || undefined}
        data-pickable={canPick || undefined}
        style={
          { '--parallel-attempts-index': Math.min(index, STAGGER_LIMIT) } as React.CSSProperties
        }
      >
        <ThemeIcon variant="tile" className={classes.icon} vars={TILE_VARS} aria-hidden>
          {attempt.model.icon ?? modelInitial(attempt.model.name)}
        </ThemeIcon>
        <div className={classes.who}>
          <span className={classes.name} title={fullName}>
            <span className={classes.model} dir="auto">
              {name}
            </span>
            {attempt.approach && (
              <>
                <span className={classes.dot} aria-hidden>
                  ·
                </span>
                <VisuallyHidden component="span">, </VisuallyHidden>
                <span className={classes.approach} dir="auto">
                  {attempt.approach}
                </span>
              </>
            )}
          </span>
          {renderLine(attempt)}
        </div>
        <Progress
          value={getBarPercent(attempt)}
          aria-hidden
          classNames={{ root: classes.bar, section: classes.fill }}
        />
        <div className={classes.end}>
          <span className={classes.result}>{renderScore(attempt, isBest)}</span>
          <span className={classes.metaSlot}>
            <span
              className={classes.meta}
              data-replaceable={canPick || undefined}
              data-hidden={isPicked || undefined}
            >
              {renderMeta(attempt)}
            </span>
            {canPick ? (
              <Button
                size="xs"
                variant="subtle"
                color={isPicked ? 'var(--ae-success)' : 'gray'}
                className={classes.use}
                classNames={{ section: classes.useSection }}
                aria-disabled={isPicked || undefined}
                aria-label={
                  isPicked ? labels.usingAction(name, score) : labels.useAction(name, score)
                }
                leftSection={isPicked ? <IconCheck size={13} aria-hidden /> : undefined}
                onClick={() => pick(attempt)}
              >
                {isPicked ? labels.inUse : labels.use}
              </Button>
            ) : isPicked ? (
              <span className={classes.inUse}>
                <IconCheck size={13} aria-hidden />
                {labels.inUse}
              </span>
            ) : null}
          </span>
        </div>
      </Paper>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <ol className={classes.list} aria-label={labels.loading} aria-busy>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Paper component="li" variant="card" key={index} className={classes.row} data-skeleton>
              <Skeleton className={classes.skeletonIcon} />
              <div className={classes.who}>
                <Skeleton className={classes.skeletonLine} />
                <Skeleton className={classes.skeletonLine} data-short />
              </div>
            </Paper>
          ))}
        </ol>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (attempts.length === 0) {
      return (
        <Paper variant="card" className={classes.notice}>
          <EmptyState
            className={classes.empty}
            icon={<IconAlignLeft />}
            title={labels.empty}
            description={labels.emptyDescription}
          />
        </Paper>
      );
    }
    return (
      <ol className={classes.list} aria-labelledby={titleId}>
        {attempts.map(renderRow)}
      </ol>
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
        <IconAlignLeft size={16} className={classes.mark} aria-hidden />
        <span id={titleId} className={classes.title}>
          {title ?? labels.title(attempts.length)}
        </span>
        {task && (
          <span className={classes.task} title={task} dir="auto">
            {task}
          </span>
        )}
        {ready && (
          <span className={classes.summary}>
            <span aria-live="polite">
              {emphasizeCount(labels.done(finished, attempts.length), finished)}
            </span>
            {totalCost !== undefined && (
              <span>
                <VisuallyHidden component="span">{`, ${labels.totalCost} `}</VisuallyHidden>
                <b className={classes.count}>{formatCost(totalCost)}</b>
              </span>
            )}
          </span>
        )}
      </div>
      {renderBody()}
    </Box>
  );
});

ParallelAttempts.displayName = 'ParallelAttempts';
