import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Box,
  Divider,
  EmptyState,
  Paper,
  Skeleton,
  UnstyledButton,
  rem,
} from '@mantine/core';
import { useElementSize, useUncontrolled } from '@mantine/hooks';
import {
  IconChecks,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconLock,
  IconShieldCheck,
  IconStack2,
} from '@tabler/icons-react';
import {
  DEFAULT_TOOL_APPROVAL_CARD_LABELS,
  ToolApprovalCard,
  type ToolApprovalCardLabels,
} from '../approvals/ToolApprovalCard';
import { useToolApprovals } from '../approvals/approval-context';
import { readApprovalParams } from '../approvals/approval-params';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { Unfold } from '../primitives/Unfold/Unfold';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import type { ToolPart } from '../types';
import { cx } from '../utils/cx';
import {
  DEFAULT_APPROVAL_QUEUE_LABELS,
  answerApprovalRequest,
  getApprovalQueueItems,
  getItemTitle,
  getOutcomeLabel,
  getRunSummary,
  summarizeApprovalQueue,
  type ApprovalQueueDecision,
  type ApprovalQueueItem,
  type ApprovalQueueLabels,
  type ApprovalQueueStatus,
} from './approval-queue';
import classes from './ApprovalQueue.module.css';

export interface ApprovalQueueProps {
  /** Every request of the run in the order they came up: open ones form the stack, decided ones the Decided list */
  items?: ApprovalQueueItem[];
  /** Tool calls of the run; without `items` the queue shows the requests `ToolApprovalsProvider` holds for them and answers through their callbacks */
  parts?: ToolPart[];
  /** Heading of the block, `labels.title` by default */
  title?: React.ReactNode;
  /** What the run is about, shown muted next to the heading */
  task?: React.ReactNode;
  /** The run is still going: with nothing open the block reads Running instead of Done */
  live?: boolean;
  /** Called with the answer to a request. Return a promise to keep its button waiting: a rejection gives the buttons back */
  onDecide?: (id: string, decision: ApprovalQueueDecision) => void | Promise<unknown>;
  /** Id of the open request shown on top of the stack, controlled */
  currentId?: string | null;
  /** Id of the open request shown on top at mount, the first open one by default */
  defaultCurrentId?: string | null;
  /** Called when another request comes on top: by the pager, the arrow keys or after a decision */
  onCurrentChange?: (id: string | null) => void;
  /** Requests are being loaded: placeholders instead of the counters and the stack */
  loading?: boolean;
  /** Requests could not be loaded: the message replaces the stack */
  error?: string;
  /** Adds Retry to the error */
  onRetry?: () => void;
  /** Keyboard shortcuts of the card on top: Esc, Mod+Enter, Shift+Mod+Enter, `true` by default */
  shortcuts?: boolean;
  /** Locale of numbers and dates in the arguments */
  locale?: string;
  /** Overrides of the default English labels */
  labels?: Partial<ApprovalQueueLabels>;
  /** Labels of the card on top, see `ToolApprovalCard` */
  cardLabels?: Partial<ToolApprovalCardLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Motion = 'next' | 'previous' | 'rise';

const STATUS: Record<ApprovalQueueStatus, AgentUiStatus> = {
  loading: 'pending',
  waiting: 'warning',
  running: 'running',
  done: 'success',
};

const TYPING = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

const TITLE_SENTENCE = '{agent}';

const EMPTY_ITEMS: ApprovalQueueItem[] = [];
const EMPTY_PARTS: ToolPart[] = [];

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === 'object' && value !== null && 'then' in value;
}

function isTitled(
  item: ApprovalQueueItem,
  cardLabels: Partial<ToolApprovalCardLabels> | undefined
) {
  return Boolean(item.title) && cardLabels?.sentence === undefined;
}

function labelsForCard(
  item: ApprovalQueueItem,
  cardLabels: Partial<ToolApprovalCardLabels> | undefined
): Partial<ToolApprovalCardLabels> {
  const own: Partial<ToolApprovalCardLabels> = { ...cardLabels };
  if (item.agent) {
    own.agent = item.agent;
  }
  if (isTitled(item, cardLabels) && item.title) {
    own.sentence = TITLE_SENTENCE;
    own.sentenceWithoutServer = TITLE_SENTENCE;
    own.agent = item.title;
  }
  return own;
}

function DecidedRow({
  item,
  labels,
  locale,
  fresh,
}: {
  item: ApprovalQueueItem;
  labels: ApprovalQueueLabels;
  locale?: string;
  fresh: boolean;
}) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const decision = item.decision as ApprovalQueueDecision;
  const title = getItemTitle(item);
  const outcome = getOutcomeLabel(decision, labels);
  const rows = useMemo(
    () => readApprovalParams(item.params, { schema: item.schema, locale }),
    [item.params, item.schema, locale]
  );
  const hasBody = Boolean(item.reason) || rows.length > 0 || Boolean(item.details);

  return (
    <Paper
      component="li"
      variant="card"
      className={classes.row}
      data-decision={decision}
      data-fresh={fresh || undefined}
    >
      <UnstyledButton
        className={classes.rowHead}
        aria-expanded={hasBody ? open : undefined}
        aria-controls={hasBody ? bodyId : undefined}
        disabled={!hasBody}
        onClick={() => setOpen((value) => !value)}
      >
        <StatusMark
          status={decision === 'declined' ? 'cancelled' : 'success'}
          className={classes.rowMark}
        />
        <span className={classes.rowTitle} title={title}>
          {title}
        </span>
        {item.agent && <span className={classes.rowAgent}>{item.agent}</span>}
        <span className={classes.rowOutcome}>
          {decision === 'declined' ? (
            <StatusBadge status="error" size="xs" withIcon={false} label={outcome} />
          ) : (
            <span className={classes.rowOutcomeText}>{outcome}</span>
          )}
          {item.at && (
            <>
              <span className={classes.dot} aria-hidden>
                ·
              </span>
              <span className={classes.rowAt}>{item.at}</span>
            </>
          )}
        </span>
        {hasBody && (
          <IconChevronDown
            size={14}
            className={classes.rowChevron}
            data-open={open || undefined}
            aria-hidden
          />
        )}
      </UnstyledButton>
      {hasBody && (
        <Unfold id={bodyId} open={open}>
          <div className={classes.rowBody}>
            {item.reason && <div className={classes.reason}>{item.reason}</div>}
            {rows.length > 0 && (
              <div className={classes.section}>
                <span className={classes.eyebrow}>{labels.arguments}</span>
                <dl className={classes.params}>
                  {rows.map((row) => (
                    <React.Fragment key={row.path}>
                      <dt className={classes.paramName}>{row.label}</dt>
                      <dd className={classes.paramValue}>{row.value}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              </div>
            )}
            {item.details}
          </div>
        </Unfold>
      )}
    </Paper>
  );
}

/**
 * Approval requests of one agent run: counters on top, the open requests as a stack of
 * `ToolApprovalCard`s with the one to decide now on top, the steps it holds, and the decided ones
 * as rows that open to show what was asked.
 */
export const ApprovalQueue = memo(function ApprovalQueue({
  items: itemsProp,
  parts = EMPTY_PARTS,
  title,
  task,
  live = false,
  onDecide,
  currentId,
  defaultCurrentId,
  onCurrentChange,
  loading = false,
  error,
  onRetry,
  shortcuts = true,
  locale,
  labels: labelsProp,
  cardLabels,
  className,
  style,
}: ApprovalQueueProps) {
  const labels = { ...DEFAULT_APPROVAL_QUEUE_LABELS, ...labelsProp };
  const approvals = useToolApprovals();
  const fromProvider = itemsProp === undefined;
  const sourceItems = useMemo(
    () => (fromProvider ? getApprovalQueueItems(approvals, parts) : itemsProp) ?? EMPTY_ITEMS,
    [fromProvider, approvals, parts, itemsProp]
  );
  const [own, setOwn] = useState<Record<string, ApprovalQueueDecision>>({});
  const items = useMemo(
    () =>
      sourceItems.map((item) =>
        item.decision === undefined && own[item.id] ? { ...item, decision: own[item.id] } : item
      ),
    [sourceItems, own]
  );
  const summary = summarizeApprovalQueue(items, { live, loading });
  const { pending, decided } = summary;

  const [chosen, setChosen] = useUncontrolled<string | null>({
    value: currentId,
    defaultValue: defaultCurrentId,
    finalValue: null,
    onChange: onCurrentChange,
  });
  const lastIndex = useRef(0);
  const chosenIndex = pending.findIndex((item) => item.id === chosen);
  const index =
    chosenIndex === -1 ? Math.min(lastIndex.current, Math.max(pending.length - 1, 0)) : chosenIndex;
  const current = pending[index];
  const currentKey = current?.id ?? '';

  useEffect(() => {
    lastIndex.current = index;
  }, [index]);

  const [motion, setMotion] = useState<Motion | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [freshId, setFreshId] = useState<string | null>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const decisionKey = items.map((item) => `${item.id}:${item.decision ?? ''}`).join('|');
  const [seenDecisions, setSeenDecisions] = useState(() => ({
    key: decisionKey,
    map: new Map(items.map((item) => [item.id, item.decision])),
  }));
  if (seenDecisions.key !== decisionKey) {
    const settled = items.filter((item) => item.decision && !seenDecisions.map.get(item.id));
    setSeenDecisions({
      key: decisionKey,
      map: new Map(items.map((item) => [item.id, item.decision])),
    });
    const last = settled[settled.length - 1];
    if (last?.decision) {
      setFreshId(last.id);
      setMotion('rise');
      setAnnouncement(
        labels.announce(getOutcomeLabel(last.decision, labels), getItemTitle(last), pending.length)
      );
    }
  }
  const { ref: measureRef, height } = useElementSize<HTMLDivElement>();

  useEffect(() => {
    if (!focusNext.current) {
      return;
    }
    focusNext.current = false;
    const stack = stackRef.current;
    const target = currentKey
      ? (stack?.querySelector<HTMLElement>('[data-answer="once"]:not(:disabled)') ??
        stack?.querySelector<HTMLElement>('[data-answer]:not(:disabled)'))
      : emptyRef.current;
    target?.focus();
  }, [currentKey, pending.length]);

  const show = (next: number, direction: Motion, moveFocus: boolean) => {
    const item = pending[next];
    if (!item || next === index) {
      return;
    }
    focusNext.current = moveFocus;
    setMotion(direction);
    setChosen(item.id);
  };

  const answer = (item: ApprovalQueueItem, decision: ApprovalQueueDecision) => () => {
    const doc = stackRef.current?.ownerDocument;
    focusNext.current = Boolean(doc && stackRef.current?.contains(doc.activeElement));
    if (fromProvider && approvals) {
      answerApprovalRequest(approvals[item.id], decision);
    }
    const record = () => {
      if (item.decision === undefined && !fromProvider) {
        setOwn((map) => ({ ...map, [item.id]: decision }));
      }
    };
    const result = onDecide?.(item.id, decision);
    if (isThenable(result)) {
      return Promise.resolve(result).then(record);
    }
    record();
    return undefined;
  };

  const onStackKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }
    if (event.target instanceof Element && event.target.closest(TYPING)) {
      return;
    }
    const next = event.key === 'ArrowRight' ? index + 1 : index - 1;
    if (!pending[next]) {
      return;
    }
    event.preventDefault();
    show(next, event.key === 'ArrowRight' ? 'next' : 'previous', true);
  };

  const status = summary.status;
  const statusLabel = {
    loading: labels.loading,
    waiting: labels.waiting,
    running: labels.running,
    done: labels.done,
  }[status];
  const layers = Math.min(Math.max(pending.length - 1, 0), 2);
  const holds = current?.holds ?? [];
  const titled = Boolean(current && isTitled(current, cardLabels));
  const currentRows = useMemo(
    () => (current ? readApprovalParams(current.params, { schema: current.schema, locale }) : []),
    [current, locale]
  );
  const meta: React.ReactNode[] = [];
  if (current && titled) {
    meta.push(
      <span key="agent">
        {current.agent ?? cardLabels?.agent ?? DEFAULT_TOOL_APPROVAL_CARD_LABELS.agent}
      </span>,
      <span key="tool" className={classes.metaTool}>
        {current.server ? `${current.server.name} · ${current.tool.name}` : current.tool.name}
      </span>
    );
  }
  if (current?.at) {
    meta.push(<span key="at">{current.at}</span>);
  }

  const stats = [
    { key: 'waiting', label: labels.waitingStat, value: String(pending.length) },
    {
      key: 'decided',
      label: labels.decidedStat,
      value: labels.decidedOf(decided.length, items.length),
    },
    { key: 'run', label: labels.runStat, value: getRunSummary(summary, labels) },
  ];

  let stage: React.ReactNode;
  if (loading) {
    stage = (
      <Skeleton
        className={classes.skeleton}
        radius="var(--ae-tool-radius)"
        aria-label={labels.loading}
        role="status"
      />
    );
  } else if (error) {
    stage = <ErrorMessage message={error} onRetry={onRetry} fullWidth />;
  } else if (!current) {
    const empty = items.length === 0;
    stage = (
      <Box ref={emptyRef} tabIndex={-1} className={classes.empty} data-empty={empty || undefined}>
        <EmptyState
          icon={empty ? <IconShieldCheck /> : <IconChecks />}
          title={empty ? labels.emptyTitle : labels.doneTitle}
          description={
            empty
              ? labels.emptyDescription
              : live
                ? labels.doneLiveDescription
                : labels.doneDescription
          }
        />
      </Box>
    );
  } else {
    stage = (
      <>
        <div
          className={classes.viewport}
          style={height > 0 ? { height: `calc(${rem(height)} + 2 * var(--_ring))` } : undefined}
        >
          <div ref={measureRef}>
            <Box
              ref={stackRef}
              role="group"
              aria-label={labels.stack(pending.length, index + 1)}
              className={classes.stack}
              data-layers={layers}
              onKeyDown={onStackKeyDown}
            >
              {Array.from({ length: layers }, (_, layer) => (
                <Paper
                  key={layer}
                  variant="card"
                  className={classes.layer}
                  data-layer={layer + 1}
                  aria-hidden
                />
              ))}
              <div key={current.id} className={classes.current} data-motion={motion ?? undefined}>
                <ToolApprovalCard
                  tool={current.tool}
                  server={current.server}
                  risk={current.risk}
                  locale={locale}
                  shortcuts={shortcuts}
                  decision={null}
                  labels={labelsForCard(current, cardLabels)}
                  onDecline={answer(current, 'declined')}
                  onAllowOnce={answer(current, 'once')}
                  onAlwaysAllow={
                    current.allowAlways === false ? undefined : answer(current, 'always')
                  }
                >
                  {(current.reason ||
                    current.details ||
                    meta.length > 0 ||
                    currentRows.length > 0) && (
                    <div className={classes.cardExtra}>
                      {meta.length > 0 && <div className={classes.meta}>{meta}</div>}
                      {current.reason && <div className={classes.reason}>{current.reason}</div>}
                      {currentRows.length > 0 && (
                        <dl className={classes.cardParams}>
                          {currentRows.map((row) => (
                            <React.Fragment key={row.path}>
                              <dt className={classes.paramName}>{row.label}</dt>
                              <dd className={classes.paramValue}>{row.value}</dd>
                            </React.Fragment>
                          ))}
                        </dl>
                      )}
                      {current.details}
                    </div>
                  )}
                </ToolApprovalCard>
              </div>
            </Box>
          </div>
        </div>
        <div className={classes.after}>
          {holds.length > 0 ? (
            <p
              className={classes.holds}
              title={`${labels.holds(holds.length)} ${holds.join(', ')}`}
            >
              <IconLock size={12} className={classes.holdsIcon} aria-hidden />
              <span className={classes.holdsText}>
                <span className={classes.holdsCount}>{labels.holds(holds.length)}</span>{' '}
                <span className={classes.holdsList}>{holds.join(', ')}</span>
              </span>
            </p>
          ) : (
            <span />
          )}
          {pending.length > 1 && (
            <div className={classes.pager}>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="xs"
                aria-label={labels.previous}
                disabled={index === 0}
                onClick={() => show(index - 1, 'previous', false)}
              >
                <IconChevronLeft size={12} className={classes.pagerIcon} />
              </ActionIcon>
              <span className={classes.page}>{labels.page(index + 1, pending.length)}</span>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="xs"
                aria-label={labels.next}
                disabled={index >= pending.length - 1}
                onClick={() => show(index + 1, 'next', false)}
              >
                <IconChevronRight size={12} className={classes.pagerIcon} />
              </ActionIcon>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-status={status}
      aria-busy={loading || undefined}
    >
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      <Paper variant="card" className={classes.summary}>
        <div className={classes.bar}>
          <IconStack2 size={16} className={classes.mark} aria-hidden />
          <span className={classes.title}>{title ?? labels.title}</span>
          {task && <span className={classes.task}>{task}</span>}
          {!loading && (
            <StatusBadge
              status={STATUS[status]}
              label={statusLabel}
              size="xs"
              className={classes.status}
            />
          )}
        </div>
        <Divider />
        <dl className={classes.stats}>
          {stats.map((stat, position) => (
            <React.Fragment key={stat.key}>
              {position > 0 && (
                <Divider
                  orientation="vertical"
                  className={classes.statDivider}
                  data-before={stat.key}
                />
              )}
              <div className={classes.stat} data-stat={stat.key}>
                <dt className={classes.eyebrow}>{stat.label}</dt>
                <dd className={classes.statValue}>
                  {loading ? <Skeleton height={rem(12)} width="60%" my={4} /> : stat.value}
                </dd>
              </div>
            </React.Fragment>
          ))}
        </dl>
      </Paper>
      <div className={classes.stage}>{stage}</div>
      {decided.length > 0 && !loading && (
        <section className={classes.decided} aria-label={labels.decided}>
          <h3 className={classes.eyebrow}>{labels.decided}</h3>
          <ol className={classes.rows}>
            {decided.map((item) => (
              <DecidedRow
                key={item.id}
                item={item}
                labels={labels}
                locale={locale}
                fresh={item.id === freshId}
              />
            ))}
          </ol>
        </section>
      )}
    </Box>
  );
});

ApprovalQueue.displayName = 'ApprovalQueue';
