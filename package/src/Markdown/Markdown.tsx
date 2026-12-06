import React, {
  createContext,
  memo,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { compiler, MarkdownToJSX, RuleType } from 'markdown-to-jsx';
import { Box, Table as MantineTable, Stack } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { cx } from '../utils/cx';
import type { SyntaxHighlighter } from '../utils/highlighter';
import { useStreamedText } from '../hooks/use-streamed-text';
import { isSafeLinkUrl, readUrlScheme } from '../utils/safe-url';
import {
  closeUnfinishedMarkdown,
  createMarkdownStreamReader,
  cutTailToLastLine,
  cutTailToLastWord,
  hasOpenFence,
  type MarkdownStreamReader,
} from './markdown-stream';
import { splitByFadeMarks, trackFadeMarks, type FadeMark, type FadeSegment } from './markdown-fade';
import { shouldStackTable } from './table-layout';
import { MarkdownLinksProvider, useMarkdownLinks, type MarkdownLinks } from './markdown-links';
import classes from './Markdown.module.css';

function fixNumberedListBreaks(text: string): string {
  return text.replace(/^(\d+)\.\s*\n+\s*\n*/gm, '$1. ');
}

const GFM_ALERT_RE = /^(\s*>\s*)\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/gim;

/**
 * Rewrites GitHub alert markers (`> [!TIP]`) into a bold title line.
 * markdown-to-jsx throws on multi-line alert blockquotes when raw HTML parsing is disabled.
 */
function normalizeGfmAlerts(content: string): string {
  return content.replace(
    GFM_ALERT_RE,
    (_match, prefix: string, kind: string) =>
      `${prefix}**${kind.charAt(0)}${kind.slice(1).toLowerCase()}**`
  );
}

function normalizeCodeFenceLanguages(text: string): string {
  return text.replace(/^( {0,3})(`{3,}|~{3,})([^\n`]*)$/gm, (_match, indent, fence, langRaw) => {
    const lang = String(langRaw || '')
      .trim()
      .toLowerCase()
      .split(/\s+/)[0];
    if (!lang) {
      return `${indent}${fence}`;
    }
    return /^[a-z0-9][a-z0-9_+#.-]{0,31}$/.test(lang)
      ? `${indent}${fence}${lang}`
      : `${indent}${fence}text`;
  });
}

/** How the growing tail of a streamed answer is revealed */
export type MarkdownTailGranularity = 'char' | 'word' | 'line';

export type MarkdownLabels = {
  /** Name of a table that scrolls sideways, read when it takes focus */
  table: string;
};

export const DEFAULT_MARKDOWN_LABELS: MarkdownLabels = { table: 'Table' };

const MarkdownLabelsContext = createContext<MarkdownLabels>(DEFAULT_MARKDOWN_LABELS);

export type MarkdownProps = {
  /** Markdown source */
  content: string;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
  /** `'high'` gives paragraphs, lists and table cells the full text color instead of the softened one, `'normal'` by default */
  textContrast?: 'normal' | 'high';
  /** Controls rendered in code blocks, `{ code: true }` by default */
  controls?: { code?: boolean };
  /** Wraps long lines in fenced code blocks instead of scrolling them horizontally, `false` by default */
  wrapLines?: boolean;
  /** Syntax highlighter for fenced code blocks */
  highlighter?: SyntaxHighlighter;
  /** Content is still arriving: finished blocks are parsed once and only the growing tail is re-parsed */
  streaming?: boolean;
  /**
   * Commits arriving text at most once per animation frame while streaming, `false` by default.
   * A stream that ends, a hidden tab and `prefers-reduced-motion` commit right away.
   */
  frameBatched?: boolean;
  /** Reveals the growing tail by character (`'char'`, the default), by finished word (`'word'`) or by finished line (`'line'`) */
  tailGranularity?: MarkdownTailGranularity;
  /** Shows tables with too many columns for the available width as one card per row, `false` by default */
  responsiveTables?: boolean;
  /** Shows a caret after the growing text while `streaming`, `false` by default */
  streamingCaret?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<MarkdownLabels>;
} & MarkdownLinks;

function Anchor({
  href,
  children,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  children?: React.ReactNode;
}) {
  const { onLinkClick, linkSchemes = [] } = useMarkdownLinks();
  if (!href || !isSafeLinkUrl(href)) {
    return <span>{children}</span>;
  }
  const scheme = readUrlScheme(href);
  const isExternal = scheme === 'http' || scheme === 'https' || scheme === 'mailto';
  const isHostScheme =
    scheme !== null && linkSchemes.some((own) => own.trim().toLowerCase() === scheme);
  return (
    <a
      {...props}
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={classes.link}
      onClick={
        onLinkClick || isHostScheme
          ? (event) => {
              if (isHostScheme) {
                event.preventDefault();
              }
              onLinkClick?.(href, event);
            }
          : undefined
      }
    >
      {children}
    </a>
  );
}

function Table({ children, className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  const labels = useContext(MarkdownLabelsContext);
  const ref = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return undefined;
    }
    const measure = () => setScrollable(node.scrollWidth > node.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) {
      observer.observe(node.firstElementChild);
    }
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={classes.tableWrapper}
      tabIndex={scrollable ? 0 : undefined}
      role={scrollable ? 'region' : undefined}
      aria-label={scrollable ? labels.table : undefined}
    >
      <table {...props} className={cx(classes.table, className)}>
        {children}
      </table>
    </div>
  );
}

function ResponsiveTable({
  header,
  rows,
  children,
}: {
  header: React.ReactNode[];
  rows: React.ReactNode[][];
  children: React.ReactNode;
}) {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const stacked = shouldStackTable(header.length, width);
  return (
    <div
      ref={ref}
      className={classes.tableContainer}
      data-measuring={width === 0 || undefined}
      data-stacked={stacked || undefined}
    >
      {stacked ? (
        <Stack gap={10} className={classes.stackedTable}>
          {rows.map((row, rowIndex) => (
            <MantineTable key={rowIndex} variant="vertical" withTableBorder layout="fixed" fz="sm">
              <MantineTable.Tbody>
                {header.map((cell, columnIndex) => (
                  <MantineTable.Tr key={columnIndex}>
                    <MantineTable.Th w="40%">{cell}</MantineTable.Th>
                    <MantineTable.Td>{row[columnIndex]}</MantineTable.Td>
                  </MantineTable.Tr>
                ))}
              </MantineTable.Tbody>
            </MantineTable>
          ))}
        </Stack>
      ) : (
        children
      )}
    </div>
  );
}

function TaskMark(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} tabIndex={-1} className={classes.task} />;
}

const OVERRIDES: MarkdownToJSX.Overrides = {
  h1: { props: { className: classes.h1 } },
  h2: { props: { className: classes.h2 } },
  h3: { props: { className: classes.h3 } },
  h4: { props: { className: classes.h4 } },
  h5: { props: { className: classes.h5 } },
  h6: { props: { className: classes.h6 } },
  p: { props: { className: classes.p } },
  ul: { props: { className: classes.ul } },
  ol: { props: { className: classes.ol } },
  li: { props: { className: classes.li } },
  strong: { props: { className: classes.strong } },
  a: Anchor,
  blockquote: { props: { className: classes.blockquote } },
  hr: { props: { className: classes.hr } },
  table: Table,
  th: { props: { className: classes.th } },
  td: { props: { className: classes.td } },
  code: { props: { className: classes.inlineCode } },
  img: { props: { className: classes.image } },
  input: TaskMark,
};

interface RenderOptions {
  showCopy: boolean;
  wrapLines: boolean;
  highlighter?: SyntaxHighlighter;
  streaming: boolean;
  responsiveTables: boolean;
  fade?: FadeTracker;
}

/** Counts the characters of the growing tail and marks the ones released a moment ago */
type FadeTracker = {
  marks: FadeMark[];
  shown: number;
  start: () => void;
  take: (length: number) => number;
};

function fadeSegments(text: string, fade: FadeTracker): FadeSegment[] {
  return splitByFadeMarks(text, fade.take(text.length), fade.marks);
}

function createOptions({
  showCopy,
  wrapLines,
  highlighter,
  streaming,
  responsiveTables,
  fade,
}: RenderOptions): MarkdownToJSX.Options {
  return {
    disableParsingRawHTML: true,
    forceBlock: true,
    wrapper: React.Fragment,
    overrides: OVERRIDES,
    renderRule: (next, node, renderChildren, state) => {
      if (node.type === RuleType.codeBlock) {
        return (
          <CodeBlock
            key={state.key}
            code={node.text.replace(/\n$/, '')}
            language={node.lang}
            highlighter={highlighter}
            withCopy={showCopy}
            wrapLines={wrapLines}
            streaming={streaming}
          />
        );
      }
      if (fade && node.type === RuleType.text) {
        const segments = fadeSegments(node.text, fade);
        if (segments.length === 1 && segments[0].from === undefined) {
          return next();
        }
        return (
          <React.Fragment key={state.key}>
            {segments.map((segment) =>
              segment.from === undefined ? (
                segment.text
              ) : (
                <span key={segment.from} className={classes.fresh}>
                  {segment.text}
                </span>
              )
            )}
          </React.Fragment>
        );
      }
      if (responsiveTables && node.type === RuleType.table) {
        return (
          <ResponsiveTable
            key={state.key}
            header={node.header.map((cell) => renderChildren(cell, state))}
            rows={node.cells.map((row) => row.map((cell) => renderChildren(cell, state)))}
          >
            {next()}
          </ResponsiveTable>
        );
      }
      return next();
    },
  };
}

function normalizeMarkdown(content: string): string {
  return normalizeGfmAlerts(normalizeCodeFenceLanguages(fixNumberedListBreaks(content)));
}

function cutTail(tail: string, granularity: MarkdownTailGranularity): string {
  if (granularity === 'line') {
    return cutTailToLastLine(tail);
  }
  return granularity === 'word' ? cutTailToLastWord(tail) : tail;
}

const MarkdownChunk = memo(function MarkdownChunk({
  content,
  options,
}: {
  content: string;
  options: MarkdownToJSX.Options;
}) {
  return <>{compiler(content, options)}</>;
});

/** Renders assistant markdown with chat-tuned typography, highlighted code blocks and responsive tables */
export const Markdown = memo(function Markdown({
  content,
  className,
  style,
  controls,
  highlighter,
  wrapLines = false,
  streaming = false,
  responsiveTables = false,
  frameBatched = false,
  tailGranularity = 'char',
  streamingCaret = false,
  textContrast = 'normal',
  labels,
  onLinkClick,
  linkSchemes,
}: MarkdownProps) {
  const showCopy = controls?.code !== false;
  const options = useMemo(
    () =>
      createOptions({
        showCopy,
        wrapLines,
        highlighter,
        responsiveTables,
        streaming: false,
      }),
    [showCopy, wrapLines, highlighter, responsiveTables]
  );
  const fadeRef = useRef<FadeTracker | null>(null);
  if (fadeRef.current === null) {
    const tracker: FadeTracker = {
      marks: [],
      shown: 0,
      start: () => {
        tracker.shown = 0;
      },
      take: (length) => {
        const from = tracker.shown;
        tracker.shown += length;
        return from;
      },
    };
    fadeRef.current = tracker;
  }
  const fade = fadeRef.current;
  const tailOptions = useMemo(
    () =>
      createOptions({
        showCopy,
        wrapLines,
        highlighter,
        responsiveTables,
        streaming: true,
        fade,
      }),
    [showCopy, wrapLines, highlighter, responsiveTables, fade]
  );
  const tailTextOptions = useMemo(
    () =>
      createOptions({
        showCopy,
        wrapLines,
        highlighter,
        responsiveTables,
        streaming: false,
        fade,
      }),
    [showCopy, wrapLines, highlighter, responsiveTables, fade]
  );
  const shownContent = useStreamedText(content, { streaming, enabled: frameBatched });
  // Re-parsing a finished stream as one document would remount every code block and table.
  const streamedRef = useRef(streaming);
  streamedRef.current ||= streaming;
  const streamed = streamedRef.current;
  const readerRef = useRef<MarkdownStreamReader | null>(null);
  readerRef.current ??= createMarkdownStreamReader(normalizeMarkdown);
  const normalized = useMemo(
    () => (streamed ? '' : normalizeMarkdown(shownContent)),
    [streamed, shownContent]
  );

  const tailShownRef = useRef('');
  useEffect(() => {
    if (streaming) {
      fade.marks = trackFadeMarks(fade.marks, fade.shown, Date.now());
    } else if (fade.marks.length > 0) {
      fade.marks = [];
    }
  });

  const tableLabel = labels?.table;
  const mergedLabels = useMemo(
    () => (tableLabel === undefined ? null : { ...DEFAULT_MARKDOWN_LABELS, table: tableLabel }),
    [tableLabel]
  );
  const contrast = textContrast === 'high' ? 'high' : undefined;

  const withLinks = (node: React.ReactElement) => {
    const labelled = mergedLabels ? (
      <MarkdownLabelsContext.Provider value={mergedLabels}>{node}</MarkdownLabelsContext.Provider>
    ) : (
      node
    );
    return onLinkClick || linkSchemes ? (
      <MarkdownLinksProvider onLinkClick={onLinkClick} linkSchemes={linkSchemes}>
        {labelled}
      </MarkdownLinksProvider>
    ) : (
      labelled
    );
  };

  if (!streamed) {
    return withLinks(
      <Box className={cx(classes.root, className)} style={style} data-contrast={contrast}>
        <MarkdownChunk content={normalized} options={options} />
      </Box>
    );
  }

  const { stable, tail } = readerRef.current(shownContent);
  const shownTail = streaming ? cutTail(tail, tailGranularity) : tail;
  if (streaming && shownTail !== tailShownRef.current) {
    tailShownRef.current = shownTail;
    fade.start();
  }
  return withLinks(
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-contrast={contrast}
      data-streaming={streaming || undefined}
      aria-busy={streaming || undefined}
      data-caret={(streaming && streamingCaret) || undefined}
    >
      {stable.map((block, index) => (
        <MarkdownChunk key={index} content={block} options={options} />
      ))}
      <MarkdownChunk
        key="tail"
        content={streaming ? closeUnfinishedMarkdown(shownTail) : shownTail}
        options={streaming ? (hasOpenFence(shownTail) ? tailOptions : tailTextOptions) : options}
      />
    </Box>
  );
});

Markdown.displayName = 'Markdown';
