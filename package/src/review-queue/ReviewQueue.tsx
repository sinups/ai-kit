import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Box,
  Button,
  Divider,
  EmptyState,
  Mark,
  Paper,
  Popover,
  Progress,
  ScrollArea,
  SegmentedControl,
  Skeleton,
  Text,
  Textarea,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useReducedMotion, useUncontrolled } from '@mantine/hooks';
import {
  IconAlertTriangle,
  IconArrowBackUp,
  IconCheck,
  IconFileText,
  IconChevronRight,
  IconLink,
  IconListCheck,
  IconPencil,
  IconRosetteDiscountCheck,
  IconX,
} from '@tabler/icons-react';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { DiffStats } from '../diff/DiffMeta';
import { computeFileStats, splitPath } from '../diff/file-tree';
import type { FileChange } from '../diff/types';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { EntityList } from '../primitives/EntityList/EntityList';
import { EntityListItem } from '../primitives/EntityList/EntityListItem';
import { ShortcutHint } from '../primitives/ShortcutHint/ShortcutHint';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { Unfold } from '../primitives/Unfold/Unfold';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { DiffView } from '../tools/DiffView';
import { cx } from '../utils/cx';
import type { SyntaxHighlighter } from '../utils/highlighter';
import {
  DEFAULT_REVIEW_QUEUE_LABELS,
  DEFAULT_REVIEW_QUEUE_LOW_CONFIDENCE,
  DEFAULT_REVIEW_QUEUE_REASONS,
  DEFAULT_REVIEW_QUEUE_SLA,
  bodyToText,
  countFilters,
  describeRowStatus,
  getAgeLevel,
  matchesFilter,
  sortReviewItems,
  type ReviewQueueDecision,
  type ReviewQueueFilter,
  type ReviewQueueFlag,
  type ReviewQueueItem,
  type ReviewQueueLabels,
  type ReviewQueueOrder,
  type ReviewQueueResult,
} from './review-queue';
import classes from './ReviewQueue.module.css';

export interface ReviewQueueProps {
  /** Everything waiting for a person; items decided here hide themselves, so keep ids stable */
  items?: ReviewQueueItem[];
  /** Heading of the workspace, `labels.title` by default */
  title?: React.ReactNode;
  /** Level of the heading; the title of the open item sits one level below, `2` by default */
  headingOrder?: 2 | 3 | 4 | 5;
  /** How many were reviewed before, for example today; the head counts on from here, `0` by default */
  reviewed?: number;
  /** Total in the head, reviewed plus waiting by default */
  total?: number;
  /** Clock in epoch ms for the waiting times; the real clock, ticking every 10s, by default */
  now?: number;
  /** How long an item may wait in ms: its time turns amber at 75% and red past it, 30 minutes by default */
  sla?: number;
  /** Below this confidence an item counts as Unsure, `0.7` by default */
  lowConfidence?: number;
  /** Order of the queue: high risk first then oldest, oldest first, or as passed; `risk` by default */
  order?: ReviewQueueOrder;
  /** Quick reasons of a rejection, picked with 1–9, `Incorrect`, `Too risky`, `Not allowed`, `Other` by default */
  reasons?: string[];
  /** Filter of the queue, controlled */
  filter?: ReviewQueueFilter;
  /** Filter of the queue at mount, `all` by default */
  defaultFilter?: ReviewQueueFilter;
  /** Called when the filter changes */
  onFilterChange?: (filter: ReviewQueueFilter) => void;
  /** Id of the item open in the detail, controlled */
  selectedId?: string | null;
  /** Id of the item open at mount, the first in the queue by default */
  defaultSelectedId?: string | null;
  /** Called when another item opens: by a click, J and K, or after a decision */
  onSelectedChange?: (id: string | null) => void;
  /** Approved or rejected; `text` comes only when the reviewer edited the proposal */
  onDecide?: (item: ReviewQueueItem, result: ReviewQueueResult) => void;
  /** The reviewer moved on without deciding; the row is marked skipped */
  onSkip?: (item: ReviewQueueItem) => void;
  /** The last decision was taken back; put the item back if you dropped it from `items` */
  onUndo?: (item: ReviewQueueItem, result: ReviewQueueResult) => void;
  /** Items are being loaded: placeholders in the queue and the detail */
  loading?: boolean;
  /** Items could not be loaded: the message replaces the workspace */
  error?: string;
  /** Adds Retry to the error */
  onRetry?: () => void;
  /** Single-key shortcuts while the focus is inside, `true` by default */
  shortcuts?: boolean;
  /** Height of the workspace when the queue sits beside the item, `600` by default; narrow, the height follows the content */
  height?: number | string;
  /** Colors the diffs of code changes with this highlighter */
  highlighter?: SyntaxHighlighter;
  /** Overrides of the default English labels */
  labels?: Partial<ReviewQueueLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Mode = 'idle' | 'edit' | 'reject';

type Entry = { item: ReviewQueueItem; result: ReviewQueueResult };

type Leaving = { item: ReviewQueueItem; decision: ReviewQueueDecision; index: number };

const TYPING =
  'input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable]:not([contenteditable="false"])';

const LEAVE_MS = 300;

const EMPTY_ITEMS: ReviewQueueItem[] = [];

const SUB_HEADING = { 2: 'h3', 3: 'h4', 4: 'h5', 5: 'h6' } as const;

const RISK_STATUS = { high: 'error', medium: 'warning' } as const;

function heightValue(height: number | string) {
  return typeof height === 'number' ? `${height / 16}rem` : height;
}

function FlagMark({
  flag,
  flagKey,
  open,
  labels,
  onOpenChange,
  mono,
}: {
  flag: ReviewQueueFlag;
  flagKey: string;
  open: boolean;
  labels: ReviewQueueLabels;
  onOpenChange: (key: string | null) => void;
  mono?: boolean;
}) {
  const noteId = useId();
  return (
    <Popover
      opened={open}
      position="bottom-start"
      offset={6}
      withRoles={false}
      trapFocus={false}
      returnFocus={false}
      closeOnEscape={false}
      keepMounted
      onDismiss={() => onOpenChange(null)}
    >
      <Popover.Target>
        <Mark
          tabIndex={0}
          className={classes.flag}
          data-flag={flagKey}
          data-mono={mono || undefined}
          data-open={open || undefined}
          aria-label={labels.flag(flag.text)}
          aria-describedby={noteId}
          onMouseEnter={() => onOpenChange(flagKey)}
          onMouseLeave={() => onOpenChange(null)}
          onFocus={() => onOpenChange(flagKey)}
          onBlur={() => onOpenChange(null)}
          onClick={() => onOpenChange(flagKey)}
        >
          {flag.text}
        </Mark>
      </Popover.Target>
      <Popover.Dropdown id={noteId} role="tooltip" className={classes.note}>
        <span className={classes.noteBody}>
          <span className={classes.noteHead}>
            <IconAlertTriangle size={12} className={classes.noteIcon} aria-hidden />
            {labels.note}
          </span>
          <span className={classes.noteText}>{flag.note}</span>
          {flag.source && <span className={classes.noteSource}>{flag.source}</span>}
        </span>
      </Popover.Dropdown>
    </Popover>
  );
}

function FileSection({
  change,
  open,
  onToggle,
  highlighter,
}: {
  change: FileChange;
  open: boolean;
  onToggle: () => void;
  highlighter?: SyntaxHighlighter;
}) {
  const bodyId = useId();
  const { directory, name } = splitPath(change.path);
  const stats = computeFileStats(change);
  const hasDiff = change.oldContent !== undefined || change.newContent !== undefined;
  return (
    <div className={classes.file} data-open={open || undefined}>
      <UnstyledButton
        className={classes.fileHead}
        aria-expanded={hasDiff ? open : undefined}
        aria-controls={hasDiff ? bodyId : undefined}
        disabled={!hasDiff}
        onClick={onToggle}
        title={change.path}
      >
        <span className={classes.path}>
          {directory && <span className={classes.dir}>{directory}</span>}
          <span className={classes.fileName}>{name}</span>
        </span>
        <DiffStats additions={stats.additions} deletions={stats.deletions} />
      </UnstyledButton>
      {hasDiff && (
        <Unfold id={bodyId} open={open}>
          <Divider />
          <DiffView
            oldText={change.oldContent ?? ''}
            newText={change.newContent ?? ''}
            language={change.language}
            startLine={change.startLine}
            highlighter={highlighter}
            wordHighlight
            className={classes.diff}
          />
        </Unfold>
      )}
    </div>
  );
}

function Keys({ keys, hidden, slot }: { keys: string; hidden?: boolean; slot?: string }) {
  if (hidden) {
    return null;
  }
  return (
    <span className={slot ?? classes.keySlot} aria-hidden>
      <ShortcutHint keys={keys} className={classes.keys} />
    </span>
  );
}

/**
 * Review workspace: the queue of what agents want to do, sorted by risk, beside the item to decide
 * now – the proposed change with the spans the agent is unsure about marked – and Approve, Edit,
 * Reject and Skip on single keys, with Undo of the last decision.
 */
export const ReviewQueue = memo(function ReviewQueue({
  items = EMPTY_ITEMS,
  title,
  headingOrder = 2,
  reviewed = 0,
  total: totalProp,
  now: nowProp,
  sla = DEFAULT_REVIEW_QUEUE_SLA,
  lowConfidence = DEFAULT_REVIEW_QUEUE_LOW_CONFIDENCE,
  order = 'risk',
  reasons = DEFAULT_REVIEW_QUEUE_REASONS,
  filter: filterProp,
  defaultFilter,
  onFilterChange,
  selectedId,
  defaultSelectedId,
  onSelectedChange,
  onDecide,
  onSkip,
  onUndo,
  loading = false,
  error,
  onRetry,
  shortcuts = true,
  height,
  highlighter,
  labels: labelsProp,
  className,
  style,
}: ReviewQueueProps) {
  const labels = { ...DEFAULT_REVIEW_QUEUE_LABELS, ...labelsProp };
  const reduceMotion = useReducedMotion();
  const headingId = useId();
  const whyId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    if (nowProp !== undefined) {
      return undefined;
    }
    const timer = setInterval(() => setTick(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, [nowProp]);
  const now = nowProp ?? tick;

  const [history, setHistory] = useState<Entry[]>([]);
  const decided = useMemo(
    () => new Map(history.map((entry) => [entry.item.id, entry.result])),
    [history]
  );
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(() => new Set());
  const [leaving, setLeaving] = useState<Record<string, Leaving>>({});
  const [returnedId, setReturnedId] = useState<string | null>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const [filter, setFilter] = useUncontrolled<ReviewQueueFilter>({
    value: filterProp,
    defaultValue: defaultFilter,
    finalValue: 'all',
    onChange: onFilterChange,
  });
  const [chosen, setChosen] = useUncontrolled<string | null>({
    value: selectedId,
    defaultValue: defaultSelectedId,
    finalValue: null,
    onChange: onSelectedChange,
  });

  const sorted = useMemo(() => sortReviewItems(items, order), [items, order]);
  const waiting = useMemo(() => sorted.filter((item) => !decided.has(item.id)), [sorted, decided]);
  const counts = countFilters(waiting, lowConfidence);
  const visible = waiting.filter((item) => matchesFilter(item, filter, lowConfidence));
  const rows = sorted.filter((item) =>
    leaving[item.id] ? true : !decided.has(item.id) && matchesFilter(item, filter, lowConfidence)
  );
  const present = new Set(sorted.map((item) => item.id));
  Object.values(leaving)
    .filter((entry) => !present.has(entry.item.id))
    .sort((a, b) => a.index - b.index)
    .forEach((entry) => rows.splice(Math.min(entry.index, rows.length), 0, entry.item));
  const current = visible.find((item) => item.id === chosen) ?? visible[0] ?? null;
  const currentId = current?.id ?? null;

  const reviewedCount = reviewed + decided.size;
  const total = totalProp ?? reviewedCount + waiting.length;
  const oldest = waiting.reduce<number | null>(
    (min, item) => (min === null || item.createdAt < min ? item.createdAt : min),
    null
  );
  const oldestWait = oldest === null ? null : now - oldest;

  const [mode, setMode] = useState<Mode>('idle');
  const [draft, setDraft] = useState('');
  const [openFlag, setOpenFlag] = useState<string | null>(null);
  const [openFiles, setOpenFiles] = useState<Record<string, boolean>>({});
  const [announcement, setAnnouncement] = useState('');
  const [modeFor, setModeFor] = useState(currentId);
  if (modeFor !== currentId) {
    setModeFor(currentId);
    setMode('idle');
    setOpenFlag(null);
  }
  const focusAfter = useRef<'row' | 'actions' | 'kept' | 'reasons' | 'editor' | null>(null);
  const keptFocus = useRef<Element | null>(null);

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) {
      return;
    }
    focusAfter.current = null;
    if (target === 'editor') {
      editorRef.current?.focus();
      return;
    }
    if (target === 'row') {
      listRef.current?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]')?.focus();
      return;
    }
    if (target === 'kept') {
      const kept = keptFocus.current;
      keptFocus.current = null;
      if (kept?.isConnected && rootRef.current?.contains(kept)) {
        return;
      }
    }
    const scope = actionsRef.current;
    const button =
      target === 'reasons'
        ? scope?.querySelector<HTMLElement>('[data-reason]')
        : scope?.querySelector<HTMLElement>('[data-action="approve"]:not(:disabled)');
    (button ?? rootRef.current)?.focus();
  });

  const rememberFocus = (keep = false) => {
    const active = rootRef.current?.ownerDocument.activeElement ?? null;
    if (active && listRef.current?.contains(active)) {
      focusAfter.current = 'row';
    } else if (active && rootRef.current?.contains(active)) {
      focusAfter.current = keep ? 'kept' : 'actions';
      keptFocus.current = keep ? active : null;
    }
  };

  const select = (id: string | null) => {
    setChosen(id);
  };

  const neighbour = (id: string) => {
    const index = visible.findIndex((item) => item.id === id);
    const rest = visible.filter((item) => item.id !== id);
    return rest[Math.min(Math.max(index, 0), rest.length - 1)] ?? null;
  };

  const decide = (result: ReviewQueueResult) => {
    if (!current) {
      return;
    }
    const item = current;
    rememberFocus();
    const next = neighbour(item.id);
    const index = Math.max(
      rows.findIndex((row) => row.id === item.id),
      0
    );
    setHistory((list) => [...list, { item, result }]);
    if (!reduceMotion) {
      setLeaving((map) => ({ ...map, [item.id]: { item, decision: result.decision, index } }));
      clearTimeout(timers.current.get(item.id));
      timers.current.set(
        item.id,
        setTimeout(() => {
          timers.current.delete(item.id);
          setLeaving((map) => {
            const { [item.id]: _, ...rest } = map;
            return rest;
          });
        }, LEAVE_MS)
      );
    }
    select(next?.id ?? null);
    setMode('idle');
    const outcome = result.decision === 'approved' ? labels.approved : labels.rejected;
    setAnnouncement(labels.announceDecision(outcome, item.title, reviewedCount + 1, total));
    onDecide?.(item, result);
  };

  const approve = () => {
    if (!current) {
      return;
    }
    if (mode === 'edit') {
      const original = bodyToText(current.body);
      decide(draft === original ? { decision: 'approved' } : { decision: 'approved', text: draft });
      return;
    }
    decide({ decision: 'approved' });
  };

  const reject = (reason: string) => decide({ decision: 'rejected', reason });

  const startEdit = () => {
    if (!current || current.body === undefined) {
      return;
    }
    setDraft(bodyToText(current.body));
    setMode('edit');
    focusAfter.current = 'editor';
  };

  const startReject = () => {
    if (!current) {
      return;
    }
    setMode('reject');
    focusAfter.current = 'reasons';
  };

  const cancel = () => {
    setMode('idle');
    focusAfter.current = 'actions';
  };

  const skip = () => {
    if (!current) {
      return;
    }
    const item = current;
    const index = visible.findIndex((entry) => entry.id === item.id);
    const next = visible[index + 1] ?? visible[0];
    rememberFocus(true);
    setSkipped((set) => new Set(set).add(item.id));
    select(next?.id ?? null);
    setAnnouncement(labels.announceSkip(item.title));
    onSkip?.(item);
  };

  const step = (direction: 1 | -1) => {
    if (!current) {
      return;
    }
    const index = visible.findIndex((item) => item.id === current.id);
    const next = visible[index + direction];
    if (next) {
      rememberFocus(true);
      select(next.id);
    }
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) {
      return;
    }
    rememberFocus(true);
    clearTimeout(timers.current.get(last.item.id));
    timers.current.delete(last.item.id);
    setLeaving((map) => {
      const { [last.item.id]: _, ...rest } = map;
      return rest;
    });
    setHistory((list) => list.slice(0, -1));
    setReturnedId(last.item.id);
    if (!matchesFilter(last.item, filter, lowConfidence)) {
      setFilter('all');
    }
    select(last.item.id);
    setAnnouncement(labels.announceUndo(last.item.title, reviewedCount - 1, total));
    onUndo?.(last.item, last.result);
  };

  const nextFlag = () => {
    const flags = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-flag]') ?? []);
    if (flags.length === 0) {
      return;
    }
    const active = rootRef.current?.ownerDocument.activeElement;
    const index = flags.findIndex((flag) => flag === active);
    flags[(index + 1) % flags.length].focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!shortcuts || event.defaultPrevented || event.nativeEvent.isComposing) {
      return;
    }
    const typing = event.target instanceof Element && event.target.closest(TYPING) !== null;
    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (event.key === 'Escape') {
      if (mode !== 'idle') {
        event.preventDefault();
        cancel();
      } else if (openFlag) {
        event.preventDefault();
        setOpenFlag(null);
      }
      return;
    }
    if (typing || event.altKey) {
      return;
    }
    if (mod) {
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      }
      return;
    }
    if (mode === 'reject') {
      const reason = /^[1-9]$/.test(event.key) ? reasons[Number(event.key) - 1] : undefined;
      if (reason) {
        event.preventDefault();
        reject(reason);
      }
      return;
    }
    const actions: Record<string, () => void> = {
      a: approve,
      e: startEdit,
      r: startReject,
      s: skip,
      j: () => step(1),
      k: () => step(-1),
      f: nextFlag,
      z: undo,
    };
    const action = actions[key];
    if (action && !event.shiftKey) {
      event.preventDefault();
      action();
    }
  };

  const last = history[history.length - 1];
  const filterData = (['all', 'high', 'unsure'] as const).map((value) => ({
    value,
    label: (
      <span className={classes.filterLabel}>
        {labels[value]}
        {!loading && <span className={classes.filterCount}>{counts[value]}</span>}
      </span>
    ),
  }));

  const head = (
    <div className={classes.head}>
      <IconRosetteDiscountCheck size={16} className={classes.mark} aria-hidden />
      <Text component={`h${headingOrder}`} id={headingId} className={classes.heading}>
        {title ?? labels.title}
      </Text>
      {!loading && !error && total > 0 && (
        <div className={classes.progress}>
          <Progress
            value={total > 0 ? (reviewedCount / total) * 100 : 0}
            transitionDuration={320}
            className={classes.track}
            classNames={{ section: classes.fill }}
            aria-hidden
          />
          <span className={classes.count}>
            <span className={classes.countValue}>{reviewedCount}</span> {labels.reviewedOf(total)}
          </span>
          {oldestWait !== null && (
            <span className={classes.oldest}>
              <span className={classes.dot} aria-hidden>
                ·
              </span>
              {labels.oldest}{' '}
              <span className={classes.age} data-level={getAgeLevel(oldestWait, sla)}>
                {labels.age(oldestWait)}
              </span>
            </span>
          )}
        </div>
      )}
      {last && (
        <div className={classes.last}>
          <span className={classes.outcome} data-decision={last.result.decision}>
            {last.result.decision === 'approved' ? (
              <IconCheck size={14} className={classes.outcomeIcon} aria-hidden />
            ) : (
              <IconX size={14} className={classes.outcomeIcon} aria-hidden />
            )}
            {last.result.decision === 'approved' ? labels.approved : labels.rejected}
          </span>
          <Button
            variant="subtle"
            color="gray"
            size="xs"
            className={classes.undo}
            leftSection={<IconArrowBackUp size={14} className={classes.icon} />}
            rightSection={<Keys keys="Z" hidden={!shortcuts} slot={classes.headKeySlot} />}
            aria-keyshortcuts={shortcuts ? 'Z Control+Z Meta+Z' : undefined}
            onClick={undo}
          >
            {labels.undo}
          </Button>
        </div>
      )}
    </div>
  );

  const queue = (
    <div className={classes.rail}>
      <div className={classes.railHead}>
        <SegmentedControl
          size="xs"
          aria-label={labels.filters}
          value={filter}
          onChange={(value) => setFilter(value as ReviewQueueFilter)}
          data={filterData}
          disabled={loading}
          className={classes.filters}
          classNames={{ indicator: classes.filterIndicator, label: classes.filterItem }}
        />
      </div>
      <Divider />
      <ScrollArea className={classes.railScroll} type="auto" viewportRef={listRef}>
        <EntityList
          items={rows}
          getId={(item) => item.id}
          ariaLabel={labels.queue}
          loading={loading}
          skeletonCount={5}
          selectedId={currentId}
          onSelect={(item) => select(item.id)}
          isItemDisabled={(item) => Boolean(leaving[item.id])}
          empty={{ title: filter === 'all' ? labels.queueEmpty : labels.filterEmpty }}
          labels={{ loading: labels.loading }}
          className={classes.list}
          renderItem={(item, { selected }) => {
            const age = labels.age(now - item.createdAt);
            const gone = leaving[item.id]?.decision;
            return (
              <div
                className={classes.leave}
                data-leaving={gone ? true : undefined}
                data-returned={item.id === returnedId || undefined}
              >
                <div className={classes.leaveInner}>
                  <EntityListItem
                    className={classes.row}
                    selected={selected}
                    icon={
                      <AgentAvatar agent={item.agent} size={24} className={classes.rowAvatar} />
                    }
                    title={
                      <span className={classes.rowTitle} title={item.title}>
                        {item.title}
                      </span>
                    }
                    description={
                      <>
                        {item.kind}
                        {skipped.has(item.id) && (
                          <span className={classes.skipped}>
                            {' · '}
                            {labels.skipped}
                          </span>
                        )}
                        <VisuallyHidden>, {describeRowStatus(item, age, labels)}</VisuallyHidden>
                      </>
                    }
                    descriptionLines={1}
                    meta={
                      gone ? (
                        <span className={cx(classes.rowDone, classes.rowMeta)} data-decision={gone}>
                          {gone === 'approved' ? (
                            <IconCheck size={14} aria-label={labels.approved} />
                          ) : (
                            <IconX size={14} aria-label={labels.rejected} />
                          )}
                        </span>
                      ) : (
                        <span
                          className={cx(classes.age, classes.rowMeta)}
                          data-level={getAgeLevel(now - item.createdAt, sla)}
                          aria-hidden
                        >
                          {age}
                        </span>
                      )
                    }
                  />
                </div>
              </div>
            );
          }}
        />
      </ScrollArea>
    </div>
  );

  let flagIndex = 0;
  const renderFlag = (flag: ReviewQueueFlag, mono?: boolean) => {
    const key = `${currentId}-${flagIndex++}`;
    return (
      <FlagMark
        key={key}
        flag={flag}
        flagKey={key}
        open={openFlag === key}
        labels={labels}
        onOpenChange={setOpenFlag}
        mono={mono}
      />
    );
  };

  let detail: React.ReactNode;
  if (loading) {
    detail = (
      <div className={classes.detail} aria-hidden>
        <div className={classes.who}>
          <Skeleton circle height={36} />
          <Skeleton height={10} width="30%" />
        </div>
        <Skeleton height={14} width="70%" />
        <Skeleton height={10} width="90%" />
        <Skeleton height={120} />
      </div>
    );
  } else if (!current) {
    const nothing = items.length === 0 && reviewedCount === 0;
    const filtered = waiting.length > 0;
    detail = (
      <EmptyState
        className={classes.emptyDetail}
        icon={filtered ? <IconListCheck /> : <IconRosetteDiscountCheck />}
        title={filtered ? labels.filterEmpty : nothing ? labels.emptyTitle : labels.doneTitle}
        description={
          filtered
            ? labels.pick
            : nothing
              ? labels.emptyDescription
              : labels.doneDescription(reviewedCount, total)
        }
      />
    );
  } else {
    const editable = current.body !== undefined;
    const body = current.body;
    detail = (
      <div
        key={current.id}
        className={classes.detail}
        data-returned={current.id === returnedId || undefined}
      >
        <div className={classes.who}>
          <AgentAvatar agent={current.agent} size={36} className={classes.whoAvatar} />
          <div className={classes.whoText}>
            <div className={classes.name}>
              <span className={classes.agent}>
                {current.agent.displayName || current.agent.name}
              </span>
              {(current.risk === 'high' || current.risk === 'medium') && (
                <StatusBadge
                  status={RISK_STATUS[current.risk]}
                  label={labels.risk[current.risk]}
                  size="xs"
                  withIcon={false}
                />
              )}
            </div>
            {current.model && <span className={classes.model}>{current.model}</span>}
          </div>
        </div>
        <div className={classes.ask}>
          <Text component={SUB_HEADING[headingOrder]} className={classes.title}>
            {current.title}
          </Text>
          {current.reason && (
            <p className={classes.why}>
              <span className={classes.whyLabel}>{labels.why}</span> {current.reason}
            </p>
          )}
        </div>
        <section className={classes.proposal} aria-label={labels.proposal(current.kind)}>
          {mode === 'edit' && editable ? (
            <Textarea
              ref={editorRef}
              autosize
              minRows={3}
              maxRows={14}
              aria-label={labels.editor}
              value={draft}
              className={classes.editor}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault();
                  approve();
                }
              }}
            />
          ) : (
            body !== undefined && (
              <div className={classes.quote}>
                <Divider orientation="vertical" />
                <blockquote className={classes.text}>
                  {typeof body === 'string'
                    ? body
                    : body.map((span, index) =>
                        typeof span === 'string' ? (
                          <React.Fragment key={index}>{span}</React.Fragment>
                        ) : (
                          renderFlag(span)
                        )
                      )}
                </blockquote>
              </div>
            )
          )}
          {current.files && current.files.length > 0 && (
            <Paper variant="card" className={classes.files}>
              {current.files.map((change, index) => (
                <React.Fragment key={change.path}>
                  {index > 0 && <Divider />}
                  <FileSection
                    change={change}
                    open={openFiles[`${current.id}:${change.path}`] ?? index === 0}
                    highlighter={highlighter}
                    onToggle={() =>
                      setOpenFiles((map) => {
                        const fileKey = `${current.id}:${change.path}`;
                        return { ...map, [fileKey]: !(map[fileKey] ?? index === 0) };
                      })
                    }
                  />
                </React.Fragment>
              ))}
            </Paper>
          )}
          {current.flags && current.flags.length > 0 && (
            <div className={classes.unsure}>
              <span className={classes.unsureLabel}>{labels.unsureAbout}</span>
              {current.flags.map((flag) => renderFlag(flag, true))}
            </div>
          )}
        </section>
        {current.sources && current.sources.length > 0 && (
          <ul className={classes.sources} aria-label={labels.sources}>
            {current.sources.map((source) => {
              const content = (
                <>
                  <span className={classes.sourceIcon} aria-hidden>
                    {source.icon ??
                      (source.href ? <IconLink size={14} /> : <IconFileText size={14} />)}
                  </span>
                  {source.label}
                </>
              );
              return (
                <li key={source.label} className={classes.sourceItem}>
                  {source.href ? (
                    <Anchor
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className={classes.source}
                      underline="never"
                    >
                      {content}
                    </Anchor>
                  ) : (
                    <span className={classes.source}>{content}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  const disabled = !current || loading;
  const editable = Boolean(current && current.body !== undefined);
  let actions: React.ReactNode;
  if (mode === 'reject' && current) {
    actions = (
      <div className={classes.reasons} role="group" aria-labelledby={whyId}>
        <span id={whyId} className={classes.whyReject}>
          {labels.whyReject}
        </span>
        {reasons.map((reason, index) => (
          <Button
            key={reason}
            variant="default"
            size="sm"
            data-reason={reason}
            className={classes.button}
            classNames={{ section: classes.buttonSection }}
            leftSection={
              index < 9 && shortcuts ? (
                <span className={classes.reasonKey} aria-hidden>
                  <ShortcutHint keys={String(index + 1)} className={classes.reasonKeys} />
                </span>
              ) : undefined
            }
            aria-keyshortcuts={index < 9 && shortcuts ? String(index + 1) : undefined}
            onClick={() => reject(reason)}
          >
            {reason}
          </Button>
        ))}
        <Button
          variant="subtle"
          color="gray"
          size="sm"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          aria-keyshortcuts={shortcuts ? 'Escape' : undefined}
          onClick={cancel}
        >
          {labels.cancel}
        </Button>
      </div>
    );
  } else if (mode === 'edit' && current) {
    actions = (
      <div className={classes.buttons}>
        <Button
          size="sm"
          data-action="approve"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          leftSection={<IconCheck size={16} className={classes.icon} />}
          rightSection={<Keys keys="mod+enter" hidden={!shortcuts} />}
          aria-keyshortcuts={shortcuts ? 'Control+Enter Meta+Enter' : undefined}
          onClick={approve}
        >
          {labels.approveEdits}
        </Button>
        <Button
          variant="default"
          size="sm"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          leftSection={<IconX size={16} className={classes.icon} />}
          rightSection={<Keys keys="esc" hidden={!shortcuts} />}
          aria-keyshortcuts={shortcuts ? 'Escape' : undefined}
          onClick={cancel}
        >
          {labels.cancel}
        </Button>
      </div>
    );
  } else {
    actions = (
      <div className={classes.buttons}>
        <Button
          size="sm"
          data-action="approve"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          disabled={disabled}
          leftSection={<IconCheck size={16} className={classes.icon} />}
          rightSection={<Keys keys="A" hidden={!shortcuts} />}
          aria-keyshortcuts={shortcuts ? 'A' : undefined}
          onClick={approve}
        >
          {labels.approve}
        </Button>
        <Button
          variant="default"
          size="sm"
          data-action="edit"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          disabled={disabled || !editable}
          leftSection={<IconPencil size={16} className={classes.icon} />}
          rightSection={<Keys keys="E" hidden={!shortcuts} />}
          aria-keyshortcuts={shortcuts ? 'E' : undefined}
          onClick={startEdit}
        >
          {labels.edit}
        </Button>
        <Button
          variant="default"
          size="sm"
          data-action="reject"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          disabled={disabled}
          leftSection={<IconX size={16} className={classes.icon} />}
          rightSection={<Keys keys="R" hidden={!shortcuts} />}
          aria-keyshortcuts={shortcuts ? 'R' : undefined}
          onClick={startReject}
        >
          {labels.reject}
        </Button>
        <Button
          variant="default"
          size="sm"
          data-action="skip"
          className={classes.button}
          classNames={{ section: classes.buttonSection }}
          disabled={disabled}
          leftSection={<IconChevronRight size={16} className={classes.icon} />}
          rightSection={<Keys keys="S" hidden={!shortcuts} />}
          aria-keyshortcuts={shortcuts ? 'S' : undefined}
          onClick={skip}
        >
          {labels.skip}
        </Button>
      </div>
    );
  }

  const frameStyle =
    height === undefined
      ? undefined
      : ({ '--ae-review-queue-height': heightValue(height) } as React.CSSProperties);

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-mode={mode}
      aria-busy={loading || undefined}
    >
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
      <Paper
        ref={rootRef}
        variant="card"
        component="section"
        aria-labelledby={headingId}
        tabIndex={-1}
        className={classes.frame}
        style={frameStyle}
        onKeyDown={onKeyDown}
      >
        {head}
        <Divider />
        {error && !loading ? (
          <div className={classes.error}>
            <ErrorMessage message={error} onRetry={onRetry} fullWidth />
          </div>
        ) : (
          <div className={classes.body}>
            {queue}
            <Divider orientation="vertical" className={classes.split} />
            <Divider className={classes.splitNarrow} />
            <div className={classes.main}>
              <ScrollArea
                className={classes.mainScroll}
                classNames={{ scrollbar: classes.mainScrollbar }}
                type="auto"
              >
                {detail}
              </ScrollArea>
              <Divider />
              <div ref={actionsRef} className={classes.actions} data-mode={mode}>
                {actions}
              </div>
            </div>
          </div>
        )}
      </Paper>
    </Box>
  );
});

ReviewQueue.displayName = 'ReviewQueue';
