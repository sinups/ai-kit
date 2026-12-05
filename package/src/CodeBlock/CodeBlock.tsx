import React, { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Box, Button, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { CopyStateIcon } from '../icons/CopyStateIcon';
import { cx } from '../utils/cx';
import { getTokenStyle, useHighlightedLines, type SyntaxHighlighter } from '../utils/highlighter';
import { countCodeLines, getCollapsedLineCount } from './code-lines';
import classes from './CodeBlock.module.css';

export interface CodeBlockLabels {
  /** Accessible label of the copy button, `Copy code` by default */
  copy: string;
  /** Label of the copy button and the announcement after a copy, `Copied` by default */
  copied: string;
  /** Announced when neither the clipboard nor the fallback could take the code */
  copyFailed: string;
  /** Text of the expand button, gets the number of hidden lines, `Show 12 more lines` by default */
  showMore: (hiddenLines: number) => string;
  /** Text of the expand button once open, `Show less` by default */
  showLess: string;
}

export interface CodeBlockProps {
  /** Source code */
  code: string;
  /** Language passed to the highlighter and shown in the header, `text` by default */
  language?: string;
  /** Header text shown instead of the language, for example a file name */
  title?: React.ReactNode;
  /** Syntax highlighter, the code stays plain when omitted or when it returns `null` */
  highlighter?: SyntaxHighlighter;
  /** Shows line numbers */
  withLineNumbers?: boolean;
  /** Number of the first line, `1` by default; a value that is not a finite number counts as `1` */
  startLineNumber?: number;
  /** Wraps long lines instead of scrolling horizontally, `false` by default */
  wrapLines?: boolean;
  /** Lines to mark, counted from `startLineNumber`, with a tint and an accent edge */
  highlightLines?: number[];
  /** After this height the code scrolls inside and becomes a focusable region, for example `320` or `"40vh"` */
  maxHeight?: number | string;
  /** Shows the copy button, `true` by default */
  withCopy?: boolean;
  /** Called with the code after it was copied */
  onCopy?: (code: string) => void;
  /** Called when neither the clipboard nor the fallback could take the code */
  onCopyError?: (error: unknown) => void;
  /** Collapses long code behind "Show N more lines" after this many lines (at least 1, rounded down; not a finite number turns it off), `false` by default */
  collapsedLines?: number | false;
  /** Controlled state of the lines hidden by `collapsedLines` */
  expanded?: boolean;
  /** Initial state of the lines hidden by `collapsedLines`, `false` by default */
  defaultExpanded?: boolean;
  /** Called when "Show N more lines" or "Show less" is pressed */
  onExpandedChange?: (expanded: boolean) => void;
  /** Code is still arriving: highlighting and collapsing wait until it is complete */
  streaming?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<CodeBlockLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export const DEFAULT_CODE_BLOCK_LABELS: CodeBlockLabels = {
  copy: 'Copy code',
  copied: 'Copied',
  copyFailed: 'Could not copy the code',
  showMore: (count) => (count === 1 ? 'Show 1 more line' : `Show ${count} more lines`),
  showLess: 'Show less',
};

function useScrollable(ref: React.RefObject<HTMLElement | null>, code: string, layout: string) {
  const [scrollable, setScrollable] = useState(false);
  const measure = useCallback(() => {
    const element = ref.current;
    if (element) {
      setScrollable(
        element.scrollHeight > element.clientHeight + 1 ||
          element.scrollWidth > element.clientWidth + 1
      );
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

  useEffect(measure, [measure, code, layout]);

  return scrollable;
}

const COPIED_TIMEOUT = 1400;

function copyWithSelection(text: string) {
  if (typeof document.execCommand !== 'function') {
    return false;
  }
  const previous = document.activeElement;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  Object.assign(area.style, { position: 'fixed', top: '0', left: '0', opacity: '0' });
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    if (previous instanceof HTMLElement) {
      previous.focus({ preventScroll: true });
    }
  }
}

async function writeToClipboard(text: string) {
  let failure: unknown = new Error('Clipboard is not available');
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      failure = error;
    }
  }
  if (!copyWithSelection(text)) {
    throw failure;
  }
}

type CopyState = 'idle' | 'copied' | 'failed';

function CopyControl({
  code,
  onCopy,
  onCopyError,
  labels,
}: {
  code: string;
  onCopy?: (code: string) => void;
  onCopyError?: (error: unknown) => void;
  labels: CodeBlockLabels;
}) {
  const [state, setState] = useState<CopyState>('idle');
  const copied = state === 'copied';
  const timerRef = useRef<number | undefined>(undefined);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const show = (next: CopyState) => {
    if (mountedRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setState('idle'), COPIED_TIMEOUT);
      setState(next);
    }
  };

  const copy = () => {
    writeToClipboard(code).then(
      () => {
        show('copied');
        onCopy?.(code);
      },
      (error: unknown) => {
        show('failed');
        onCopyError?.(error);
      }
    );
  };

  return (
    <>
      <UnstyledButton
        className={classes.copy}
        onClick={copy}
        aria-label={copied ? labels.copied : labels.copy}
        data-copied={copied || undefined}
      >
        <CopyStateIcon copied={copied} size={14} />
      </UnstyledButton>
      <VisuallyHidden role="status" aria-live="polite">
        {copied ? labels.copied : state === 'failed' ? labels.copyFailed : ''}
      </VisuallyHidden>
    </>
  );
}

export const CodeBlock = memo(function CodeBlockView({
  code,
  language,
  title,
  highlighter,
  withLineNumbers = false,
  startLineNumber: startLineProp = 1,
  wrapLines = false,
  highlightLines,
  maxHeight,
  withCopy = true,
  onCopy,
  onCopyError,
  collapsedLines = false,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  streaming = false,
  labels,
  className,
  style,
}: CodeBlockProps) {
  const text = { ...DEFAULT_CODE_BLOCK_LABELS, ...labels };
  const [expanded, setExpanded] = useUncontrolled({
    value: expandedProp,
    defaultValue: defaultExpanded,
    finalValue: false,
    onChange: onExpandedChange,
  });
  const [scrolled, setScrolled] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);
  const { lines: highlighted } = useHighlightedLines(
    code,
    language,
    streaming ? undefined : highlighter
  );
  const scrollable = useScrollable(
    preRef,
    code,
    `${expanded}|${wrapLines}|${maxHeight}|${highlighted !== null}`
  );

  const startLineNumber = Number.isFinite(startLineProp) ? Math.floor(startLineProp) : 1;
  const totalLines = countCodeLines(code);
  const collapseAfter =
    collapsedLines !== false && Number.isFinite(collapsedLines)
      ? Math.max(1, Math.floor(collapsedLines))
      : null;
  const visibleLimit =
    collapseAfter === null || streaming ? null : getCollapsedLineCount(totalLines, collapseAfter);
  const collapsed = visibleLimit !== null && !expanded;
  const marked = new Set(highlightLines ?? []);
  const blockLines = withLineNumbers || marked.size > 0;
  const needsLines = blockLines || collapsed || highlighted !== null;
  const caption = title ?? language ?? 'text';
  const captionId = useId();
  const bodyId = `${captionId}-body`;

  let body: React.ReactNode = code;
  if (needsLines) {
    const rawLines = code.replace(/\n$/, '').split('\n');
    const terminalNewline = !blockLines && !collapsed && code.endsWith('\n');
    const lineCount = collapsed ? visibleLimit : rawLines.length;
    const renderLine = (index: number) =>
      highlighted?.[index]
        ? highlighted[index].map((token, tokenIndex) => (
            <span key={tokenIndex} style={getTokenStyle(token)}>
              {token.content}
            </span>
          ))
        : rawLines[index];

    body = Array.from({ length: Math.min(lineCount, rawLines.length) }, (_, index) => {
      const number = startLineNumber + index;
      return blockLines ? (
        <span key={index} className={classes.line} data-marked={marked.has(number) || undefined}>
          {withLineNumbers && (
            <span className={classes.number} aria-hidden>
              {number}
            </span>
          )}
          <span className={classes.text}>{renderLine(index)}</span>
        </span>
      ) : (
        <React.Fragment key={index}>
          {index > 0 && '\n'}
          {renderLine(index)}
          {terminalNewline && index === rawLines.length - 1 && '\n'}
        </React.Fragment>
      );
    });
  }

  const gutter = `${String(startLineNumber + totalLines - 1).length}ch`;

  return (
    <Box component="figure" className={cx(classes.root, className)} style={style} data-code-block>
      <figcaption className={classes.header}>
        <span
          id={captionId}
          className={classes.label}
          title={typeof caption === 'string' ? caption : undefined}
        >
          {caption}
        </span>
        {withCopy && (
          <CopyControl code={code} onCopy={onCopy} onCopyError={onCopyError} labels={text} />
        )}
      </figcaption>
      <Box
        component="pre"
        id={bodyId}
        ref={preRef}
        dir="ltr"
        className={classes.body}
        data-wrap={wrapLines || undefined}
        data-numbered={withLineNumbers || undefined}
        data-lines={blockLines || undefined}
        data-scrolled={(withLineNumbers && scrolled) || undefined}
        onScroll={
          withLineNumbers && !wrapLines
            ? (event: React.UIEvent<HTMLPreElement>) =>
                setScrolled(event.currentTarget.scrollLeft > 0)
            : undefined
        }
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? 'region' : undefined}
        aria-label={scrollable && typeof caption === 'string' ? caption : undefined}
        aria-labelledby={scrollable && typeof caption !== 'string' ? captionId : undefined}
        style={
          {
            ...(withLineNumbers
              ? { '--ae-code-start': startLineNumber - 1, '--ae-code-gutter': gutter }
              : {}),
            ...(maxHeight !== undefined
              ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }
              : {}),
          } as React.CSSProperties
        }
      >
        <code className={language ? `lang-${language}` : undefined}>{body}</code>
      </Box>
      {visibleLimit !== null && (
        <Button
          variant="subtle"
          color="gray"
          size="compact-xs"
          fullWidth
          className={classes.toggle}
          aria-expanded={expanded}
          aria-controls={bodyId}
          leftSection={
            expanded ? (
              <IconChevronUp size={14} aria-hidden />
            ) : (
              <IconChevronDown size={14} aria-hidden />
            )
          }
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? text.showLess : text.showMore(totalLines - visibleLimit)}
        </Button>
      )}
    </Box>
  );
});

CodeBlock.displayName = 'CodeBlock';
