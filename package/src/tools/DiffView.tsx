import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VisuallyHidden } from '@mantine/core';
import type { DiffLine } from '../types/timeline';
import { useChatLabels } from '../labels/chat-labels';
import { cx } from '../utils/cx';
import { overlaySegments } from '../utils/highlight-overlay';
import { getTokenStyle, useHighlightedLines, type SyntaxHighlighter } from '../utils/highlighter';
import { diffLines } from '../utils/line-diff';
import classes from './DiffView.module.css';

export interface DiffViewLabels {
  /** Hidden prefix read out before an added line, `Added` by default */
  added: string;
  /** Hidden prefix read out before a removed line, `Removed` by default */
  removed: string;
  /** Accessible name of the diff when it scrolls sideways, `Changes` by default */
  changes: string;
  /** Text shown when both texts are empty and read out when they are equal, `No changes` by default */
  noChanges: string;
}

export const DEFAULT_DIFF_VIEW_LABELS: DiffViewLabels = {
  added: 'Added',
  removed: 'Removed',
  changes: 'Changes',
  noChanges: 'No changes',
};

export interface DiffViewProps {
  /** Content before the change */
  oldText: string;
  /** Content after the change */
  newText: string;
  /** Highlights the changed words inside replaced lines, `false` by default */
  wordHighlight?: boolean;
  /** Wraps long lines instead of scrolling horizontally, `false` by default */
  wrapLines?: boolean;
  /** Number of the first line of both texts, for a hunk cut from a longer file, `1` by default */
  startLine?: number;
  /** Colors the code with this highlighter, plain text when omitted */
  highlighter?: SyntaxHighlighter;
  /** Language passed to `highlighter`, for example `ts` */
  language?: string;
  /** Overrides of the default English labels */
  labels?: Partial<DiffViewLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Segment = { text: string; changed: boolean };

type Row = {
  type: DiffLine['type'];
  number: number;
  segments: Segment[];
};

function commonPrefix(a: string, b: string) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) {
    i++;
  }
  return i;
}

function commonSuffix(a: string, b: string, limit: number) {
  let i = 0;
  while (
    i < a.length - limit &&
    i < b.length - limit &&
    a[a.length - 1 - i] === b[b.length - 1 - i]
  ) {
    i++;
  }
  return i;
}

const BOUNDARY = /[\s()[\]{}<>,;:.'"`=+\-*/|&!?]/;

function snapPrefix(text: string, prefix: number) {
  let i = prefix;
  while (i > 0 && !BOUNDARY.test(text[i - 1])) {
    i--;
  }
  return i;
}

function snapSuffix(text: string, suffix: number) {
  let i = suffix;
  while (i > 0 && !BOUNDARY.test(text[text.length - i])) {
    i--;
  }
  return i;
}

function splitChanged(text: string, prefix: number, suffix: number): Segment[] {
  const segments: Segment[] = [];
  if (prefix > 0) {
    segments.push({ text: text.slice(0, prefix), changed: false });
  }
  const middle = text.slice(prefix, text.length - suffix);
  if (middle) {
    segments.push({ text: middle, changed: true });
  }
  if (suffix > 0) {
    segments.push({ text: text.slice(text.length - suffix), changed: false });
  }
  return segments;
}

function stripTrailingNewline(text: string) {
  return text.endsWith('\n') ? text.slice(0, -1) : text;
}

function plain(text: string): Segment[] {
  return [{ text, changed: false }];
}

function similarity(a: string, b: string) {
  const longest = Math.max(a.length, b.length);
  if (longest === 0) {
    return 1;
  }
  const prefix = commonPrefix(a, b);
  return (prefix + commonSuffix(a, b, prefix)) / longest;
}

const MIN_PAIR_SIMILARITY = 0.4;
const MAX_PAIR_CELLS = 40_000;

function pairLines(removed: DiffLine[], added: DiffLine[]): Map<number, number> {
  const pairs = new Map<number, number>();
  const count = Math.min(removed.length, added.length);
  if (removed.length === added.length || removed.length * added.length > MAX_PAIR_CELLS) {
    for (let index = 0; index < count; index++) {
      pairs.set(index, index);
    }
    return pairs;
  }
  const rows = removed.length + 1;
  const cols = added.length + 1;
  const score = new Float64Array(rows * cols);
  for (let r = 1; r < rows; r++) {
    for (let a = 1; a < cols; a++) {
      const value = similarity(removed[r - 1].content, added[a - 1].content);
      const diagonal =
        value > MIN_PAIR_SIMILARITY
          ? score[(r - 1) * cols + a - 1] + value - MIN_PAIR_SIMILARITY
          : -Infinity;
      score[r * cols + a] = Math.max(score[(r - 1) * cols + a], score[r * cols + a - 1], diagonal);
    }
  }
  let r = rows - 1;
  let a = cols - 1;
  while (r > 0 && a > 0) {
    const here = score[r * cols + a];
    if (here === score[(r - 1) * cols + a]) {
      r--;
    } else if (here === score[r * cols + a - 1]) {
      a--;
    } else {
      pairs.set(r - 1, a - 1);
      r--;
      a--;
    }
  }
  return pairs;
}

function markChanged(text: string, other: string): Segment[] {
  const rawPrefix = commonPrefix(text, other);
  const rawSuffix = commonSuffix(text, other, rawPrefix);
  const prefix = snapPrefix(text, rawPrefix);
  const suffix = snapSuffix(text, rawSuffix);
  if (prefix + suffix > 0 && prefix + suffix < text.length) {
    return splitChanged(text, prefix, suffix);
  }
  return plain(text);
}

/** Builds rows with line numbers and inline highlight for replaced fragments */
function buildRows(lines: DiffLine[], wordHighlight: boolean): Row[] {
  const rows: Row[] = [];
  let oldNo = 1;
  let newNo = 1;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.type === 'context') {
      rows.push({ type: 'context', number: newNo, segments: plain(line.content) });
      oldNo++;
      newNo++;
      i++;
      continue;
    }

    let removeEnd = i;
    while (removeEnd < lines.length && lines[removeEnd].type === 'remove') {
      removeEnd++;
    }
    let addEnd = removeEnd;
    while (addEnd < lines.length && lines[addEnd].type === 'add') {
      addEnd++;
    }

    const removed = lines.slice(i, removeEnd);
    const added = lines.slice(removeEnd, addEnd);
    const pairs = wordHighlight ? pairLines(removed, added) : new Map<number, number>();
    const pairedWith = new Map([...pairs].map(([from, to]) => [to, from]));

    removed.forEach((removedLine, index) => {
      const partner = pairs.get(index);
      const segments =
        partner === undefined
          ? plain(removedLine.content)
          : markChanged(removedLine.content, added[partner].content);
      rows.push({ type: 'remove', number: oldNo++, segments });
    });

    added.forEach((addedLine, index) => {
      const partner = pairedWith.get(index);
      const segments =
        partner === undefined
          ? plain(addedLine.content)
          : markChanged(addedLine.content, removed[partner].content);
      rows.push({ type: 'add', number: newNo++, segments });
    });

    i = addEnd;
  }

  return rows;
}

function useHorizontalScroll(ref: React.RefObject<HTMLDivElement | null>) {
  const [scrollable, setScrollable] = useState(false);
  const measure = useCallback(() => {
    const element = ref.current;
    if (element) {
      setScrollable(element.scrollWidth > element.clientWidth + 1);
      element.style.setProperty('--ae-diff-scroll-left', `${Math.max(0, element.scrollLeft)}px`);
    }
  }, [ref]);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) {
      observer.observe(element.firstElementChild);
    }
    return () => observer.disconnect();
  }, [ref, measure]);

  useEffect(measure);

  return { scrollable, onScroll: measure };
}

/** Unified line diff with line numbers, gutter markers and inline change highlight, replaces `@pierre/diffs` */
export function DiffView({
  oldText,
  newText,
  wordHighlight = false,
  wrapLines = false,
  startLine = 1,
  highlighter,
  language,
  labels: labelsProp,
  className,
  style,
}: DiffViewProps) {
  const labels = { ...DEFAULT_DIFF_VIEW_LABELS, ...useChatLabels('diffView'), ...labelsProp };
  const oldCode = stripTrailingNewline(oldText);
  const newCode = stripTrailingNewline(newText);
  const rows = useMemo(
    () => buildRows(diffLines(oldCode, newCode), wordHighlight),
    [oldCode, newCode, wordHighlight]
  );
  const { lines: oldLines } = useHighlightedLines(oldCode, language, highlighter);
  const { lines: newLines } = useHighlightedLines(newCode, language, highlighter);
  const lineOffset = Number.isFinite(startLine) ? Math.trunc(startLine) - 1 : 0;
  const digits = String(
    rows.reduce((max, row) => (row.number > max ? row.number : max), 1) + lineOffset
  ).length;
  const rootRef = useRef<HTMLDivElement>(null);
  const { scrollable, onScroll } = useHorizontalScroll(rootRef);
  const isEmpty = rows.length === 0;
  const isUnchanged = !isEmpty && rows.every((row) => row.type === 'context');

  return (
    <div
      ref={rootRef}
      className={cx(classes.root, className)}
      data-wrap={wrapLines || undefined}
      role={scrollable ? 'group' : undefined}
      tabIndex={scrollable ? 0 : undefined}
      aria-label={scrollable ? labels.changes : undefined}
      onScroll={onScroll}
      style={{ '--ae-diff-digits': digits, ...style } as React.CSSProperties}
    >
      <div className={classes.body}>
        {isEmpty && <div className={classes.empty}>{labels.noChanges}</div>}
        {isUnchanged && <VisuallyHidden>{labels.noChanges}</VisuallyHidden>}
        {rows.map((row, index) => (
          <div key={index} className={classes.line} data-type={row.type}>
            <span className={classes.number}>{row.number + lineOffset}</span>
            <span className={classes.content}>
              {row.type !== 'context' && (
                <span className={classes.announce}>
                  {`${row.type === 'add' ? labels.added : labels.removed}: `}
                </span>
              )}
              {(row.type === 'remove' ? oldLines : newLines)
                ? overlaySegments(
                    (row.type === 'remove' ? oldLines : newLines)?.[row.number - 1],
                    row.segments.map((segment) => ({ text: segment.text, mark: segment.changed }))
                  ).map((piece, pieceIndex) =>
                    piece.mark ? (
                      <mark
                        key={pieceIndex}
                        className={classes.highlight}
                        style={piece.token ? getTokenStyle(piece.token) : undefined}
                      >
                        {piece.text}
                      </mark>
                    ) : (
                      <span
                        key={pieceIndex}
                        style={piece.token ? getTokenStyle(piece.token) : undefined}
                      >
                        {piece.text}
                      </span>
                    )
                  )
                : row.segments.map((segment, segmentIndex) =>
                    segment.changed ? (
                      <mark key={segmentIndex} className={classes.highlight}>
                        {segment.text}
                      </mark>
                    ) : (
                      <React.Fragment key={segmentIndex}>{segment.text}</React.Fragment>
                    )
                  )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
