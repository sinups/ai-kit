import React, { memo, useId, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Divider,
  EmptyState,
  Loader,
  Paper,
  Skeleton,
  Text,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { useInterval, useUncontrolled } from '@mantine/hooks';
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconArrowRight,
  IconLock,
  IconNotes,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { usePendingActions } from '../hooks/use-pending-actions';
import { toDate } from '../sessions/format-relative-time';
import type { SessionDate } from '../sessions/types';
import { cx } from '../utils/cx';
import { getErrorMessage } from '../utils/error-message';
import {
  DEFAULT_CHANGE_LEDGER_LABELS,
  entryName,
  formatChangeTime,
  getChainMarks,
  isReversible,
  planRedo,
  planUndo,
  sortChangeLedgerEntries,
  type ChangeLedgerEntry,
  type ChangeLedgerLabels,
} from './change-ledger';
import classes from './ChangeLedger.module.css';

export interface ChangeLedgerProps {
  /** Every change the agent made, in any order; the newest is shown first and new ids slide in at the top */
  entries: ChangeLedgerEntry[];
  /** Heading of the ledger; `labels.title` by default */
  title?: React.ReactNode;
  /** Who made the changes, shown next to the heading */
  agent?: React.ReactNode;
  /** Controlled ids of the undone changes */
  undone?: string[];
  /** Ids of the undone changes in uncontrolled mode */
  defaultUndone?: string[];
  /** Called with the new ids of the undone changes after an undo or a redo succeeds */
  onUndoneChange?: (undone: string[]) => void;
  /** Reverts the change and its reversible dependents; adds Undo to every reversible change. The row is marked undone once the promise resolves; a rejection is shown under the list */
  onUndo?: (ids: string[]) => void | Promise<void>;
  /** Reapplies the change and the undone changes it builds on; adds Redo to undone changes */
  onRedo?: (ids: string[]) => void | Promise<void>;
  /** Lights up a change and what builds on it, as if its Undo were pointed at, for a walkthrough */
  pointAt?: string | null;
  /** Reference time of "2m ago"; the current time, refreshed every 30 seconds, by default */
  now?: SessionDate;
  /** Locale of the relative times, `en` by default; English uses the narrow form `2m ago` */
  locale?: string;
  /** Formats the time of a change instead of the relative time */
  formatTime?: (at: Date, now: Date) => string;
  /** Shows placeholder rows while the changes load */
  loading?: boolean;
  /** Message shown instead of the list when the changes could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<ChangeLedgerLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 3;
const CASCADE_STEP = 110;
const CASCADE_SPAN = 140;
const TICK = 30_000;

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

function systemInitial(system: string) {
  return system.trim().charAt(0).toUpperCase();
}

const TILE_VARS = () => ({
  root: {
    '--ti-size': 'var(--ae-change-ledger-icon-size, var(--ae-tile-size))',
    '--ti-radius': 'var(--ae-change-ledger-icon-radius, var(--ae-tile-radius))',
  },
});

/** Ledger of what an agent changed in external systems, with an undo that shows what goes with it */
export const ChangeLedger = memo(function ChangeLedger({
  entries,
  title,
  agent,
  undone: undoneProp,
  defaultUndone,
  onUndoneChange,
  onUndo,
  onRedo,
  pointAt,
  now: nowProp,
  locale = 'en',
  formatTime,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ChangeLedgerProps) {
  const labels = { ...DEFAULT_CHANGE_LEDGER_LABELS, ...labelsProp };
  const titleId = useId();
  const [undone, setUndone] = useUncontrolled<string[]>({
    value: undoneProp,
    defaultValue: defaultUndone,
    finalValue: [],
    onChange: onUndoneChange,
  });
  const undoneRef = useRef(undone);
  undoneRef.current = undone;
  const [pointed, setPointed] = useState<string | null>(null);
  const [cascade, setCascade] = useState<Map<string, number>>(() => new Map());
  const [, setTick] = useState(0);
  useInterval(() => setTick((value) => value + 1), TICK, { autoInvoke: nowProp === undefined });
  const { isPending, tryRun, error: actionError } = usePendingActions(labels.undoError);
  const initialIds = useRef<Set<string> | null>(null);
  const rowRefs = useRef(new Map<string, HTMLLIElement>());

  if (initialIds.current === null && !loading) {
    initialIds.current = new Set(entries.map((entry) => entry.id));
  }

  const sorted = sortChangeLedgerEntries(entries);
  const undoneSet = new Set(undone);
  const activePointer = pointed ?? pointAt ?? null;
  const marks = getChainMarks(entries, activePointer, undone);
  const nowDate = toDate(nowProp ?? new Date());
  const undoneCount = sorted.filter((entry) => undoneSet.has(entry.id)).length;

  const focusRow = (id: string) => {
    window.requestAnimationFrame(() => rowRefs.current.get(id)?.focus());
  };

  const startCascade = (ids: string[]) => {
    const step = ids.length > 1 ? Math.min(CASCADE_STEP, CASCADE_SPAN / (ids.length - 1)) : 0;
    setCascade(new Map(ids.map((id, index) => [id, Math.round(index * step)])));
  };

  const pointWithMouse = (id: string | null) => (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') {
      setPointed(id);
    }
  };

  const undo = async (entry: ChangeLedgerEntry) => {
    if (!onUndo) {
      return;
    }
    const { ids } = planUndo(entries, entry.id, undoneRef.current);
    const done = await tryRun(`undo:${entry.id}`, () => onUndo(ids), { exclusive: true });
    setPointed(null);
    if (!done) {
      return;
    }
    startCascade(ids);
    setUndone([...new Set([...undoneRef.current, ...ids])]);
    if (!onRedo) {
      focusRow(entry.id);
    }
  };

  const redo = async (entry: ChangeLedgerEntry) => {
    if (!onRedo) {
      return;
    }
    const ids = planRedo(entries, entry.id, undoneRef.current);
    const done = await tryRun(
      `redo:${entry.id}`,
      async () => {
        try {
          await onRedo(ids);
        } catch (reason) {
          throw new Error(getErrorMessage(reason, labels.redoError));
        }
      },
      { exclusive: true }
    );
    if (!done) {
      return;
    }
    startCascade([...ids].reverse());
    setUndone(undoneRef.current.filter((id) => !ids.includes(id)));
    if (!onUndo) {
      focusRow(entry.id);
    }
  };

  const formatAt = (at: SessionDate) => {
    const date = toDate(at);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return formatTime ? formatTime(date, nowDate) : formatChangeTime(at, nowDate, locale);
  };

  const renderRow = (entry: ChangeLedgerEntry) => {
    const isUndone = undoneSet.has(entry.id);
    const reversible = isReversible(entry);
    const action = isUndone ? (onRedo ? 'redo' : null) : reversible && onUndo ? 'undo' : null;
    const mark = marks.get(entry.id);
    const previewed = activePointer === entry.id && action === 'undo';
    const name = entryName(entry);
    const pending = isPending(`${action}:${entry.id}`);
    const delay = cascade.get(entry.id);
    const dependents = action === 'undo' ? planUndo(entries, entry.id, undone).also.length : 0;

    return (
      <li
        key={entry.id}
        ref={(node) => {
          if (node) {
            rowRefs.current.set(entry.id, node);
          } else {
            rowRefs.current.delete(entry.id);
          }
        }}
        tabIndex={-1}
        className={classes.row}
        data-initial={initialIds.current?.has(entry.id) || undefined}
        data-undone={isUndone || undefined}
        data-preview={previewed || undefined}
        data-chain={mark}
        data-actionable={action ? true : undefined}
        style={
          delay === undefined
            ? undefined
            : ({ '--change-ledger-delay': `${delay}ms` } as React.CSSProperties)
        }
      >
        <Divider className={classes.rule} aria-hidden />
        <ThemeIcon variant="tile" className={classes.icon} vars={TILE_VARS} aria-hidden>
          {entry.icon ?? systemInitial(entry.system)}
        </ThemeIcon>
        <div className={classes.main}>
          <span className={classes.what} title={name}>
            <span className={classes.action} dir="auto">
              {entry.action}
            </span>
            {entry.target && (
              <span className={classes.target} dir="auto">
                {entry.target}
              </span>
            )}
            <span className={classes.strike} aria-hidden />
          </span>
          {entry.change ? (
            <span className={classes.change} title={`${entry.change[0]} → ${entry.change[1]}`}>
              <span className={classes.before} dir="auto">
                {entry.change[0]}
              </span>
              <IconArrowRight size={12} className={classes.arrow} aria-hidden />
              <VisuallyHidden component="span">{` ${labels.to} `}</VisuallyHidden>
              <span className={classes.after} dir="auto">
                {entry.change[1]}
              </span>
            </span>
          ) : entry.detail ? (
            <span className={cx(classes.change, classes.detail)} title={entry.detail} dir="auto">
              {entry.detail}
            </span>
          ) : null}
        </div>
        <div className={classes.end}>
          <span className={classes.time} data-replaceable={action ? true : undefined}>
            {isUndone ? (
              labels.undone
            ) : (
              <>
                {formatAt(entry.at)}
                <span className={classes.system}>{` · ${entry.system}`}</span>
              </>
            )}
          </span>
          {mark && (
            <Badge
              size="sm"
              variant="light"
              color={mark === 'also' ? 'var(--ae-info)' : 'var(--ae-warning)'}
              className={classes.flag}
              leftSection={mark === 'kept' ? <IconLock size={12} aria-hidden /> : undefined}
            >
              {mark === 'also' ? labels.alsoUndone : labels.cantUndo}
            </Badge>
          )}
          {action && (
            <Button
              size="xs"
              variant={previewed ? 'light' : 'subtle'}
              color={previewed ? 'var(--ae-info)' : 'gray'}
              className={classes.act}
              classNames={{ section: classes.actSection }}
              aria-busy={pending || undefined}
              data-pending={pending || undefined}
              leftSection={
                pending ? (
                  <Loader size={12} color="currentColor" className={classes.loader} aria-hidden />
                ) : action === 'undo' ? (
                  <IconArrowBackUp size={13} aria-hidden />
                ) : (
                  <IconArrowForwardUp size={13} aria-hidden />
                )
              }
              aria-label={
                action === 'undo' ? labels.undoAction(name, dependents) : labels.redoAction(name)
              }
              onPointerEnter={action === 'undo' ? pointWithMouse(entry.id) : undefined}
              onPointerLeave={action === 'undo' ? pointWithMouse(null) : undefined}
              onFocus={action === 'undo' ? () => setPointed(entry.id) : undefined}
              onBlur={() => setPointed(null)}
              onClick={() => (action === 'undo' ? undo(entry) : redo(entry))}
            >
              <span className={classes.actLabel}>
                {action === 'undo' ? labels.undo : labels.redo}
              </span>
            </Button>
          )}
        </div>
      </li>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <ol className={classes.list} aria-label={labels.loading} aria-busy>
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <li key={index} className={classes.row} data-initial>
              <Skeleton className={classes.skeletonIcon} />
              <div className={classes.main}>
                <Skeleton className={classes.skeletonLine} />
                <Skeleton className={classes.skeletonLine} data-short />
              </div>
            </li>
          ))}
        </ol>
      );
    }
    if (error) {
      return (
        <ErrorMessage
          layout="row"
          fullWidth
          message={error}
          onRetry={onRetry}
          className={classes.error}
        />
      );
    }
    if (sorted.length === 0) {
      return (
        <EmptyState
          className={classes.empty}
          icon={<IconNotes />}
          title={labels.empty}
          description={labels.emptyDescription}
        />
      );
    }
    return (
      <ol className={classes.list} aria-labelledby={titleId}>
        {sorted.map(renderRow)}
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
        <IconNotes size={16} className={classes.mark} aria-hidden />
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {agent && <span className={classes.agent}>{agent}</span>}
        {!loading && !error && sorted.length > 0 && (
          <span className={classes.summary} aria-live="polite">
            <span>{emphasizeCount(labels.changes(sorted.length), sorted.length)}</span>
            {undoneCount > 0 && (
              <span key="undone" className={classes.undoneCount}>
                <VisuallyHidden component="span">{labels.summarySeparator}</VisuallyHidden>
                {emphasizeCount(labels.undoneCount(undoneCount), undoneCount)}
              </span>
            )}
          </span>
        )}
      </div>
      <Paper variant="card" className={classes.panel}>
        {renderBody()}
      </Paper>
      {actionError && (
        <Text component="p" role="alert" className={classes.actionError}>
          {actionError}
        </Text>
      )}
    </Box>
  );
});

ChangeLedger.displayName = 'ChangeLedger';
