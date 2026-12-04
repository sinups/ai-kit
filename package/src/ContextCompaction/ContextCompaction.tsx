import React, { memo, useEffect, useId, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Divider,
  Paper,
  Popover,
  Progress,
  ScrollArea,
  Skeleton,
  VisuallyHidden,
} from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import {
  IconFileText,
  IconSettings,
  IconSparkles,
  IconStack2,
  IconTerminal2,
  IconTool,
  IconUser,
  type Icon,
} from '@tabler/icons-react';
import { formatPercent, getUsageRatio } from '../ContextUsage/context-usage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import { formatTokens } from '../utils/format-tokens';
import {
  CONTEXT_COMPACTION_LEGEND_KINDS,
  clampIndex,
  getEntriesTokens,
  getFoldedSinceLast,
  getSummaryTokensBefore,
  type ContextCompactionEntry,
  type ContextCompactionEntryKind,
  type ContextCompactionFoldedEntry,
} from './context-compaction';
import classes from './ContextCompaction.module.css';

export interface ContextCompactionLabels {
  /** Title when `title` is not set */
  title: string;
  /** Accessible name of the usage bar */
  meter: string;
  /** Text of the usage bar for screen readers, `{used}` and `{limit}` are replaced */
  meterValue: string;
  /** Text after the used tokens, `{limit}` is replaced */
  of: string;
  /** Free space, `{tokens}` is replaced */
  left: string;
  /** Where the agent compacts on its own, `{tokens}` is replaced */
  compactsAt: string;
  /** Status from the threshold on */
  nearLimit: string;
  /** Status while entries are being compacted, `{count}` is replaced */
  compacting: string;
  /** Announced when compaction starts, `{count}` is replaced */
  compactingAnnouncement: string;
  /** Button that compacts by hand */
  compactNow: string;
  /** Accessible name of the list of entries */
  list: string;
  /** Shown in the list when `entries` is empty */
  empty: string;
  /** Accessible name of the card while it loads */
  loading: string;
  /** Tokens of an entry for screen readers, `{tokens}` is replaced */
  tokens: string;
  /** Size of a summary before compaction, `{tokens}` is replaced */
  was: string;
  /** Number of entries in a summary, `{count}` is replaced */
  entries: string;
  /** Title of the card of a summary, `{count}` is replaced */
  summaryCard: string;
  /** Last line of the card of a summary, `{count}` is replaced */
  more: string;
  /** Added to an entry that is being compacted */
  compactingEntry: string;
  /** Announced when entries fold into a summary, `{count}`, `{before}` and `{after}` are replaced */
  folded: string;
  /** Name of system prompt entries */
  system: string;
  /** Name of tool definition entries */
  tools: string;
  /** Name of the person's messages */
  user: string;
  /** Name of the agent's messages */
  assistant: string;
  /** Name of tool results */
  tool: string;
  /** Name of files */
  file: string;
  /** Name of summaries */
  summary: string;
}

export const DEFAULT_CONTEXT_COMPACTION_LABELS: ContextCompactionLabels = {
  title: 'Context',
  meter: 'Context window',
  meterValue: '{used} of {limit} tokens',
  of: 'of {limit}',
  left: '{tokens} left',
  compactsAt: 'compacts at {tokens}',
  nearLimit: 'Near the limit',
  compacting: 'Compacting {count}',
  compactingAnnouncement: 'Compacting {count} entries',
  compactNow: 'Compact now',
  list: 'Entries in the context',
  empty: 'Nothing in the context yet',
  loading: 'Loading the context',
  tokens: '{tokens} tokens',
  was: 'was {tokens}',
  entries: '{count} entries',
  summaryCard: '{count} entries in one summary',
  more: 'and {count} more',
  compactingEntry: 'being compacted',
  folded: '{count} entries folded into a summary, {before} → {after}',
  system: 'System prompt',
  tools: 'Tool definitions',
  user: 'You',
  assistant: 'Agent',
  tool: 'Tools',
  file: 'Files',
  summary: 'Summary',
};

export interface ContextCompactionProps {
  /** What sits in the context window, oldest first */
  entries: ContextCompactionEntry[];
  /** Size of the context window in tokens */
  limit: number;
  /** Tokens in the window, the sum of `entries` by default */
  used?: number;
  /** Share of `limit` where the agent compacts on its own: the dashed mark, and the percentage turns amber from there, `0.8` by default */
  threshold?: number;
  /** Name in the header, `labels.title` by default */
  title?: React.ReactNode;
  /** Small tag next to the title, for example the model */
  model?: React.ReactNode;
  /** Ids of the entries being compacted right now */
  compacting?: string[];
  /** Shows the footer with the colors and a Compact now button; a returned promise keeps the button busy until it settles */
  onCompact?: () => void | Promise<void>;
  /** Why the last compaction failed, shown in the footer next to the button */
  error?: React.ReactNode;
  /** Shows placeholders while the context loads */
  loading?: boolean;
  /** Rows the list shows before it scrolls, `7` by default */
  rows?: number;
  /** Draws the card surface; pass `false` when the host panel already has one, `true` by default */
  withCard?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<ContextCompactionLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const KIND_ICONS: Record<ContextCompactionEntryKind, Icon> = {
  system: IconSettings,
  tools: IconTool,
  user: IconUser,
  assistant: IconSparkles,
  tool: IconTerminal2,
  file: IconFileText,
  summary: IconStack2,
};

const CARD_ROWS = 8;
const CARD_WIDTH = 300;
const FOLD_MS = 420;
const EMPTY_GHOSTS = new Map<string, ContextCompactionEntry[]>();
const EMPTY_IDS: string[] = [];

function KindIcon({ entry }: { entry: Pick<ContextCompactionEntry, 'kind' | 'icon'> }) {
  const KindGlyph = KIND_ICONS[entry.kind];
  return (
    <span className={classes.icon} data-kind={entry.kind} aria-hidden>
      {entry.icon ?? <KindGlyph className={classes.glyph} />}
    </span>
  );
}

function SummaryCard({
  entry,
  labels,
}: {
  entry: ContextCompactionEntry;
  labels: ContextCompactionLabels;
}) {
  const folded: ContextCompactionFoldedEntry[] = entry.folded ?? [];
  const before = getSummaryTokensBefore(entry);
  const shown = folded.slice(0, CARD_ROWS);
  return (
    <div className={classes.card}>
      <div className={classes.cardHead}>
        <span className={classes.cardTitle}>
          {fillTemplate(labels.summaryCard, { count: folded.length })}
        </span>
        {before !== undefined && (
          <span className={classes.cardMeta}>
            {`${formatTokens(before)} → ${formatTokens(entry.tokens)}`}
          </span>
        )}
      </div>
      {shown.length > 0 && (
        <ul className={classes.cardList}>
          {shown.map((item) => (
            <li key={item.id} className={classes.cardRow}>
              <KindIcon entry={item} />
              <span className={classes.cardName} title={item.label}>
                {item.label}
              </span>
              <span className={classes.cardTokens}>{formatTokens(item.tokens)}</span>
            </li>
          ))}
        </ul>
      )}
      {folded.length > shown.length && (
        <div className={classes.cardMore}>
          {fillTemplate(labels.more, { count: folded.length - shown.length })}
        </div>
      )}
    </div>
  );
}

/** Card of an agent's context window: what fills it, how close it is to compacting, and what a compaction folded */
export const ContextCompaction = memo(function ContextCompaction({
  entries,
  limit,
  used,
  threshold = 0.8,
  title,
  model,
  compacting = EMPTY_IDS,
  onCompact,
  error,
  loading = false,
  rows = 7,
  withCard = true,
  labels: labelsProp,
  className,
  style,
}: ContextCompactionProps) {
  const labels = { ...DEFAULT_CONTEXT_COMPACTION_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const reduceMotion = useReducedMotion();
  const [previous, setPrevious] = useState(entries);
  const [ghosts, setGhosts] = useState(EMPTY_GHOSTS);
  const [announcement, setAnnouncement] = useState('');
  const [previousCompacting, setPreviousCompacting] = useState(compacting.length);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const initialIds = useRef<Set<string> | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const viewportRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const pointerFocus = useRef(false);

  if (initialIds.current === null && !loading && entries.length > 0) {
    initialIds.current = new Set(entries.map((entry) => entry.id));
  }
  const isNew = (id: string) => initialIds.current !== null && !initialIds.current.has(id);

  if (previous !== entries) {
    const folded = getFoldedSinceLast(previous, entries);
    setPrevious(entries);
    if (folded.size > 0) {
      setGhosts(reduceMotion ? EMPTY_GHOSTS : folded);
      const summary = entries.find((entry) => folded.has(entry.id));
      if (summary) {
        setAnnouncement(
          fillTemplate(labels.folded, {
            count: summary.folded?.length ?? 0,
            before: formatTokens(getSummaryTokensBefore(summary) ?? 0),
            after: formatTokens(summary.tokens),
          })
        );
      }
    }
  }

  if (previousCompacting !== compacting.length) {
    setPreviousCompacting(compacting.length);
    if (compacting.length > 0) {
      setAnnouncement(fillTemplate(labels.compactingAnnouncement, { count: compacting.length }));
    }
  }

  useEffect(() => {
    if (ghosts.size === 0) {
      return undefined;
    }
    const timer = window.setTimeout(() => setGhosts(EMPTY_GHOSTS), FOLD_MS);
    return () => window.clearTimeout(timer);
  }, [ghosts]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport && atBottom.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }, [entries.length]);

  const usedTokens = used ?? getEntriesTokens(entries);
  const ratio = getUsageRatio(usedTokens, limit);
  const over = limit > 0 && usedTokens >= limit * threshold;
  const compactingIds = new Set(compacting);
  const isCompacting = compacting.length > 0;
  const current = clampIndex(activeIndex, entries.length);
  const currentEntry = current === -1 ? null : entries[current];
  const linkedId = hoverId ?? (focused ? (currentEntry?.id ?? null) : null);
  const focusedSummaryId =
    focused && keyboardFocus && currentEntry?.kind === 'summary' && currentEntry.folded?.length
      ? currentEntry.id
      : null;
  const peekId = hoverId ?? focusedSummaryId;
  const openId = pinnedId ?? (peekId === dismissedId ? null : peekId);
  const usedText = formatTokens(usedTokens);
  const limitText = formatTokens(limit);
  const busy = isCompacting || pending || loading;

  const focusRow = (index: number) => {
    const entry = entries[index];
    if (!entry) {
      return;
    }
    setActiveIndex(index);
    setDismissedId(null);
    rowRefs.current.get(entry.id)?.focus();
  };

  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const last = entries.length - 1;
    const keys: Record<string, number> = {
      ArrowDown: Math.min(last, current + 1),
      ArrowUp: Math.max(0, current - 1),
      Home: 0,
      End: last,
    };
    if (event.key in keys) {
      event.preventDefault();
      setPinnedId(null);
      focusRow(keys[event.key]);
      return;
    }
    if (event.key === 'Escape' && openId) {
      event.preventDefault();
      setPinnedId(null);
      setHoverId(null);
      setFocused(false);
      setDismissedId(null);
    }
  };

  const togglePinned = (id: string, index: number) => {
    setActiveIndex(index);
    const unpin = pinnedId === id;
    setPinnedId(unpin ? null : id);
    setDismissedId(unpin ? id : null);
  };

  const runCompact = () => {
    if (!onCompact || busy) {
      return;
    }
    const result = onCompact();
    if (result && typeof result.then === 'function') {
      setPending(true);
      result.then(
        () => setPending(false),
        () => setPending(false)
      );
    }
  };

  const status = isCompacting ? (
    <StatusBadge
      status="running"
      size="sm"
      label={fillTemplate(labels.compacting, { count: compacting.length })}
    />
  ) : over ? (
    <StatusBadge status="warning" size="sm" withIcon={false} label={labels.nearLimit} />
  ) : null;

  const renderRow = (entry: ContextCompactionEntry, index: number) => {
    const isSummary = entry.kind === 'summary';
    const before = isSummary ? getSummaryTokensBefore(entry) : undefined;
    const foldedCount = entry.folded?.length ?? 0;
    const hasCard = isSummary && foldedCount > 0;
    const kindLabel = labels[entry.kind];
    const tokensText = formatTokens(entry.tokens);
    const entryCompacting = compactingIds.has(entry.id);
    const name = [
      entry.label.trim().toLowerCase() === kindLabel.trim().toLowerCase() ? null : kindLabel,
      entry.label,
      fillTemplate(labels.tokens, { tokens: tokensText }),
      before !== undefined ? fillTemplate(labels.was, { tokens: formatTokens(before) }) : null,
      hasCard ? fillTemplate(labels.entries, { count: foldedCount }) : null,
      entryCompacting ? labels.compactingEntry : null,
    ]
      .filter(Boolean)
      .join(', ');
    const setRef = (node: HTMLDivElement | null) => {
      if (node) {
        rowRefs.current.set(entry.id, node);
      } else {
        rowRefs.current.delete(entry.id);
      }
    };
    const row = (
      <div
        ref={setRef}
        className={classes.row}
        data-kind={entry.kind}
        data-active={entry.id === linkedId || undefined}
        data-compacting={entryCompacting || undefined}
        data-enter={isNew(entry.id) || undefined}
        data-with-card={hasCard || undefined}
        role="listitem"
        tabIndex={index === current ? 0 : -1}
        aria-label={name}
        aria-describedby={hasCard ? `${baseId}-folded-${entry.id}` : undefined}
        onFocus={() => {
          setActiveIndex(index);
          setFocused(true);
          setKeyboardFocus(!pointerFocus.current);
          pointerFocus.current = false;
          if (dismissedId !== entry.id) {
            setDismissedId(null);
          }
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'touch') {
            setHoverId(entry.id);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'touch') {
            setHoverId(null);
            const keyboardHere = keyboardFocus && event.currentTarget === document.activeElement;
            if (dismissedId === entry.id && !keyboardHere) {
              setDismissedId(null);
            }
          }
        }}
        onPointerDown={() => {
          pointerFocus.current = true;
          setKeyboardFocus(false);
        }}
        onClick={() => {
          pointerFocus.current = false;
          if (hasCard) {
            togglePinned(entry.id, index);
          }
        }}
        onKeyDown={(event) => {
          if (hasCard && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            togglePinned(entry.id, index);
          }
        }}
      >
        <KindIcon entry={entry} />
        <span className={classes.label} title={entry.label} dir="auto">
          {entry.label}
        </span>
        {hasCard && (
          <span className={classes.was} aria-hidden>
            {fillTemplate(labels.entries, { count: foldedCount })}
            {before !== undefined && (
              <>
                {' · '}
                <s className={classes.before}>{formatTokens(before)}</s>
              </>
            )}
          </span>
        )}
        <span className={classes.tokens} aria-hidden>
          {tokensText}
        </span>
        {hasCard && (
          <span id={`${baseId}-folded-${entry.id}`} hidden>
            {(entry.folded ?? [])
              .map((item) =>
                [
                  labels[item.kind],
                  item.label,
                  fillTemplate(labels.tokens, { tokens: formatTokens(item.tokens) }),
                ].join(', ')
              )
              .join('; ')}
          </span>
        )}
      </div>
    );
    if (!hasCard) {
      return row;
    }
    const cardId = `${baseId}-card-${entry.id}`;
    return (
      <Popover
        opened={openId === entry.id}
        onDismiss={() => {
          setPinnedId(null);
          setHoverId(null);
        }}
        position="bottom-start"
        offset={4}
        width={CARD_WIDTH}
        withRoles={false}
        returnFocus={false}
        id={cardId}
        classNames={{ dropdown: classes.cardDropdown }}
      >
        <Popover.Target>{row}</Popover.Target>
        <Popover.Dropdown aria-hidden>
          <SummaryCard entry={entry} labels={labels} />
        </Popover.Dropdown>
      </Popover>
    );
  };

  const renderGhost = (entry: ContextCompactionEntry) => (
    <div
      key={`ghost-${entry.id}`}
      className={classes.row}
      data-kind={entry.kind}
      data-ghost
      aria-hidden
    >
      <KindIcon entry={entry} />
      <span className={classes.label}>{entry.label}</span>
      <span className={classes.tokens}>{formatTokens(entry.tokens)}</span>
    </div>
  );

  const placeholder = (
    <div aria-hidden>
      <div className={classes.meter}>
        <Skeleton className={classes.barPlaceholder} />
      </div>
      <div className={classes.meta}>
        <Skeleton className={classes.metaPlaceholder} />
      </div>
      <div
        className={classes.placeholderRows}
        style={{ '--context-compaction-rows': rows } as React.CSSProperties}
      >
        <Skeleton className={classes.rowPlaceholder} />
        <Skeleton className={classes.rowPlaceholder} />
        <Skeleton className={classes.rowPlaceholder} data-short />
      </div>
    </div>
  );

  const content = loading ? (
    placeholder
  ) : (
    <>
      <div
        className={classes.meter}
        role="meter"
        aria-label={labels.meter}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(usedTokens, limit)}
        aria-valuetext={fillTemplate(labels.meterValue, { used: usedText, limit: limitText })}
        data-linked={linkedId ? true : undefined}
      >
        <Progress.Root className={classes.bar} aria-hidden>
          {entries.map((entry) => {
            const value = getUsageRatio(entry.tokens, limit) * 100;
            const ghostEntries = ghosts.get(entry.id) ?? [];
            return (
              <React.Fragment key={entry.id}>
                <Progress.Section
                  value={value}
                  withAria={false}
                  className={classes.slice}
                  data-kind={entry.kind}
                  data-active={entry.id === linkedId || undefined}
                  data-compacting={compactingIds.has(entry.id) || undefined}
                  data-enter={isNew(entry.id) || undefined}
                />
                {ghostEntries.map((ghost) => (
                  <Progress.Section
                    key={`ghost-${ghost.id}`}
                    value={getUsageRatio(ghost.tokens, limit) * 100}
                    withAria={false}
                    className={classes.slice}
                    data-kind={ghost.kind}
                    data-ghost
                  />
                ))}
              </React.Fragment>
            );
          })}
        </Progress.Root>
        {limit > 0 && threshold > 0 && threshold < 1 && (
          <span className={classes.mark} style={{ insetInlineStart: `${threshold * 100}%` }} />
        )}
      </div>

      <div className={classes.meta}>
        <span className={classes.metaStart}>
          <b className={classes.metaUsed}>{usedText}</b>{' '}
          {fillTemplate(labels.of, { limit: limitText })}
        </span>
        <span className={classes.metaEnd}>
          {fillTemplate(labels.left, { tokens: formatTokens(Math.max(0, limit - usedTokens)) })}
          {threshold > 0 && threshold < 1 && limit > 0
            ? ` · ${fillTemplate(labels.compactsAt, { tokens: formatTokens(limit * threshold) })}`
            : ''}
        </span>
      </div>

      <ScrollArea
        className={classes.scroll}
        classNames={{ content: classes.scrollContent }}
        viewportRef={viewportRef}
        scrollbars="y"
        type="auto"
        overscrollBehavior="contain"
        style={{ '--context-compaction-rows': rows } as React.CSSProperties}
        onScrollPositionChange={({ y }) => {
          const viewport = viewportRef.current;
          if (viewport) {
            atBottom.current = y + viewport.clientHeight >= viewport.scrollHeight - 4;
          }
        }}
      >
        {entries.length === 0 ? (
          <div className={classes.empty}>{labels.empty}</div>
        ) : (
          <div
            role="list"
            tabIndex={-1}
            className={classes.list}
            aria-label={labels.list}
            onKeyDown={onListKeyDown}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setFocused(false);
                setPinnedId(null);
                setDismissedId(null);
              }
            }}
          >
            {entries.map((entry, index) => (
              <React.Fragment key={entry.id}>
                {renderRow(entry, index)}
                {(ghosts.get(entry.id) ?? []).map(renderGhost)}
              </React.Fragment>
            ))}
          </div>
        )}
      </ScrollArea>
    </>
  );

  const body = (
    <>
      <div className={classes.header}>
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {model && (
          <Badge size="sm" className={classes.model}>
            {model}
          </Badge>
        )}
        <span className={classes.state}>
          {!loading && status}
          {!loading && (
            <span className={classes.percent} data-over={over || undefined}>
              {formatPercent(ratio)}
            </span>
          )}
        </span>
      </div>
      {loading && <VisuallyHidden>{labels.loading}</VisuallyHidden>}
      {content}
      {onCompact && (
        <>
          <Divider className={classes.rule} />
          <div className={classes.footer}>
            {error ? (
              <div className={classes.error} role="alert">
                {error}
              </div>
            ) : (
              <ul className={classes.legend} aria-hidden>
                {CONTEXT_COMPACTION_LEGEND_KINDS.map((kind) => (
                  <li key={kind} className={classes.key}>
                    <span className={classes.swatch} data-kind={kind} />
                    {labels[kind]}
                  </li>
                ))}
              </ul>
            )}
            <Button
              variant="default"
              size="sm"
              className={classes.compact}
              loading={pending}
              data-disabled={isCompacting || loading || undefined}
              aria-disabled={isCompacting || loading || undefined}
              onClick={runCompact}
            >
              {labels.compactNow}
            </Button>
          </div>
        </>
      )}
      <VisuallyHiddenStatus>{announcement}</VisuallyHiddenStatus>
    </>
  );

  const rootProps = {
    className: cx(classes.root, className),
    style,
    'aria-labelledby': titleId,
    'aria-busy': loading || undefined,
    'data-with-card': withCard || undefined,
    'data-over': over || undefined,
    'data-compacting': isCompacting || undefined,
  };

  return withCard ? (
    <Paper component="section" variant="card" {...rootProps}>
      {body}
    </Paper>
  ) : (
    <Box component="section" {...rootProps}>
      {body}
    </Box>
  );
});

ContextCompaction.displayName = 'ContextCompaction';
