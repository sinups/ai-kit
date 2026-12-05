import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Paper,
  Skeleton,
  UnstyledButton,
  VisuallyHidden,
  rem,
} from '@mantine/core';
import { IconAlertTriangleFilled, IconCircleCheckFilled } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Unfold } from '../primitives/Unfold/Unfold';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../utils/cx';
import {
  DEFAULT_DECISION_INBOX_LABELS,
  findNextFolded,
  getAnswerLabel,
  resolveAnswer,
  type DecisionInboxAnswer,
  type DecisionInboxItem,
  type DecisionInboxLabels,
} from './decision-inbox';
import classes from './DecisionInbox.module.css';

export interface DecisionInboxProps {
  /** Every decision in the order it came up; answered ones confirm and fold away */
  items?: DecisionInboxItem[];
  /** Called with the answer. Return a promise to keep the button waiting: a rejection gives the buttons back */
  onDecide?: (
    id: string,
    answer: DecisionInboxAnswer,
    item: DecisionInboxItem
  ) => void | Promise<unknown>;
  /** Answered decisions stay in the list with their confirmation instead of folding away, `false` by default */
  keepAnswered?: boolean;
  /** How long the confirmation shows before the decision folds away, in ms, `1200` by default */
  confirmDuration?: number;
  /** Decisions are being loaded: placeholders instead of the rows */
  loading?: boolean;
  /** Decisions could not be loaded: the message replaces the rows */
  error?: string;
  /** Adds Retry to the error */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<DecisionInboxLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Focus = { kind: 'chip'; id: string } | { kind: 'next' } | { kind: 'open'; id: string };

const EMPTY_ITEMS: DecisionInboxItem[] = [];

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === 'object' && value !== null && 'then' in value;
}

function DecisionRow({
  item,
  answer,
  waiting,
  failed,
  open,
  gone,
  labels,
  onOpen,
  onAnswer,
  rowRef,
}: {
  item: DecisionInboxItem;
  answer: DecisionInboxAnswer | null;
  waiting: DecisionInboxAnswer | null;
  failed: boolean;
  open: boolean;
  gone: boolean;
  labels: DecisionInboxLabels;
  onOpen: () => void;
  onAnswer: (answer: DecisionInboxAnswer) => void;
  rowRef: (node: HTMLLIElement | null) => void;
}) {
  const bodyId = useId();
  const errorId = useId();
  let state = open ? 'open' : 'folded';
  if (answer) {
    state = gone ? 'gone' : 'answered';
  }

  return (
    <li ref={rowRef} className={classes.row} data-state={state}>
      <Unfold open={!gone}>
        <Divider />
        <div className={classes.item} data-open={open || undefined}>
          {open ? (
            <p className={classes.title} dir="auto">
              {item.title}
            </p>
          ) : (
            <UnstyledButton
              className={classes.folded}
              dir="auto"
              title={item.title}
              aria-controls={bodyId}
              data-folded
              onClick={onOpen}
            >
              {item.title}
            </UnstyledButton>
          )}
          <Unfold id={bodyId} open={open} contentClassName={classes.body}>
            {item.detail && (
              <p className={classes.detail} dir="auto">
                {item.detail}
              </p>
            )}
            <div className={classes.actions}>
              {answer ? (
                <span className={classes.done} tabIndex={-1} data-chip>
                  <IconCircleCheckFilled className={classes.doneIcon} aria-hidden />
                  <VisuallyHidden>{`${labels.answered}: `}</VisuallyHidden>
                  <span className={classes.doneText} dir="auto">
                    {getAnswerLabel(item, answer)}
                  </span>
                </span>
              ) : (
                <>
                  <Button
                    size="sm"
                    dir="auto"
                    data-answer="primary"
                    aria-describedby={failed ? errorId : undefined}
                    loading={waiting === 'primary'}
                    disabled={waiting === 'secondary'}
                    classNames={{ root: classes.button, label: classes.buttonLabel }}
                    onClick={() => onAnswer('primary')}
                  >
                    {item.primary}
                  </Button>
                  <Button
                    size="sm"
                    variant="default"
                    dir="auto"
                    data-answer="secondary"
                    aria-describedby={failed ? errorId : undefined}
                    loading={waiting === 'secondary'}
                    disabled={waiting === 'primary'}
                    classNames={{ root: classes.button, label: classes.buttonLabel }}
                    onClick={() => onAnswer('secondary')}
                  >
                    {item.secondary}
                  </Button>
                </>
              )}
            </div>
            {failed && !answer && (
              <p id={errorId} className={classes.answerError} role="alert">
                {labels.answerFailed}
              </p>
            )}
          </Unfold>
        </div>
      </Unfold>
    </li>
  );
}

export const DecisionInbox = memo(function DecisionInbox({
  items = EMPTY_ITEMS,
  onDecide,
  keepAnswered = false,
  confirmDuration = 1200,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: DecisionInboxProps) {
  const labels = { ...DEFAULT_DECISION_INBOX_LABELS, ...labelsProp };
  const headId = useId();
  const [own, setOwn] = useState<Record<string, DecisionInboxAnswer>>({});
  const [waiting, setWaiting] = useState<Record<string, DecisionInboxAnswer>>({});
  const [rejected, setRejected] = useState<Record<string, true>>({});
  const [opened, setOpened] = useState<Record<string, true>>({});
  const [gone, setGone] = useState<Record<string, true>>(() =>
    Object.fromEntries(items.filter((item) => item.answer).map((item) => [item.id, true as const]))
  );
  const [announcement, setAnnouncement] = useState('');
  const rootRef = useRef<HTMLElement>(null);
  const emptyRef = useRef<HTMLParagraphElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const timers = useRef(new Map<string, number>());
  const focus = useRef<Focus | null>(null);

  const answers = useMemo(
    () => new Map(items.map((item) => [item.id, resolveAnswer(item, own)])),
    [items, own]
  );
  const left = items.filter((item) => !answers.get(item.id)).length;
  const answerKey = items.map((item) => `${item.id}:${answers.get(item.id) ?? ''}`).join('|');
  const [seen, setSeen] = useState(() => ({ key: answerKey, answers }));

  const isOpen = (item: DecisionInboxItem) =>
    !item.collapsed || Boolean(opened[item.id]) || Boolean(answers.get(item.id));

  const hasFocus = () => {
    const root = rootRef.current;
    return Boolean(root && root.contains(root.ownerDocument.activeElement));
  };

  const foldAway = (id: string) => {
    timers.current.delete(id);
    if (hasFocus()) {
      focus.current = { kind: 'next' };
    }
    setGone((map) => ({ ...map, [id]: true }));
    const next = findNextFolded(
      items,
      id,
      (item) => !isOpen(item) && !answers.get(item.id) && !gone[item.id]
    );
    if (next) {
      setOpened((map) => ({ ...map, [next.id]: true }));
    }
  };
  const foldAwayRef = useRef(foldAway);
  foldAwayRef.current = foldAway;

  if (seen.key !== answerKey) {
    const settled = items.filter(
      (item) => answers.get(item.id) && seen.answers.has(item.id) && !seen.answers.get(item.id)
    );
    const arrived = items.filter((item) => answers.get(item.id) && !seen.answers.has(item.id));
    setSeen({ key: answerKey, answers });
    if (arrived.length > 0) {
      setGone((map) => ({
        ...map,
        ...Object.fromEntries(arrived.map((item) => [item.id, true as const])),
      }));
    }
    const last = settled[settled.length - 1];
    const lastAnswer = last ? answers.get(last.id) : null;
    if (last && lastAnswer) {
      setAnnouncement(labels.announce(getAnswerLabel(last, lastAnswer), last.title, left));
    }
  }

  useEffect(() => {
    if (keepAnswered) {
      return;
    }
    for (const item of items) {
      if (answers.get(item.id) && !gone[item.id] && !timers.current.has(item.id)) {
        const timer = window.setTimeout(() => foldAwayRef.current(item.id), confirmDuration);
        timers.current.set(item.id, timer);
      }
    }
  }, [items, answers, gone, keepAnswered, confirmDuration]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const timer of map.values()) {
        window.clearTimeout(timer);
      }
      map.clear();
    };
  }, []);

  useEffect(() => {
    const target = focus.current;
    if (!target) {
      return;
    }
    focus.current = null;
    if (target.kind === 'chip' || target.kind === 'open') {
      const row = rows.current.get(target.id);
      const selector = target.kind === 'chip' ? '[data-chip]' : '[data-answer="primary"]';
      row?.querySelector<HTMLElement>(selector)?.focus();
      return;
    }
    const next = items.find((item) => !answers.get(item.id) && !gone[item.id]);
    const row = next ? rows.current.get(next.id) : undefined;
    const control = row?.querySelector<HTMLElement>(
      '[data-answer="primary"]:not(:disabled), [data-folded]'
    );
    (control ?? emptyRef.current)?.focus();
  });

  const answer = (item: DecisionInboxItem) => (choice: DecisionInboxAnswer) => {
    const record = () => {
      setWaiting(({ [item.id]: _, ...rest }) => rest);
      if (hasFocus()) {
        focus.current = { kind: 'chip', id: item.id };
      }
      if (item.answer === undefined) {
        setOwn((map) => ({ ...map, [item.id]: choice }));
      }
    };
    setRejected(({ [item.id]: _, ...rest }) => rest);
    const result = onDecide?.(item.id, choice, item);
    if (isThenable(result)) {
      setWaiting((map) => ({ ...map, [item.id]: choice }));
      Promise.resolve(result).then(record, () => {
        setWaiting(({ [item.id]: _, ...rest }) => rest);
        setRejected((map) => ({ ...map, [item.id]: true }));
      });
      return;
    }
    record();
  };

  const open = (item: DecisionInboxItem) => () => {
    focus.current = { kind: 'open', id: item.id };
    setOpened((map) => ({ ...map, [item.id]: true }));
  };

  const failed = Boolean(error) && !loading;
  const clear = !loading && !failed && left === 0;
  const visible = items.filter((item) => keepAnswered || !gone[item.id]).length;

  let head: React.ReactNode;
  if (loading) {
    head = <Skeleton height={rem(10)} width="40%" aria-hidden />;
  } else if (failed) {
    head = <span className={classes.headText}>{labels.failed}</span>;
  } else {
    head = (
      <>
        {clear ? (
          <IconCircleCheckFilled
            key="clear"
            className={classes.glyph}
            data-tone="clear"
            aria-hidden
          />
        ) : (
          <IconAlertTriangleFilled
            key="wait"
            className={classes.glyph}
            data-tone="wait"
            aria-hidden
          />
        )}
        <span className={classes.headText}>{clear ? labels.clear : labels.pending(left)}</span>
      </>
    );
  }

  let body: React.ReactNode;
  if (loading) {
    body = (
      <div role="status" aria-label={labels.loading}>
        {[0, 1].map((key) => (
          <React.Fragment key={key}>
            <Divider />
            <div className={classes.item} data-open aria-hidden>
              <Skeleton height={rem(10)} width="70%" mt={rem(5)} />
              <Skeleton height={rem(10)} width="50%" mt={rem(10)} />
              <div className={classes.actions}>
                <Skeleton className={classes.skeletonButton} />
                <Skeleton className={classes.skeletonButton} data-wide />
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
    );
  } else if (failed) {
    body = (
      <>
        <Divider />
        <div className={classes.item} data-open role="alert">
          <ErrorMessage
            layout="row"
            fullWidth
            message={error ?? ''}
            onRetry={onRetry}
            labels={{ retry: labels.retry }}
          />
        </div>
      </>
    );
  } else {
    body = (
      <>
        <ul className={classes.rows}>
          {items.map((item) => (
            <DecisionRow
              key={item.id}
              item={item}
              answer={answers.get(item.id) ?? null}
              waiting={waiting[item.id] ?? null}
              failed={Boolean(rejected[item.id])}
              open={isOpen(item)}
              gone={Boolean(gone[item.id]) && !keepAnswered}
              labels={labels}
              onOpen={open(item)}
              onAnswer={answer(item)}
              rowRef={(node) => {
                if (node) {
                  rows.current.set(item.id, node);
                } else {
                  rows.current.delete(item.id);
                }
              }}
            />
          ))}
        </ul>
        {visible === 0 && (
          <>
            <Divider className={classes.emptyRule} />
            <p ref={emptyRef} tabIndex={-1} className={classes.empty}>
              {labels.empty}
            </p>
          </>
        )}
      </>
    );
  }

  return (
    <Paper
      ref={rootRef}
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={headId}
      aria-busy={loading || undefined}
      data-clear={clear || undefined}
    >
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      <Box id={headId} className={classes.head}>
        {head}
      </Box>
      {body}
    </Paper>
  );
});

DecisionInbox.displayName = 'DecisionInbox';
