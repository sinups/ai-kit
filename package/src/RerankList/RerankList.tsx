import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  EmptyState,
  Paper,
  ScrollArea,
  Skeleton,
  ThemeIcon,
  VisuallyHidden,
} from '@mantine/core';
import { useIsomorphicEffect, useReducedMotion, useUncontrolled } from '@mantine/hooks';
import {
  IconArrowsSort,
  IconCaretDownFilled,
  IconCaretUpFilled,
  IconSearch,
  IconStack2,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { SourceFavicon } from '../sources/SourceFavicon';
import { getSourceSite } from '../sources/sources';
import { cx } from '../utils/cx';
import {
  DEFAULT_RERANK_LIST_LABELS,
  DEFAULT_RERANK_TOP_K,
  clampScore,
  defaultFormatRerankScore,
  getRerankTagColor,
  rankChunks,
  type RankedChunk,
  type RerankChunk,
  type RerankListLabels,
  type RerankModel,
} from './rerank-list';
import classes from './RerankList.module.css';

export interface RerankListProps {
  /** Every chunk the search found for the question, with `similarity` and, once scored, `relevance`; order does not matter */
  chunks: RerankChunk[];
  /** The question the chunks were retrieved for, shown under the head */
  query?: React.ReactNode;
  /** Reranker in the head: name, second line and mark */
  model?: RerankModel;
  /** How many chunks go into the prompt once every chunk is scored; `0` keeps none, `3` by default */
  topK?: number;
  /** Controlled id of the selected chunk; `null` for none */
  selectedId?: string | null;
  /** Id of the chunk selected at first in uncontrolled mode */
  defaultSelectedId?: string | null;
  /** Called when a chunk is selected with a click, Enter or Space, and with `null` when it is let go */
  onSelect?: (chunk: RerankChunk | null) => void;
  /** Called with the id of the selected chunk, or `null` when it is let go; the kit-wide pair of `selectedId` */
  onSelectedIdChange?: (id: string | null) => void;
  /** Formats every score, two decimals by default */
  formatScore?: (value: number) => string;
  /** Rows shown before the list scrolls inside, `10` by default */
  maxRows?: number;
  /** Shows placeholder rows while the search runs */
  loading?: boolean;
  /** Message shown instead of the list when the search failed */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<RerankListLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 3;

function chunkSource(chunk: RerankChunk) {
  return { id: chunk.id, title: chunk.title, site: chunk.site, url: chunk.url, icon: chunk.icon };
}

/** What a search found for a question and what the reranker kept: each chunk with its similarity and relevance, how far it moved, and a line that cuts off what goes into the prompt */
export const RerankList = memo(function RerankList({
  chunks,
  query,
  model,
  topK = DEFAULT_RERANK_TOP_K,
  selectedId: selectedIdProp,
  defaultSelectedId,
  onSelect,
  onSelectedIdChange,
  formatScore = defaultFormatRerankScore,
  maxRows = 10,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: RerankListProps) {
  const labels = { ...DEFAULT_RERANK_LIST_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const queryId = `${baseId}-query`;
  const reduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useUncontrolled<string | null>({
    value: selectedIdProp,
    defaultValue: defaultSelectedId,
    finalValue: null,
    onChange: onSelectedIdChange,
  });
  const summary = useMemo(() => rankChunks(chunks, topK), [chunks, topK]);
  const { rows, phase, total } = summary;
  const ready = !loading && !error && total > 0;
  const [cursorId, setCursorId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [moreBelow, setMoreBelow] = useState(false);
  const lastPhase = useRef<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const tops = useRef(new Map<string, number>());
  const viewportRef = useRef<HTMLDivElement>(null);

  const orderKey = `${rows.map((row) => row.chunk.id).join('|')}#${summary.cutAfter ?? ''}`;

  useIsomorphicEffect(() => {
    const next = new Map<string, number>();
    const moved: HTMLDivElement[] = [];
    rowRefs.current.forEach((element, id) => {
      const top = element.offsetTop;
      next.set(id, top);
      const before = tops.current.get(id);
      if (!reduceMotion && before !== undefined && before !== top) {
        element.style.transition = 'none';
        element.style.transform = `translateY(${before - top}px)`;
        moved.push(element);
      }
    });
    tops.current = next;
    if (moved.length > 0) {
      void moved[0].offsetHeight;
      for (const element of moved) {
        element.style.transition = '';
        element.style.transform = '';
      }
    }
  }, [orderKey, reduceMotion]);

  const keptTitles = rows.filter((row) => row.kept).map((row) => row.chunk.title);
  const announceText = labels.announce(keptTitles);
  useEffect(() => {
    if (!ready) {
      return;
    }
    const previous = lastPhase.current;
    lastPhase.current = phase;
    if (previous !== null && previous !== 'reranked' && phase === 'reranked') {
      setAnnouncement(announceText);
    }
  }, [phase, ready, announceText]);

  const updateMore = () => {
    const viewport = viewportRef.current;
    setMoreBelow(
      viewport ? viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop > 1 : false
    );
  };
  useIsomorphicEffect(updateMore, [orderKey, maxRows, ready]);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!ready || !viewport || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(updateMore);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [ready]);

  const selectedRow = rows.find((row) => row.chunk.id === selectedId);
  const cursorRow = rows.find((row) => row.chunk.id === cursorId) ?? selectedRow ?? rows[0];

  const select = (row: RankedChunk) => {
    const next = row.chunk.id === selectedId ? null : row.chunk.id;
    setSelectedId(next);
    onSelect?.(next === null ? null : row.chunk);
  };

  const focusRow = (row: RankedChunk | undefined) => {
    if (!row) {
      return;
    }
    setCursorId(row.chunk.id);
    rowRefs.current.get(row.chunk.id)?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = cursorRow ? rows.indexOf(cursorRow) : 0;
    switch (event.key) {
      case 'ArrowDown':
        focusRow(rows[Math.min(rows.length - 1, index + 1)]);
        break;
      case 'ArrowUp':
        focusRow(rows[Math.max(0, index - 1)]);
        break;
      case 'Home':
        focusRow(rows[0]);
        break;
      case 'End':
        focusRow(rows[rows.length - 1]);
        break;
      case 'Enter':
      case ' ':
        if (cursorRow) {
          select(cursorRow);
        }
        break;
      case 'Escape':
        if (selectedId == null) {
          return;
        }
        setSelectedId(null);
        onSelect?.(null);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const rowName = (row: RankedChunk) => {
    const site = row.chunk.site || row.chunk.url ? getSourceSite(chunkSource(row.chunk)) : '';
    const value = row.scored ? (row.chunk.relevance ?? 0) : row.chunk.similarity;
    const parts = [
      site ? `${row.chunk.title}, ${site}` : row.chunk.title,
      labels.score(row.scored ? 'relevance' : 'similarity', formatScore(value)),
      labels.rank(row.rank, total),
    ];
    if (row.moved !== 0) {
      parts.push(labels.moved(row.moved));
    }
    if (phase === 'reranked') {
      parts.push(row.kept ? labels.inPrompt : labels.leftOut);
    }
    if (row.chunk.id === summary.scoringId) {
      parts.push(labels.scoring);
    }
    return parts.join(', ');
  };

  const renderRow = (row: RankedChunk) => {
    const { chunk } = row;
    const value = row.scored ? (chunk.relevance ?? 0) : chunk.similarity;
    const isCursor = cursorRow?.chunk.id === chunk.id;
    return (
      <div
        key={chunk.id}
        ref={(element) => {
          if (element) {
            rowRefs.current.set(chunk.id, element);
          } else {
            rowRefs.current.delete(chunk.id);
          }
        }}
        id={`${baseId}-row-${chunk.id}`}
        role="option"
        tabIndex={isCursor ? 0 : -1}
        aria-selected={chunk.id === selectedId}
        aria-posinset={row.rank}
        aria-setsize={total}
        aria-label={rowName(row)}
        title={chunk.snippet ? `${chunk.title}\n${chunk.snippet}` : chunk.title}
        className={classes.row}
        data-scored={row.scored || undefined}
        data-kept={row.kept || undefined}
        data-dropped={(phase === 'reranked' && !row.kept) || undefined}
        data-scoring={chunk.id === summary.scoringId || undefined}
        data-selected={chunk.id === selectedId || undefined}
        style={{ '--rerank-list-score': `${clampScore(value) * 100}%` } as React.CSSProperties}
        onFocus={() => setCursorId(chunk.id)}
        onKeyDown={handleKeyDown}
        onClick={() => {
          setCursorId(chunk.id);
          select(row);
        }}
      >
        <span className={classes.rank} aria-hidden>
          {row.rank}
        </span>
        <ThemeIcon
          variant="tile"
          size="calc(var(--ae-rerank-list-logo-size, var(--ae-tile-size)))"
          className={classes.logo}
          aria-hidden
        >
          <SourceFavicon source={chunkSource(chunk)} className={classes.favicon} />
        </ThemeIcon>
        <span className={classes.text} aria-hidden>
          <span className={classes.chunkTitle} dir="auto">
            {chunk.title}
          </span>
          {chunk.snippet && (
            <span className={classes.snippet} dir="auto">
              {chunk.snippet}
            </span>
          )}
        </span>
        <span className={classes.move} data-up={row.moved > 0 || undefined} aria-hidden>
          {row.moved !== 0 && (
            <>
              {row.moved > 0 ? (
                <IconCaretUpFilled className={classes.moveIcon} />
              ) : (
                <IconCaretDownFilled className={classes.moveIcon} />
              )}
              {Math.abs(row.moved)}
            </>
          )}
        </span>
        <span className={classes.bar} aria-hidden>
          <i className={classes.fill} />
        </span>
        <span className={classes.score} aria-hidden>
          {formatScore(value)}
        </span>
      </div>
    );
  };

  const renderCut = () => (
    <div key="cut" className={classes.cut} aria-hidden>
      <span className={classes.cutLabel}>{labels.cut}</span>
    </div>
  );

  const renderList = () => (
    <>
      <div className={classes.cols} aria-hidden>
        <span>{labels.chunks(total)}</span>
        <span>{phase === 'retrieved' ? labels.similarity : labels.relevance}</span>
      </div>
      <ScrollArea.Autosize
        mah={`calc(var(--rerank-list-row) * ${maxRows} + var(--rerank-list-row-gap) * ${maxRows - 1} + var(--rerank-list-cut) + var(--rerank-list-inset) * 2)`}
        type="auto"
        scrollbars="y"
        viewportRef={viewportRef}
        onScrollPositionChange={updateMore}
        className={classes.scroll}
        classNames={{ content: classes.scrollContent, viewport: classes.viewport }}
        data-more={moreBelow || undefined}
      >
        <div
          role="listbox"
          aria-label={labels.list}
          aria-describedby={query ? queryId : undefined}
          tabIndex={-1}
          className={classes.list}
        >
          {rows.map((row, index) => (
            <React.Fragment key={row.chunk.id}>
              {renderRow(row)}
              {summary.cutAfter === index && renderCut()}
            </React.Fragment>
          ))}
        </div>
      </ScrollArea.Autosize>
    </>
  );

  const renderBody = () => {
    if (loading) {
      return (
        <div className={classes.panel} role="group" aria-busy aria-label={labels.loading}>
          <div className={classes.list}>
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <Skeleton key={index} className={classes.skeleton} />
            ))}
          </div>
        </div>
      );
    }
    if (error) {
      return <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />;
    }
    if (total === 0) {
      return (
        <div className={classes.panel}>
          <EmptyState
            className={classes.empty}
            icon={<IconStack2 />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </div>
      );
    }
    return <div className={classes.panel}>{renderList()}</div>;
  };

  const tag =
    phase === 'reranked'
      ? labels.kept(summary.kept, total)
      : phase === 'reranking'
        ? labels.reranking(summary.scored, total)
        : labels.found(total);

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
      data-phase={ready ? phase : undefined}
    >
      <div className={classes.head}>
        <ThemeIcon
          variant="tile"
          size="calc(var(--ae-rerank-list-model-size, var(--ae-tile-size)))"
          radius="calc(var(--ae-rerank-list-model-radius, var(--ae-tile-radius)))"
          className={classes.modelMark}
          aria-hidden
        >
          {model?.icon ?? <IconArrowsSort />}
        </ThemeIcon>
        <span className={classes.who}>
          <span id={titleId} className={classes.name} dir="auto" title={model?.name}>
            {model?.name ?? labels.title}
          </span>
          <span className={classes.description} dir="auto">
            {model?.description ?? labels.model}
          </span>
        </span>
        {ready && (
          <Badge variant="light" size="xs" color={getRerankTagColor(phase)} className={classes.tag}>
            {tag}
          </Badge>
        )}
      </div>
      {query && (
        <div className={classes.query}>
          <IconSearch className={classes.queryIcon} aria-hidden />
          <span
            id={queryId}
            className={classes.queryText}
            dir="auto"
            title={typeof query === 'string' ? query : undefined}
          >
            {query}
          </span>
        </div>
      )}
      {renderBody()}
      <VisuallyHidden aria-live="polite" role="status">
        {announcement}
      </VisuallyHidden>
    </Paper>
  );
});
