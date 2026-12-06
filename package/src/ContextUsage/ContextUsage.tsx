import React, { memo, useEffect, useRef, useState } from 'react';
import {
  Box,
  ColorSwatch,
  MantineColor,
  Popover,
  RingProgress,
  UnstyledButton,
} from '@mantine/core';
import { useTimeout } from '@mantine/hooks';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import { formatTokens as formatTokenCount } from '../utils/format-tokens';
import {
  ContextBreakdown,
  DEFAULT_CONTEXT_BREAKDOWN_LABELS,
  type ContextBreakdownAction,
  type ContextBreakdownLabels,
} from './ContextBreakdown';
import {
  getColorVar,
  getGroupColor,
  getGroupTokens,
  type ContextBreakdownGroup,
  type ContextSuggestion,
} from './context-breakdown';
import {
  formatPercent,
  getUsageLevel,
  getUsageRatio,
  type ContextUsageLevel,
} from './context-usage';
import { useInputToolbarDisabled } from '../input/input-toolbar-disabled';
import classes from './ContextUsage.module.css';

export type ContextUsageSegment = {
  /** Name of the part, for example `System prompt` */
  label: string;
  /** Tokens the part takes */
  value: number;
  /** Mantine color of the part in the ring and the list, one of five kit colors by position by default */
  color?: MantineColor;
};

export interface ContextUsageLabels {
  /** Compact button, `Compact conversation` by default */
  compact: string;
  /** Announced while the promise returned by `onCompact` is pending */
  compacting: string;
  /** Announced once compaction freed space, `{tokens}` is replaced */
  compacted: string;
  /** Announced when usage reaches `warnAt`; `{percent}` is replaced when present */
  warning: string;
  /** Announced when usage reaches `dangerAt`; `{percent}` is replaced when present */
  danger: string;
  /** Labels of the breakdown, `summary` is also the totals line without `breakdown` */
  breakdown: Partial<ContextBreakdownLabels>;
}

export const DEFAULT_CONTEXT_USAGE_LABELS: ContextUsageLabels = {
  compact: 'Compact conversation',
  compacting: 'Compacting…',
  compacted: 'Saved {tokens} tokens',
  warning: 'Context window is filling up',
  danger: 'Context window is almost full',
  breakdown: {},
};

export interface ContextUsageProps {
  /** Tokens currently in the context window */
  used: number;
  /** Context window size in tokens */
  total: number;
  /** Breakdown of `used`, for example system prompt, tools and messages */
  segments?: ContextUsageSegment[];
  /** Detailed groups shown in the details instead of `segments`, expandable to their items */
  breakdown?: ContextBreakdownGroup[];
  /** Ways to free context, shown under the breakdown */
  suggestions?: ContextSuggestion[];
  /** Ratio at which the ring turns to the warning color, `0.8` by default */
  warnAt?: number;
  /** Ratio at which the ring turns to the danger color, `0.95` by default */
  dangerAt?: number;
  /** Ring size in px, `20` by default */
  size?: number;
  /** Shows the percentage next to the ring, `false` by default */
  withLabel?: boolean;
  /** Renders the compact button in the details once usage reaches `warnAt`; a returned promise keeps the button busy until it settles */
  onCompact?: () => void | Promise<void>;
  /** Button in the footer of the breakdown, for example `New chat` */
  action?: ContextBreakdownAction;
  /** Adds a remove button to every item of the breakdown */
  onRemoveItem?: (groupId: string, itemId: string) => void;
  /** Heading of the breakdown, for example `Context window` */
  title?: React.ReactNode;
  /** Model name shown as a tag next to the heading */
  model?: React.ReactNode;
  /** Icon before the model name */
  modelIcon?: React.ReactNode;
  /** Accessible label of the trigger, `Context usage` by default */
  ariaLabel?: string;
  /** Opens the details on the first render without moving focus into them, `false` by default */
  defaultOpened?: boolean;
  /** Whether the details are shown, makes them controlled */
  opened?: boolean;
  /** Called with the next open state when the ring is pressed, pointed at or the details are dismissed */
  onOpenChange?: (opened: boolean) => void;
  /** Writes a token count, `176k` and `1.2M` by default; also used by the breakdown */
  formatTokens?: (tokens: number) => string;
  /** Overrides of the default English labels */
  labels?: Partial<ContextUsageLabels>;
  /**
   * Turns the ring off: it is dimmed, skipped by Tab and the details do not open on click or hover.
   * Inside a disabled `InputBar` it is on by default; pass `false` to keep the details available there.
   */
  disabled?: boolean;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const VIEWPORT_GUTTER = 16;

const LEVEL_COLOR: Record<ContextUsageLevel, MantineColor> = {
  normal: 'gray.6',
  warning: 'var(--context-usage-level-color)',
  danger: 'var(--context-usage-level-color)',
};

const SEGMENT_COLORS: MantineColor[] = ['blue.5', 'violet.5', 'teal.5', 'orange.5', 'pink.5'];

const HOVER_CLOSE_DELAY = 150;

type OpenMode = 'hover' | 'click' | 'initial';

/** Compact ring showing how much of the context window is used, with a breakdown on hover or click */
export const ContextUsage = memo(function ContextUsage({
  used,
  total,
  segments,
  breakdown,
  suggestions,
  warnAt = 0.8,
  dangerAt = 0.95,
  size = 20,
  withLabel,
  onCompact,
  action,
  onRemoveItem,
  title,
  model,
  modelIcon,
  ariaLabel = 'Context usage',
  defaultOpened = false,
  opened: openedProp,
  onOpenChange,
  formatTokens = formatTokenCount,
  labels: labelsProp,
  disabled: disabledProp,
  className,
  style,
}: ContextUsageProps) {
  const disabled = useInputToolbarDisabled(disabledProp);
  const labels = { ...DEFAULT_CONTEXT_USAGE_LABELS, ...labelsProp };
  const [openedBy, setOpenedByState] = useState<OpenMode | null>(defaultOpened ? 'initial' : null);
  const openedByRef = useRef(openedBy);
  if (openedProp === false && openedBy !== null) {
    openedByRef.current = null;
    setOpenedByState(null);
  }
  const isOpen = !disabled && (openedProp ?? openedBy !== null);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const setOpenedBy = (next: OpenMode | null) => {
    openedByRef.current = next;
    setOpenedByState(next);
    if ((next !== null) !== isOpenRef.current) {
      onOpenChange?.(next !== null);
    }
  };
  const [compacting, setCompacting] = useState(false);
  const [usedBefore, setUsedBefore] = useState<number | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pressedByKey = useRef(false);
  const returnToTrigger = useRef(false);
  const hoverClose = useTimeout(() => {
    if (openedByRef.current === 'hover') {
      setOpenedBy(null);
    }
  }, HOVER_CLOSE_DELAY);
  const hoverOpen = () => {
    hoverClose.clear();
    if (!isOpenRef.current && !disabled) {
      setOpenedBy('hover');
    }
  };
  const close = () => {
    hoverClose.clear();
    setOpenedBy(null);
  };
  const toggle = () => {
    if (disabled) {
      return;
    }
    hoverClose.clear();
    const mode = openedByRef.current;
    const fromKeyboard = pressedByKey.current;
    pressedByKey.current = false;
    if (isOpen && mode !== 'click' && fromKeyboard) {
      returnToTrigger.current = true;
      setOpenedBy('click');
      return;
    }
    const pinned = mode === 'click' || (isOpen && mode !== 'hover');
    setOpenedBy(pinned ? null : 'click');
  };
  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    pressedByKey.current = !event.defaultPrevented && (event.key === 'Enter' || event.key === ' ');
    if (
      isOpen &&
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      close();
    }
  };
  const ratio = getUsageRatio(used, total);
  const level = getUsageLevel(ratio, warnAt, dangerAt);
  const hasBreakdown = Boolean(breakdown && breakdown.length > 0);

  useEffect(() => {
    if (isOpen || !returnToTrigger.current) {
      return;
    }
    returnToTrigger.current = false;
    const ring = trigger.current;
    const active = ring?.ownerDocument.activeElement;
    if (ring && (!active || active === ring.ownerDocument.body)) {
      ring.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (usedBefore === null) {
      return;
    }
    setSaved(usedBefore > used ? usedBefore - used : null);
    setUsedBefore(null);
  }, [usedBefore, used]);

  const compact = () => {
    if (compacting || !onCompact) {
      return;
    }
    const before = used;
    trigger.current?.focus();
    setSaved(null);
    const result = onCompact();
    if (result && typeof result.then === 'function') {
      setCompacting(true);
      result.then(
        () => {
          setCompacting(false);
          setUsedBefore(before);
        },
        () => setCompacting(false)
      );
      return;
    }
    setUsedBefore(before);
  };

  const status = compacting
    ? labels.compacting
    : saved !== null
      ? fillTemplate(labels.compacted, { tokens: formatTokens(saved) })
      : level === 'normal'
        ? ''
        : fillTemplate(labels[level], { percent: formatPercent(ratio) });
  const hasSegments = !hasBreakdown && Boolean(segments && segments.length > 0);
  const segmentColor = (segment: ContextUsageSegment, index: number) =>
    segment.color ?? SEGMENT_COLORS[index % SEGMENT_COLORS.length];

  const sections =
    hasBreakdown && level === 'normal'
      ? breakdown!.map((group, index) => ({
          value: getUsageRatio(getGroupTokens(group), total) * 100,
          color: getGroupColor(group, index),
        }))
      : hasSegments && level === 'normal'
        ? segments!.map((segment, index) => ({
            value: getUsageRatio(segment.value, total) * 100,
            color: segmentColor(segment, index),
          }))
        : [{ value: ratio * 100, color: LEVEL_COLOR[level] }];

  return (
    <Box className={cx(classes.root, className)} style={style} data-level={level}>
      <Popover
        opened={isOpen}
        onDismiss={close}
        disabled={disabled}
        trapFocus={openedBy === 'click'}
        returnFocus
        position="top-end"
        offset={6}
        middlewares={{ shift: { padding: VIEWPORT_GUTTER } }}
        shadow="lg"
        classNames={{
          dropdown: cx(classes.dropdown, hasBreakdown && classes.dropdownBreakdown),
        }}
      >
        <Popover.Target>
          <UnstyledButton
            ref={trigger}
            className={classes.trigger}
            data-with-label={withLabel || undefined}
            data-disabled={disabled || undefined}
            disabled={disabled}
            aria-label={`${ariaLabel}: ${formatPercent(ratio)}`}
            aria-expanded={isOpen}
            data-mantine-stop-propagation={isOpen || undefined}
            onClick={toggle}
            onKeyDown={handleTriggerKeyDown}
            onPointerDown={() => {
              pressedByKey.current = false;
            }}
            onMouseEnter={hoverOpen}
            onMouseLeave={hoverClose.start}
          >
            <RingProgress
              size={size}
              thickness={Math.max(2, Math.round(size / 8))}
              sections={sections}
              rootColor="var(--ae-border)"
            />
            {withLabel && <span className={classes.label}>{formatPercent(ratio)}</span>}
          </UnstyledButton>
        </Popover.Target>
        <Popover.Dropdown
          data-level={level}
          onMouseEnter={hoverOpen}
          onMouseLeave={hoverClose.start}
        >
          {hasBreakdown ? (
            <ContextBreakdown
              variant="compact"
              groups={breakdown!}
              used={used}
              total={total}
              suggestions={suggestions}
              warnAt={warnAt}
              dangerAt={dangerAt}
              action={action}
              onRemoveItem={onRemoveItem}
              title={title}
              model={model}
              modelIcon={modelIcon}
              formatTokens={formatTokens}
              labels={labels.breakdown}
            />
          ) : (
            <>
              <div className={classes.total}>
                {fillTemplate(
                  labels.breakdown.summary ?? DEFAULT_CONTEXT_BREAKDOWN_LABELS.summary,
                  {
                    used: formatTokens(used),
                    total: formatTokens(total),
                    percent: formatPercent(ratio),
                  }
                )}
              </div>
              {hasSegments && (
                <div className={classes.rows}>
                  {segments!.map((segment, index) => (
                    <div key={`${segment.label}-${index}`} className={classes.row}>
                      <ColorSwatch
                        size={8}
                        withShadow={false}
                        color={getColorVar(segmentColor(segment, index))}
                        className={classes.swatch}
                      />
                      <span className={classes.segmentLabel} title={segment.label}>
                        {segment.label}
                      </span>
                      <span className={classes.numeric}>{formatTokens(segment.value)}</span>
                      <span className={classes.numeric}>
                        {formatPercent(getUsageRatio(segment.value, total))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {onCompact && level !== 'normal' && (
            <UnstyledButton
              className={classes.compact}
              aria-busy={compacting || undefined}
              data-busy={compacting || undefined}
              onClick={compact}
            >
              {compacting && <Spinner size={12} />}
              {labels.compact}
            </UnstyledButton>
          )}
        </Popover.Dropdown>
      </Popover>
      <VisuallyHiddenStatus>{status}</VisuallyHiddenStatus>
    </Box>
  );
});

ContextUsage.displayName = 'ContextUsage';
