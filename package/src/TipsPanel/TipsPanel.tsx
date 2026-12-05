import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Button,
  Divider,
  EmptyState,
  Paper,
  ScrollArea,
  SimpleGrid,
  Skeleton,
} from '@mantine/core';
import { IconBulb, IconCircleCheckFilled } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import classes from './TipsPanel.module.css';

export interface TipsPanelTip {
  /** Stable tip id, unique in `tips`; `done` and `onChange` speak in these ids */
  id: string;
  /** Short name of the feature, one line where it fits */
  title: string;
  /** One or two sentences on what the feature gives; may hold a `Kbd` */
  description?: React.ReactNode;
  /** Text of the one action of the tip, a verb: `Invite`, `Try it`, `Connect` */
  actionLabel: string;
  /** Text of the done mark once the action is taken, `labels.done` by default: `Invite sent`, `Connected` */
  doneLabel?: string;
  /** Draws the action as the filled primary button; keep it to one tip per panel */
  primary?: boolean;
  /** The tip is taken; followed on every render while neither `done` nor `defaultDone` is given, so tips that arrive after `loading` keep their state */
  done?: boolean;
  /** Runs the action of this tip instead of the panel `onAction`; a returned promise keeps the button busy, marks the tip done when it resolves and leaves it open with an error when it rejects */
  onAction?: (tip: TipsPanelTip) => void | Promise<unknown>;
}

export interface TipsPanelLabels {
  /** Heading of the panel and its accessible name, `Tips` by default */
  title: string;
  /** Counter in the head, `{done}` and `{total}` are replaced */
  count: string;
  /** Done mark of a tip without its own `doneLabel`, `Done` by default */
  done: string;
  /** Text of the close button in the foot, shown with `onClose` */
  close: string;
  /** Line under the action when its promise rejected */
  actionFailed: string;
  /** Accessible name of the placeholder tiles while `loading` */
  loading: string;
  /** Title of the empty state when there are no tips */
  emptyTitle: string;
  /** Text of the empty state when there are no tips */
  emptyDescription: string;
}

export const DEFAULT_TIPS_PANEL_LABELS: TipsPanelLabels = {
  title: 'Tips',
  count: '{done}/{total} done',
  done: 'Done',
  close: 'Close',
  actionFailed: 'That did not work. Try again.',
  loading: 'Loading tips',
  emptyTitle: 'No tips right now',
  emptyDescription: 'New tips show up here as features arrive.',
};

export interface TipsPanelProps {
  /** Tips in the order they show, row by row */
  tips: TipsPanelTip[];
  /** Controlled ids of the taken tips */
  done?: string[];
  /** Ids taken at mount when `done` is not given; without it the panel follows the tips with `done: true` plus the tips taken in it */
  defaultDone?: string[];
  /** Called with the ids of all taken tips, in the order of `tips`, after a tip is taken */
  onChange?: (done: string[]) => void;
  /** Runs the action of every tip without its own `onAction`; a returned promise keeps the button busy until it settles */
  onAction?: (tip: TipsPanelTip) => void | Promise<unknown>;
  /** Shows the foot with a Close button */
  onClose?: () => void;
  /** Height the list of tips grows to before it scrolls, `420` by default */
  maxHeight?: number | string;
  /** Shows placeholder tiles while the tips load */
  loading?: boolean;
  /** Message shown instead of the tips when they failed to load */
  error?: string;
  /** Shows Retry next to `error` */
  onRetry?: () => void;
  /** Locale of the numbers in the counter, the locale of the runtime by default */
  locale?: string;
  /** Overrides of the default English labels */
  labels?: Partial<TipsPanelLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const COLS = { base: 1, '380px': 2, '560px': 3 };
const SKELETON_TILES = 3;
const MAX_STAGGER = 8;

const quietActionVars = () => ({
  root: {
    '--button-bg': 'var(--tips-panel-action-bg)',
    '--button-hover': 'var(--tips-panel-action-hover)',
  },
});

const isPromise = (value: unknown): value is Promise<unknown> =>
  typeof (value as Promise<unknown> | undefined)?.then === 'function';

export const TipsPanel = memo(function TipsPanel({
  tips,
  done,
  defaultDone,
  onChange,
  onAction,
  onClose,
  maxHeight = 420,
  loading = false,
  error,
  onRetry,
  locale,
  labels: labelsProp,
  className,
  style,
}: TipsPanelProps) {
  const labels = { ...DEFAULT_TIPS_PANEL_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const [localDone, setLocalDone] = useState<string[]>(() => defaultDone ?? []);
  const followsTips = done === undefined && defaultDone === undefined;
  const doneIds = useMemo(() => {
    if (done !== undefined) {
      return done;
    }
    if (!followsTips) {
      return localDone;
    }
    const taken = new Set(localDone);
    return tips.filter((tip) => tip.done || taken.has(tip.id)).map((tip) => tip.id);
  }, [done, followsTips, localDone, tips]);
  const doneSet = useMemo(() => new Set(doneIds), [doneIds]);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [pending, setPending] = useState<ReadonlySet<string>>(() => new Set());
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const latestDone = useRef(doneIds);
  const marks = useRef(new Map<string, HTMLElement>());
  const focusTarget = useRef<string | undefined>(undefined);
  const mounted = useRef(true);

  useEffect(() => {
    latestDone.current = doneIds;
  }, [doneIds]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const id = focusTarget.current;
    if (!id || !doneSet.has(id)) {
      return;
    }
    focusTarget.current = undefined;
    const active = document.activeElement;
    if (!active || active === document.body) {
      marks.current.get(id)?.focus();
    }
  }, [doneSet]);

  const toggle = (set: ReadonlySet<string>, id: string, on: boolean) => {
    const next = new Set(set);
    if (on) {
      next.add(id);
    } else {
      next.delete(id);
    }
    return next;
  };

  const markDone = (id: string) => {
    const next = new Set(latestDone.current);
    next.add(id);
    const ordered = tips.filter((tip) => next.has(tip.id)).map((tip) => tip.id);
    latestDone.current = ordered;
    setFresh((current) => toggle(current, id, true));
    if (done === undefined) {
      setLocalDone(ordered);
    }
    onChange?.(ordered);
  };

  const take = (tip: TipsPanelTip, event: React.MouseEvent<HTMLButtonElement>) => {
    if (pending.has(tip.id) || doneSet.has(tip.id)) {
      return;
    }
    if (event.currentTarget === document.activeElement) {
      focusTarget.current = tip.id;
    }
    setFailed((current) => toggle(current, tip.id, false));
    const result = (tip.onAction ?? onAction)?.(tip);
    if (!isPromise(result)) {
      markDone(tip.id);
      return;
    }
    setPending((current) => toggle(current, tip.id, true));
    result.then(
      () => {
        if (!mounted.current) {
          return;
        }
        setPending((current) => toggle(current, tip.id, false));
        markDone(tip.id);
      },
      () => {
        if (!mounted.current) {
          return;
        }
        focusTarget.current = undefined;
        setPending((current) => toggle(current, tip.id, false));
        setFailed((current) => toggle(current, tip.id, true));
      }
    );
  };

  const format = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const total = tips.length;
  const count = tips.filter((tip) => doneSet.has(tip.id)).length;
  const showTips = !loading && !error && total > 0;

  const renderTip = (tip: TipsPanelTip, index: number) => {
    const isDone = doneSet.has(tip.id);
    const isPending = pending.has(tip.id);
    const tipTitleId = `${baseId}-${tip.id}`;
    return (
      <div
        key={tip.id}
        role="listitem"
        className={classes.tip}
        data-done={isDone || undefined}
        style={{ '--tips-panel-index': Math.min(index, MAX_STAGGER) } as React.CSSProperties}
      >
        <p className={classes.tipTitle} id={tipTitleId} dir="auto">
          {tip.title}
        </p>
        {tip.description !== undefined && (
          <div className={classes.tipText} dir="auto">
            {tip.description}
          </div>
        )}
        {!isDone && failed.has(tip.id) && (
          <p className={classes.failed} role="alert">
            {labels.actionFailed}
          </p>
        )}
        <div className={classes.action}>
          {isDone ? (
            <span
              ref={(node) => {
                if (node) {
                  marks.current.set(tip.id, node);
                } else {
                  marks.current.delete(tip.id);
                }
              }}
              className={classes.done}
              role="status"
              tabIndex={-1}
              data-fresh={fresh.has(tip.id) || undefined}
            >
              <IconCircleCheckFilled className={classes.doneIcon} size={16} aria-hidden />
              <span dir="auto">{tip.doneLabel ?? labels.done}</span>
            </span>
          ) : (
            <Button
              className={classes.button}
              size="sm"
              variant={tip.primary ? 'filled' : 'default'}
              vars={tip.primary ? undefined : quietActionVars}
              aria-describedby={tipTitleId}
              aria-disabled={isPending || undefined}
              aria-busy={isPending || undefined}
              data-disabled={isPending || undefined}
              data-pending={isPending || undefined}
              onClick={(event) => take(tip, event)}
            >
              <span className={classes.label}>
                {tip.actionLabel}
                {isPending && (
                  <span className={classes.busy}>
                    <Spinner size={12} />
                  </span>
                )}
              </span>
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderBody = () => {
    if (loading) {
      return (
        <SimpleGrid
          type="container"
          cols={COLS}
          spacing="sm"
          classNames={{ root: classes.grid }}
          role="group"
          aria-busy
          aria-label={labels.loading}
        >
          {Array.from({ length: SKELETON_TILES }, (_, index) => (
            <Skeleton key={index} className={classes.skeleton} />
          ))}
        </SimpleGrid>
      );
    }
    if (error) {
      return (
        <div className={classes.message}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (total === 0) {
      return (
        <div className={classes.message}>
          <EmptyState
            icon={<IconBulb />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </div>
      );
    }
    return (
      <ScrollArea.Autosize mah={maxHeight} type="hover">
        <SimpleGrid
          type="container"
          cols={COLS}
          spacing="sm"
          classNames={{ root: classes.grid }}
          role="list"
          aria-labelledby={titleId}
        >
          {tips.map(renderTip)}
        </SimpleGrid>
      </ScrollArea.Autosize>
    );
  };

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <div className={classes.head}>
        <h3 className={classes.title} id={titleId} dir="auto">
          {labels.title}
        </h3>
        <span className={classes.count} aria-live="polite">
          {showTips
            ? fillTemplate(labels.count, {
                done: format.format(count),
                total: format.format(total),
              })
            : null}
        </span>
      </div>
      <Divider />
      {renderBody()}
      {onClose && (
        <>
          <Divider />
          <div className={classes.foot}>
            <Button variant="default" size="sm" onClick={onClose}>
              {labels.close}
            </Button>
          </div>
        </>
      )}
    </Paper>
  );
});

TipsPanel.displayName = 'TipsPanel';
