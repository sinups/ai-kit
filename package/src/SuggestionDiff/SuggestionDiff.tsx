import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Divider, Paper, Skeleton } from '@mantine/core';
import {
  useElementSize,
  useIsomorphicEffect,
  useMergedRef,
  useReducedMotion,
  useUncontrolled,
} from '@mantine/hooks';
import {
  IconArrowBackUp,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconSparkles,
  IconX,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { ShortcutHint } from '../primitives/ShortcutHint/ShortcutHint';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../utils/cx';
import {
  buildSuggestionSegments,
  DEFAULT_SUGGESTION_DIFF_LABELS,
  describeSuggestion,
  getPendingIds,
  getSuggestions,
  isSuggestion,
  placeOnLines,
  resolveSuggestionText,
  splitEdges,
  stepPending,
  type SuggestionDecision,
  type SuggestionDecisions,
  type SuggestionDiffLabels,
  type SuggestionSegment,
  type TextSuggestion,
} from './suggestion-diff';
import classes from './SuggestionDiff.module.css';

export interface SuggestionDiffProps {
  /** The text as it is now; diffed word by word against `suggested` */
  original?: string;
  /** The text the AI suggests; edits separated only by spaces become one suggestion */
  suggested?: string;
  /** Pre-computed text and suggestions in reading order, instead of `original` and `suggested` */
  segments?: SuggestionSegment[];
  /** What the AI was asked to do, shown after the title: `Make it shorter` */
  instruction?: React.ReactNode;
  /** Decisions by suggestion id when controlled; pair it with `onDecisionsChange` */
  decisions?: SuggestionDecisions;
  /** Decisions by suggestion id when uncontrolled, none by default */
  defaultDecisions?: SuggestionDecisions;
  /** Called with every new set of decisions: one decision, Accept all, Reject all or Undo */
  onDecisionsChange?: (decisions: SuggestionDecisions) => void;
  /** Called when one suggestion is accepted, with its position in reading order from 0 */
  onAccept?: (suggestion: TextSuggestion, index: number) => void;
  /** Called when one suggestion is rejected, with its position in reading order from 0 */
  onReject?: (suggestion: TextSuggestion, index: number) => void;
  /** Called by Accept all with the ids it accepted */
  onAcceptAll?: (ids: string[]) => void;
  /** Called by Reject all with the ids it rejected */
  onRejectAll?: (ids: string[]) => void;
  /** Called after Undo took back the last decision or batch */
  onUndo?: () => void;
  /** Called after every decision and Undo with the text so far; pending suggestions keep the original words */
  onChange?: (text: string) => void;
  /** Called when the last pending suggestion is decided, with the final text */
  onResolve?: (text: string) => void;
  /** Shows Undo once every suggestion is decided, `true` by default */
  withUndo?: boolean;
  /** Shows placeholders while the suggestion is generated */
  loading?: boolean;
  /** Message shown instead of the text when the suggestion could not be made */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Shows the suggestions without letting anyone decide them */
  disabled?: boolean;
  /** Draws the card surface, `true` by default; turn it off inside a host card */
  withCard?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<SuggestionDiffLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type PopoverPlace = { left: number; top: number; below: boolean; height?: number };

const POPOVER_GAP = 6;
const POPOVER_EDGE = 4;
const ACCEPT_KEYS = new Set(['y', 'Y', 'Enter']);
const REJECT_KEYS = new Set(['n', 'N', 'Backspace', 'Delete']);
const STEP_KEYS = new Map<string, 1 | -1>([
  ['ArrowRight', 1],
  ['ArrowLeft', -1],
]);

/** AI suggestions to a piece of prose shown inline: struck and added words accepted or rejected one by one, with keys, a popover and Undo */
export function SuggestionDiff({
  original,
  suggested,
  segments: segmentsProp,
  instruction,
  decisions,
  defaultDecisions,
  onDecisionsChange,
  onAccept,
  onReject,
  onAcceptAll,
  onRejectAll,
  onUndo,
  onChange,
  onResolve,
  withUndo = true,
  loading = false,
  error,
  onRetry,
  disabled = false,
  withCard = true,
  labels: labelsProp,
  className,
  style,
}: SuggestionDiffProps) {
  const labels = { ...DEFAULT_SUGGESTION_DIFF_LABELS, ...labelsProp };
  const titleId = `${useId()}-title`;
  const reduceMotion = useReducedMotion();

  const segments = useMemo(
    () => segmentsProp ?? buildSuggestionSegments(original ?? '', suggested ?? ''),
    [segmentsProp, original, suggested]
  );
  const suggestions = useMemo(
    () => getSuggestions(segments).filter((item) => item.remove || item.insert),
    [segments]
  );

  const [current, setDecisions] = useUncontrolled<SuggestionDecisions>({
    value: decisions,
    defaultValue: defaultDecisions,
    finalValue: {},
    onChange: onDecisionsChange,
  });
  const [history, setHistory] = useState<SuggestionDecisions[]>([]);
  const committedRef = useRef<SuggestionDecisions | undefined>(decisions);
  const [announcement, setAnnouncement] = useState('');
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [navId, setNavId] = useState<string | null>(null);
  const [place, setPlace] = useState<PopoverPlace | null>(null);
  const [follow, setFollow] = useState(false);

  const changeRefs = useRef(new Map<string, HTMLElement>());
  const popoverRef = useRef<HTMLDivElement>(null);
  const placeRef = useRef<PopoverPlace | null>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLSpanElement>(null);
  const focusAfter = useRef<string | null>(null);
  const { ref: sizeRef, width: bodyWidth } = useElementSize<HTMLDivElement>();
  const bodyRef = useRef<HTMLDivElement>(null);
  const mergedBodyRef = useMergedRef(sizeRef, bodyRef);

  const total = suggestions.length;
  const pendingIds = getPendingIds(suggestions, current);
  const pendingCount = pendingIds.length;
  const ready = !loading && !error;
  const interactive = ready && !disabled;
  const resolved = total > 0 && pendingCount === 0;
  const isPending = (id: string | null): id is string => !!id && pendingIds.includes(id);
  const activeId = interactive ? ([hoverId, focusId, navId].find(isPending) ?? null) : null;

  useIsomorphicEffect(() => {
    const body = bodyRef.current;
    const popover = popoverRef.current;
    const target = activeId ? changeRefs.current.get(activeId) : undefined;
    if (!body || !popover || !target) {
      placeRef.current = null;
      setPlace(null);
      setFollow(false);
      return;
    }
    const lines = target.getClientRects();
    const first = lines[0] ?? target.getBoundingClientRect();
    const last = lines[lines.length - 1] ?? first;
    const box = body.getBoundingClientRect();
    const width = popover.offsetWidth;
    const height = popover.offsetHeight;
    const centre = first.left - box.left + first.width / 2;
    const left = Math.min(
      Math.max(centre - width / 2, POPOVER_EDGE),
      Math.max(POPOVER_EDGE, box.width - width - POPOVER_EDGE)
    );
    const header = labelRef.current;
    const ceiling = header ? header.offsetTop + header.offsetHeight : 0;
    const paragraph = target.parentElement;
    const lineHeight = paragraph ? parseFloat(getComputedStyle(paragraph).lineHeight) : NaN;
    let next: PopoverPlace;
    if (paragraph && lineHeight > 0) {
      next = {
        left,
        ...placeOnLines({
          origin: paragraph.getBoundingClientRect().top - box.top,
          lineHeight,
          firstMiddle: first.top + first.height / 2 - box.top,
          lastMiddle: last.top + last.height / 2 - box.top,
          height,
          ceiling,
        }),
      };
    } else {
      const above = first.top - box.top - height - POPOVER_GAP;
      const below = above < ceiling;
      const top = below ? last.bottom - box.top + POPOVER_GAP : above;
      next = { left, top, below };
    }
    setFollow(placeRef.current !== null && !reduceMotion);
    placeRef.current = next;
    setPlace(placeRef.current);
  }, [activeId, current, bodyWidth, reduceMotion]);

  const suggestionsKey = suggestions
    .map((item) => `${item.id}\u0000${item.remove ?? ''}\u0000${item.insert ?? ''}`)
    .join('\u0001');

  useEffect(() => {
    setHistory([]);
  }, [suggestionsKey]);

  useEffect(() => {
    if (decisions !== undefined && decisions !== committedRef.current) {
      setHistory([]);
    }
    committedRef.current = decisions;
  }, [decisions]);

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) {
      return;
    }
    focusAfter.current = null;
    if (target === 'end') {
      (undoRef.current ?? doneRef.current)?.focus();
    } else {
      changeRefs.current.get(target)?.focus();
    }
  }, [current]);

  const textOf = (next: SuggestionDecisions) => resolveSuggestionText(segments, next);

  const commit = (next: SuggestionDecisions) => {
    setHistory((stack) => [...stack, current]);
    committedRef.current = next;
    setDecisions(next);
    const text = textOf(next);
    onChange?.(text);
    if (getPendingIds(suggestions, next).length === 0) {
      focusAfter.current = 'end';
      onResolve?.(text);
    }
  };

  const decide = (id: string, decision: SuggestionDecision) => {
    if (!interactive || !isPending(id)) {
      return;
    }
    const index = suggestions.findIndex((item) => item.id === id);
    const suggestion = suggestions[index];
    const next = { ...current, [id]: decision };
    const focused = changeRefs.current.get(id) === document.activeElement;
    const nextId = stepPending(suggestions, next, id, 1);
    if (focused && nextId) {
      focusAfter.current = nextId;
    }
    setHoverId(null);
    setNavId(focused ? null : nextId);
    commit(next);
    const change = describeSuggestion(suggestion, labels);
    const left = getPendingIds(suggestions, next).length;
    setAnnouncement(
      `${decision === 'accepted' ? labels.accepted(change) : labels.rejected(change)}. ${labels.left(left)}`
    );
    if (decision === 'accepted') {
      onAccept?.(suggestion, index);
    } else {
      onReject?.(suggestion, index);
    }
  };

  const decideAll = (decision: SuggestionDecision) => {
    if (!interactive || pendingCount === 0) {
      return;
    }
    const ids = pendingIds;
    const next = { ...current };
    for (const id of ids) {
      next[id] = decision;
    }
    setHoverId(null);
    setNavId(null);
    commit(next);
    setAnnouncement(
      decision === 'accepted' ? labels.acceptedAll(ids.length) : labels.rejectedAll(ids.length)
    );
    if (decision === 'accepted') {
      onAcceptAll?.(ids);
    } else {
      onRejectAll?.(ids);
    }
  };

  const undo = () => {
    if (!interactive || history.length === 0) {
      return;
    }
    const previous = history[history.length - 1];
    setHistory((stack) => stack.slice(0, -1));
    const restored = suggestions.find((item) => current[item.id] && !previous[item.id]);
    focusAfter.current = restored?.id ?? null;
    committedRef.current = previous;
    setDecisions(previous);
    onChange?.(textOf(previous));
    onUndo?.();
    setAnnouncement(
      `${labels.undone}. ${labels.left(getPendingIds(suggestions, previous).length)}`
    );
  };

  const step = (direction: 1 | -1, fromId: string | null = activeId) => {
    const nextId = stepPending(suggestions, current, fromId, direction);
    if (!nextId) {
      return;
    }
    const target = changeRefs.current.get(nextId);
    const focusedChange = [...changeRefs.current.values()].includes(
      document.activeElement as HTMLElement
    );
    setHoverId(null);
    if (focusedChange) {
      target?.focus();
    } else {
      setNavId(nextId);
    }
    target?.scrollIntoView?.({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const onChangeKeyDown = (id: string) => (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    const direction = STEP_KEYS.get(event.key);
    if (ACCEPT_KEYS.has(event.key)) {
      event.preventDefault();
      decide(id, 'accepted');
    } else if (REJECT_KEYS.has(event.key)) {
      event.preventDefault();
      decide(id, 'rejected');
    } else if (direction) {
      event.preventDefault();
      step(direction, id);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setHoverId(null);
      setFocusId(null);
      setNavId(null);
    } else if (event.key === ' ') {
      event.preventDefault();
      setFocusId(id);
    }
  };

  const renderSide = (
    side: 'remove' | 'insert',
    text: string,
    hidden: boolean,
    afterRemove: boolean
  ) => {
    const [lead, core, trail] = splitEdges(text);
    const Mark = side === 'remove' ? 'del' : 'ins';
    return (
      <span className={classes.side} data-side={side} aria-hidden={hidden || undefined}>
        {lead}
        {core && (
          <Mark
            className={side === 'remove' ? classes.removed : classes.added}
            data-after-remove={afterRemove || undefined}
          >
            {core}
          </Mark>
        )}
        {trail}
      </span>
    );
  };

  const renderSuggestion = (suggestion: TextSuggestion) => {
    const index = suggestions.indexOf(suggestion);
    if (index === -1) {
      return null;
    }
    const decision = current[suggestion.id];
    const pending = !decision;
    const actionable = pending && interactive;
    const name = actionable
      ? `${labels.position(index + 1, total)}: ${describeSuggestion(suggestion, labels)}. ${labels.keyHint}`
      : undefined;
    return (
      <span
        key={suggestion.id}
        ref={(node) => {
          if (node) {
            changeRefs.current.set(suggestion.id, node);
          } else {
            changeRefs.current.delete(suggestion.id);
          }
        }}
        className={classes.change}
        data-state={decision ?? 'pending'}
        data-active={activeId === suggestion.id || undefined}
        data-suggestion-id={suggestion.id}
        role={actionable ? 'button' : undefined}
        tabIndex={actionable ? 0 : undefined}
        aria-label={name}
        aria-keyshortcuts={actionable ? 'Y N Enter Backspace ArrowLeft ArrowRight' : undefined}
        onFocus={actionable ? () => setFocusId(suggestion.id) : undefined}
        onBlur={
          actionable ? () => setFocusId((id) => (id === suggestion.id ? null : id)) : undefined
        }
        onPointerEnter={
          actionable
            ? (event) => {
                if (event.pointerType === 'mouse') {
                  setHoverId(suggestion.id);
                }
              }
            : undefined
        }
        onKeyDown={actionable ? onChangeKeyDown(suggestion.id) : undefined}
      >
        {suggestion.remove &&
          renderSide('remove', suggestion.remove, decision === 'accepted', false)}
        {suggestion.insert &&
          renderSide('insert', suggestion.insert, decision !== 'accepted', !!suggestion.remove)}
      </span>
    );
  };

  const renderText = () => {
    if (loading) {
      return (
        <div className={classes.placeholder} aria-hidden>
          <Skeleton className={classes.skeletonLine} />
          <Skeleton className={classes.skeletonLine} />
          <Skeleton className={classes.skeletonLine} data-short />
        </div>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    return (
      <p className={classes.text}>
        {segments.map((segment, index) =>
          isSuggestion(segment) ? (
            renderSuggestion(segment)
          ) : (
            <React.Fragment key={`text-${index}`}>{segment}</React.Fragment>
          )
        )}
      </p>
    );
  };

  const keepFocus = (event: React.MouseEvent) => event.preventDefault();

  const renderPopover = () => (
    <Box
      ref={popoverRef}
      role="group"
      aria-label={labels.review}
      className={classes.popover}
      data-open={(!!activeId && !!place) || undefined}
      data-below={place?.below || undefined}
      data-follow={follow || undefined}
      inert={!activeId || undefined}
      style={
        place ? { translate: `${place.left}px ${place.top}px`, minHeight: place.height } : undefined
      }
    >
      <Button
        size="sm"
        tabIndex={-1}
        className={classes.popButton}
        classNames={{ section: classes.popSection }}
        aria-label={labels.acceptSuggestion}
        aria-keyshortcuts="Y"
        leftSection={<IconCheck className={classes.popIcon} aria-hidden />}
        rightSection={<ShortcutHint keys="y" aria-hidden />}
        onMouseDown={keepFocus}
        onClick={() => activeId && decide(activeId, 'accepted')}
      >
        {labels.accept}
      </Button>
      <Button
        size="sm"
        variant="default"
        tabIndex={-1}
        className={classes.popButton}
        classNames={{ section: classes.popSection }}
        aria-label={labels.rejectSuggestion}
        aria-keyshortcuts="N"
        leftSection={<IconX className={classes.popIcon} aria-hidden />}
        rightSection={<ShortcutHint keys="n" aria-hidden />}
        onMouseDown={keepFocus}
        onClick={() => activeId && decide(activeId, 'rejected')}
      >
        {labels.reject}
      </Button>
    </Box>
  );

  const renderFooter = () => {
    if (error) {
      return null;
    }
    if (loading) {
      return (
        <>
          <Divider />
          <div className={classes.footer} aria-hidden>
            <Skeleton className={classes.skeletonCount} />
          </div>
        </>
      );
    }
    return (
      <>
        <Divider />
        <div className={classes.footer}>
          <div
            className={classes.layer}
            data-shown={!resolved || undefined}
            inert={resolved || undefined}
          >
            {total === 0 ? (
              <span className={classes.count}>{labels.noSuggestions}</span>
            ) : (
              <>
                <span className={classes.count}>
                  <Badge size="xs" className={classes.countBadge}>
                    {pendingCount}
                  </Badge>
                  <span className={classes.countWord}>{labels.suggestions(pendingCount)}</span>
                </span>
                <div className={classes.actions}>
                  <div className={classes.nav}>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      aria-label={labels.previous}
                      disabled={!interactive}
                      onClick={() => step(-1)}
                    >
                      <IconChevronLeft className={classes.navIcon} aria-hidden />
                    </ActionIcon>
                    <ActionIcon
                      variant="subtle"
                      color="gray"
                      size="sm"
                      aria-label={labels.next}
                      disabled={!interactive}
                      onClick={() => step(1)}
                    >
                      <IconChevronRight className={classes.navIcon} aria-hidden />
                    </ActionIcon>
                  </div>
                  <Button
                    variant="default"
                    size="sm"
                    disabled={!interactive}
                    onClick={() => decideAll('rejected')}
                  >
                    {labels.rejectAll}
                  </Button>
                  <Button size="sm" disabled={!interactive} onClick={() => decideAll('accepted')}>
                    {labels.acceptAll}
                  </Button>
                </div>
              </>
            )}
          </div>
          {total > 0 && (
            <div
              className={classes.layer}
              data-shown={resolved || undefined}
              inert={!resolved || undefined}
            >
              <span ref={doneRef} className={classes.done} tabIndex={-1}>
                <IconCheck className={classes.ok} aria-hidden />
                {labels.reviewed}
              </span>
              {withUndo && history.length > 0 && (
                <Button
                  ref={undoRef}
                  variant="default"
                  size="sm"
                  disabled={disabled}
                  leftSection={<IconArrowBackUp className={classes.undoIcon} aria-hidden />}
                  onClick={undo}
                >
                  {labels.undo}
                </Button>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  const content = (
    <>
      <div
        ref={mergedBodyRef}
        className={classes.body}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') {
            setHoverId(null);
          }
        }}
      >
        <div ref={labelRef} className={classes.label}>
          <IconSparkles className={classes.sparkle} aria-hidden />
          <span
            id={titleId}
            className={classes.labelText}
            title={typeof instruction === 'string' ? `${labels.title} · ${instruction}` : undefined}
          >
            {labels.title}
            {instruction !== undefined && instruction !== null && instruction !== '' && (
              <>
                <span aria-hidden>{' · '}</span>
                {instruction}
              </>
            )}
          </span>
        </div>
        {renderText()}
        {interactive && total > 0 && renderPopover()}
      </div>
      {renderFooter()}
      <VisuallyHiddenStatus>{loading ? labels.loading : announcement}</VisuallyHiddenStatus>
    </>
  );

  const rootProps = {
    className: cx(classes.root, className),
    style,
    'aria-labelledby': titleId,
    'aria-busy': loading || undefined,
    'data-resolved': resolved || undefined,
    'data-loading': loading || undefined,
    'data-disabled': disabled || undefined,
  };

  if (withCard) {
    return (
      <Paper component="section" variant="card" data-with-card {...rootProps}>
        {content}
      </Paper>
    );
  }

  return <section {...rootProps}>{content}</section>;
}

SuggestionDiff.displayName = 'SuggestionDiff';
