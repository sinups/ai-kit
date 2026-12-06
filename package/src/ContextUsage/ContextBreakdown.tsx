import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Progress,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconChevronRight, IconX } from '@tabler/icons-react';
import { Unfold } from '../primitives/Unfold/Unfold';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import { formatTokens as formatTokenCount } from '../utils/format-tokens';
import {
  getBreakdownTotal,
  getGroupCells,
  getGroupColor,
  getGroupTokens,
  sortBreakdownItems,
  sortSuggestions,
  type ContextBreakdownGroup,
  type ContextSuggestion,
  type ContextSuggestionSeverity,
} from './context-breakdown';
import { formatPercent, getUsageLevel, getUsageRatio } from './context-usage';
import classes from './ContextBreakdown.module.css';

export interface ContextBreakdownLabels {
  /** `{used}`, `{total}` and `{percent}` are replaced */
  summary: string;
  /** Header of the suggestions list */
  suggestions: string;
  /** Savings text, `{tokens}` is replaced */
  savings: string;
  /** Accessible label of the usage bar */
  bar: string;
  /** Text next to the large number of the summary, `{total}` is replaced */
  summaryTotal: string;
  /** Footer text with the free space, `{tokens}` is replaced */
  free: string;
  /** Footer text for the group under the pointer or focus, `{label}` and `{percent}` are replaced */
  share: string;
  /** Announced and shown while the action of a group is pending */
  working: string;
  /** Announced and shown once an action freed space, `{tokens}` is replaced */
  saved: string;
  /** Accessible name of the remove button of an item, `{label}` is replaced */
  removeItem: string;
  /** Shown instead of the rows when `groups` is empty */
  empty: string;
  /** Read before the title of a suggestion, since its dot carries the severity only by color */
  severity: Record<ContextSuggestionSeverity, string>;
}

export interface ContextBreakdownAction {
  /** Text of the button */
  label: string;
  /** Runs the action */
  onClick: () => void;
}

export interface ContextBreakdownProps {
  /** Groups of the context, for example System, Tools, MCP tools, Agents, Memory files, Skills, Messages */
  groups: ContextBreakdownGroup[];
  /** Context window size in tokens */
  total: number;
  /** Tokens in the context, the sum of `groups` by default */
  used?: number;
  /** Ways to free context, most severe first */
  suggestions?: ContextSuggestion[];
  /** `compact` fits the ContextUsage popover, `full` a settings page, `full` by default */
  variant?: 'compact' | 'full';
  /** Ids of groups expanded on the first render */
  defaultExpanded?: string[];
  /** Ids of the expanded groups, makes the expansion controlled */
  expanded?: string[];
  /** Called with the ids of the expanded groups when a group is opened or closed */
  onExpandedChange?: (expanded: string[]) => void;
  /** Heading above the summary, for example `Context window` */
  title?: React.ReactNode;
  /** Model name shown as a tag next to the heading */
  model?: React.ReactNode;
  /** Icon before the model name */
  modelIcon?: React.ReactNode;
  /** Ratio from which the usage reads as a warning, `0.8` by default */
  warnAt?: number;
  /** Ratio from which the usage reads as full, `0.95` by default */
  dangerAt?: number;
  /** Adds a remove button to every item of a group; remove the item from `groups` in the handler */
  onRemoveItem?: (groupId: string, itemId: string) => void;
  /** Button in the footer, for example `New chat` */
  action?: ContextBreakdownAction;
  /** Writes a token count, `176k` and `1.2M` by default */
  formatTokens?: (tokens: number) => string;
  /** Overrides of the default English labels */
  labels?: Partial<ContextBreakdownLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export const DEFAULT_CONTEXT_BREAKDOWN_LABELS: ContextBreakdownLabels = {
  summary: '{used} / {total} tokens · {percent}',
  suggestions: 'Suggestions',
  savings: 'frees about {tokens} tokens',
  bar: 'Context usage by group',
  summaryTotal: 'of {total} tokens',
  free: '{tokens} left',
  share: '{label} · {percent} of the window',
  working: 'Working…',
  saved: 'Saved {tokens} tokens',
  removeItem: 'Remove {label}',
  empty: 'Nothing in the context yet',
  severity: { info: 'Info', warning: 'Warning', critical: 'Critical' },
};

const CELLS = 216;
const WAVE_MS = 900;

/** What fills the context window, group by group, with suggestions to free space */
export const ContextBreakdown = memo(function ContextBreakdown({
  groups,
  total,
  used,
  suggestions = [],
  variant = 'full',
  defaultExpanded = [],
  expanded: expandedProp,
  onExpandedChange,
  title,
  model,
  modelIcon,
  warnAt = 0.8,
  dangerAt = 0.95,
  onRemoveItem,
  action,
  formatTokens = formatTokenCount,
  labels: labelsProp,
  className,
  style,
}: ContextBreakdownProps) {
  const labels = { ...DEFAULT_CONTEXT_BREAKDOWN_LABELS, ...labelsProp };
  const baseId = useId();
  const [expanded, setExpanded] = useUncontrolled<string[]>({
    value: expandedProp,
    defaultValue: defaultExpanded,
    finalValue: [],
    onChange: onExpandedChange,
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [usedBefore, setUsedBefore] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const toggles = useRef(new Map<string, HTMLElement>());
  const rows = useRef(new Map<string, HTMLElement>());
  const focusAfterAction = useRef<string | null>(null);
  const movingFocus = useRef(false);
  const usedTokens = used ?? getBreakdownTotal(groups);
  const ratio = getUsageRatio(usedTokens, total);
  const level = getUsageLevel(ratio, warnAt, dangerAt);
  const sortedSuggestions = useMemo(() => sortSuggestions(suggestions), [suggestions]);
  const cells = useMemo(() => getGroupCells(groups, total, CELLS), [groups, total]);
  const activeIndex = activeId === null ? -1 : groups.findIndex((group) => group.id === activeId);
  const busyIndex = busyId === null ? -1 : groups.findIndex((group) => group.id === busyId);
  const busyCells = busyIndex === -1 ? 0 : cells.filter((owner) => owner === busyIndex).length;
  const active = activeIndex === -1 ? null : groups[activeIndex];
  let waveStep = 0;
  const summary = fillTemplate(labels.summary, {
    used: formatTokens(usedTokens),
    total: formatTokens(total),
    percent: formatPercent(ratio),
  });

  function moveFocus(target: HTMLElement | undefined) {
    movingFocus.current = true;
    target?.focus();
    movingFocus.current = false;
  }

  useEffect(() => {
    if (usedBefore === null) {
      return;
    }
    setSaved(usedBefore > usedTokens ? usedBefore - usedTokens : null);
    setUsedBefore(null);
  }, [usedBefore, usedTokens]);

  useEffect(() => {
    const id = focusAfterAction.current;
    if (id === null || busyId !== null) {
      return;
    }
    const focused = document.activeElement;
    if (focused && focused !== document.body) {
      const owner = rows.current.get(id);
      if (!owner?.contains(focused)) {
        focusAfterAction.current = null;
      }
      return;
    }
    focusAfterAction.current = null;
    moveFocus(toggles.current.get(id) ?? rows.current.get(id));
  });

  const toggle = (id: string) =>
    setExpanded(expanded.includes(id) ? expanded.filter((item) => item !== id) : [...expanded, id]);

  const runGroupAction = (group: ContextBreakdownGroup) => {
    if (busyId !== null || !group.action) {
      return;
    }
    const before = usedTokens;
    setActiveId(null);
    setSaved(null);
    focusAfterAction.current = group.id;
    const result = group.action.onClick();
    if (result && typeof result.then === 'function') {
      setBusyId(group.id);
      result.then(
        () => {
          setBusyId(null);
          setUsedBefore(before);
        },
        () => setBusyId(null)
      );
      return;
    }
    setUsedBefore(before);
  };

  const removeItem = (groupId: string, itemId: string) => {
    moveFocus(toggles.current.get(groupId));
    onRemoveItem?.(groupId, itemId);
  };

  const savedText =
    saved === null ? '' : fillTemplate(labels.saved, { tokens: formatTokens(saved) });
  const status = busyId !== null ? labels.working : savedText;
  const caption =
    busyId !== null
      ? labels.working
      : active
        ? fillTemplate(labels.share, {
            label: active.label,
            percent: formatPercent(getUsageRatio(getGroupTokens(active), total)),
          })
        : savedText ||
          fillTemplate(labels.free, { tokens: formatTokens(Math.max(0, total - usedTokens)) });
  const captionTone =
    busyId !== null || active
      ? undefined
      : savedText
        ? 'saved'
        : level === 'normal'
          ? undefined
          : level;

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-variant={variant}
      data-level={level}
      data-linked={active ? true : undefined}
    >
      {(title || model) && (
        <div className={classes.header}>
          <span className={classes.title}>{title}</span>
          {model && (
            <Badge className={classes.model} leftSection={modelIcon}>
              {model}
            </Badge>
          )}
        </div>
      )}

      <div className={classes.total}>{summary}</div>

      <div className={classes.figure}>
        <span className={classes.figureValue}>
          {formatTokens(active ? getGroupTokens(active) : usedTokens)}
        </span>
        <span className={classes.figureCaption}>
          {active
            ? active.label
            : fillTemplate(labels.summaryTotal, { total: formatTokens(total) })}
        </span>
        <Badge className={classes.pill} data-level={level}>
          {formatPercent(ratio)}
        </Badge>
      </div>

      <Progress.Root
        size="xs"
        role="img"
        aria-label={`${labels.bar}: ${summary}`}
        classNames={{ root: classes.bar }}
      >
        {groups.map((group, index) => {
          const tokens = getGroupTokens(group);
          const value = getUsageRatio(tokens, total) * 100;
          if (value <= 0) {
            return null;
          }
          return (
            <Tooltip
              key={group.id}
              label={`${group.label} · ${formatTokens(tokens)}`}
              disabled={variant === 'compact'}
              withArrow
            >
              <Progress.Section value={value} color={getGroupColor(group, index)} aria-hidden />
            </Tooltip>
          );
        })}
      </Progress.Root>

      <div className={classes.cells} aria-hidden>
        <div className={classes.cellGrid}>
          {cells.map((owner, cell) => {
            const busy = owner !== -1 && owner === busyIndex;
            const wave = busy ? waveStep++ : 0;
            return (
              <span
                key={cell}
                className={classes.cell}
                data-active={owner !== -1 && owner === activeIndex ? true : undefined}
                data-busy={busy || undefined}
                style={
                  owner === -1
                    ? undefined
                    : {
                        backgroundColor: getGroupColor(groups[owner], owner),
                        animationDelay: busy
                          ? `${Math.round((wave / busyCells) * WAVE_MS)}ms`
                          : undefined,
                      }
                }
              />
            );
          })}
        </div>
      </div>

      <div className={classes.groups}>
        {groups.length === 0 && <div className={classes.empty}>{labels.empty}</div>}
        {groups.map((group, index) => {
          const tokens = getGroupTokens(group);
          const items = group.items ?? [];
          const expandable = items.length > 0;
          const isOpen = expandable && expanded.includes(group.id);
          const isBusy = busyId === group.id;
          const panelId = `${baseId}-${group.id}`;
          const valueId = `${baseId}-${group.id}-value`;
          const head = (
            <>
              <span
                className={classes.swatch}
                style={{ backgroundColor: getGroupColor(group, index) }}
              />
              <span className={classes.labelCell}>
                <span className={classes.label} title={group.label}>
                  {group.label}
                </span>
                {expandable && (
                  <IconChevronRight size={12} className={classes.chevron} aria-hidden />
                )}
              </span>
            </>
          );
          const numbers = (
            <>
              <span id={valueId} className={cx(classes.numeric, classes.value)}>
                {formatTokens(tokens)}
              </span>
              <span className={cx(classes.numeric, classes.percent)}>
                {formatPercent(getUsageRatio(tokens, total))}
              </span>
            </>
          );
          const setRow = (node: HTMLElement | null) => {
            if (node) {
              rows.current.set(group.id, node);
            } else {
              rows.current.delete(group.id);
            }
          };
          const setToggle = (node: HTMLElement | null) => {
            if (node) {
              toggles.current.set(group.id, node);
            } else {
              toggles.current.delete(group.id);
            }
          };

          return (
            <div
              key={group.id}
              className={classes.group}
              data-active={group.id === activeId || undefined}
              onMouseEnter={() => setActiveId(group.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => {
                if (!movingFocus.current) {
                  setActiveId(group.id);
                }
              }}
              onBlur={() => setActiveId(null)}
            >
              <div
                ref={setRow}
                tabIndex={expandable ? undefined : -1}
                className={classes.row}
                data-expandable={expandable || undefined}
                data-expanded={isOpen || undefined}
              >
                {expandable ? (
                  <UnstyledButton
                    ref={setToggle}
                    className={classes.toggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-describedby={group.action ? valueId : undefined}
                    onClick={() => toggle(group.id)}
                  >
                    {head}
                    {!group.action && numbers}
                  </UnstyledButton>
                ) : (
                  <div className={classes.toggle}>
                    {head}
                    {!group.action && numbers}
                  </div>
                )}
                {group.action && (
                  <>
                    <Button
                      size="compact-xs"
                      variant="subtle"
                      color="gray"
                      className={classes.groupAction}
                      leftSection={isBusy ? <Spinner size={12} /> : group.action.icon}
                      aria-busy={isBusy || undefined}
                      aria-disabled={(busyId !== null && !isBusy) || undefined}
                      data-busy={isBusy || undefined}
                      onClick={() => runGroupAction(group)}
                    >
                      {group.action.label}
                    </Button>
                    {numbers}
                  </>
                )}
              </div>
              {expandable && (
                <Unfold open={isOpen} id={panelId}>
                  <div className={classes.items}>
                    {sortBreakdownItems(items).map((item) => (
                      <div key={item.id} className={classes.item}>
                        <span className={classes.label} title={item.label}>
                          {item.label}
                          {item.description && variant === 'full' && (
                            <span className={classes.description}> · {item.description}</span>
                          )}
                        </span>
                        <span className={classes.numeric}>{formatTokens(item.tokens)}</span>
                        {onRemoveItem && (
                          <ActionIcon
                            size="sm"
                            variant="subtle"
                            color="gray"
                            className={classes.remove}
                            aria-label={fillTemplate(labels.removeItem, { label: item.label })}
                            onClick={() => removeItem(group.id, item.id)}
                          >
                            <IconX size={14} aria-hidden />
                          </ActionIcon>
                        )}
                      </div>
                    ))}
                  </div>
                </Unfold>
              )}
            </div>
          );
        })}
      </div>

      {sortedSuggestions.length > 0 && (
        <div className={classes.suggestions}>
          <div className={classes.heading}>{labels.suggestions}</div>
          {sortedSuggestions.map((suggestion, index) => (
            <div
              key={suggestion.id ?? `${suggestion.title}-${index}`}
              className={classes.suggestion}
              data-severity={suggestion.severity}
            >
              <div className={classes.suggestionText}>
                <span className={classes.severity} aria-hidden />
                <VisuallyHidden>{`${labels.severity[suggestion.severity]}: `}</VisuallyHidden>
                <span className={classes.suggestionTitle}>{suggestion.title}</span>
                {suggestion.description && variant === 'full' && (
                  <span className={classes.description}> {suggestion.description}</span>
                )}
                {suggestion.savings ? (
                  <span className={classes.savings}>
                    {fillTemplate(labels.savings, { tokens: formatTokens(suggestion.savings) })}
                  </span>
                ) : null}
              </div>
              {suggestion.action && (
                <UnstyledButton className={classes.action} onClick={suggestion.action.onClick}>
                  {suggestion.action.label}
                </UnstyledButton>
              )}
            </div>
          ))}
        </div>
      )}

      <div className={classes.tray} data-with-action={action ? true : undefined}>
        <span className={classes.trayCaption} data-tone={captionTone}>
          {caption}
        </span>
        {action && (
          <Button
            size="compact-sm"
            variant="default"
            className={classes.trayAction}
            rightSection={<IconArrowRight size={14} className={classes.trayArrow} aria-hidden />}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        )}
      </div>

      <VisuallyHiddenStatus>{status}</VisuallyHiddenStatus>
    </Box>
  );
});

ContextBreakdown.displayName = 'ContextBreakdown';
