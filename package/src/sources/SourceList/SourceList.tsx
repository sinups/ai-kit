import React, { useRef, useState } from 'react';
import { Alert, Box, Popover, Skeleton, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { useElementSize, useIsomorphicEffect } from '@mantine/hooks';
import { IconAlertCircle } from '@tabler/icons-react';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../../utils/cx';
import { SourcePreviewList } from '../CitationChip/SourcePreviewList';
import { resolveSourcesLabels } from '../labels';
import { SourceFavicon } from '../SourceFavicon';
import { getSourceHref, getSourceSite, type NumberedSource } from '../sources';
import type { Source, SourcesLabels } from '../types';
import classes from './SourceList.module.css';

const WIDE = 480;
const NARROW = 240;
const LIST_NARROW = 320;
const SUMMARY_ICONS = 3;

export type SourceListLayout = 'row' | 'chips' | 'list';

export interface SourceListProps {
  /** Sources in the order they are numbered, from 1 */
  sources: Source[];
  /** `row` shows numbered cards side by side and a `+N` tile with the rest; `chips` shows one line of compact chips with the site and number, and the chips that do not fit go into `+N`; `list` shows every source as a row. Default `row` */
  layout?: SourceListLayout;
  /** Most cards in a row or chips before the `+N` tile; in a row fewer fit under 480px and 240px of width, and chips that do not fit the width go into `+N`. Default `3` */
  maxVisible?: number;
  /** Ids of the sources to light, for example the ones the pointed citation cites */
  activeIds?: string[];
  /** Called with the id of the source that is pointed at or focused, and with `null` when that ends */
  onActiveChange?: (id: string | null) => void;
  /** Called when a source is chosen; without it a source with an `http(s)` url opens in a new tab */
  onSourceClick?: (source: Source) => void;
  /** Shows a head line with the first icons and `3 sources · 12 pages read` */
  withSummary?: boolean;
  /** Pages read while searching, added to the head line */
  pagesRead?: number;
  /** Shows placeholder cards while the sources arrive */
  loading?: boolean;
  /** Number of placeholder cards while loading. Default `3` */
  loadingCount?: number;
  /** Message shown instead of the sources when they could not be loaded */
  error?: React.ReactNode;
  /** Overrides of `DEFAULT_SOURCES_LABELS`, merged key by key */
  labels?: Partial<SourcesLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline style of the root element */
  style?: React.CSSProperties;
}

export interface SourceSummaryProps {
  sources: Source[];
  pagesRead?: number;
  labels?: Partial<SourcesLabels>;
}

export function SourceSummary({ sources, pagesRead, labels }: SourceSummaryProps) {
  if (sources.length === 0) {
    return null;
  }
  return (
    <div className={classes.summary}>
      <span className={classes.summaryIcons} aria-hidden="true">
        {sources.slice(0, SUMMARY_ICONS).map((source) => (
          <SourceFavicon key={source.id} source={source} className={classes.summaryIcon} />
        ))}
      </span>
      <span className={classes.summaryText}>
        {resolveSourcesLabels(labels).summary(sources.length, pagesRead)}
      </span>
    </div>
  );
}

function visibleCount(
  layout: SourceListLayout,
  width: number,
  maxVisible: number,
  total: number,
  chipsFit: number | null = null
): number {
  if (layout === 'list') {
    return total;
  }
  const fit =
    layout === 'chips'
      ? (chipsFit ?? maxVisible)
      : width === 0 || width >= WIDE
        ? maxVisible
        : width >= NARROW
          ? 2
          : 1;
  const columns = Math.max(1, Math.min(maxVisible, fit));
  return total > columns ? columns : total;
}

function fitChips(measure: HTMLElement, width: number, total: number): number | null {
  const chips = Array.from(measure.children) as HTMLElement[];
  const more = chips.pop();
  if (!more || width === 0 || chips.every((chip) => chip.offsetWidth === 0)) {
    return null;
  }
  const gap = parseFloat(getComputedStyle(measure).columnGap) || 0;
  let used = 0;
  let fit = 0;
  for (const chip of chips) {
    const next = used + (fit > 0 ? gap : 0) + chip.offsetWidth;
    const reserve = total > fit + 1 ? gap + more.offsetWidth : 0;
    if (next + reserve > width) {
      break;
    }
    used = next;
    fit += 1;
  }
  return Math.max(1, fit);
}

function ChipContent({ source, number }: NumberedSource) {
  return (
    <>
      <SourceFavicon source={source} className={classes.glyph} />
      <span className={classes.siteName}>{getSourceSite(source)}</span>
      <span className={classes.number}>{number}</span>
    </>
  );
}

function SourceCard({
  item,
  layout,
  active,
  dimmed,
  newTabLabel,
  onSourceClick,
  onActiveChange,
}: {
  item: NumberedSource;
  layout: SourceListLayout;
  active: boolean;
  dimmed: boolean;
  newTabLabel: string;
  onSourceClick?: (source: Source) => void;
  onActiveChange?: (id: string | null) => void;
}) {
  const { source, number } = item;
  const href = getSourceHref(source);
  const site = getSourceSite(source);
  const content =
    layout === 'chips' ? (
      <>
        <ChipContent {...item} />
        <VisuallyHidden>{source.title}</VisuallyHidden>
      </>
    ) : layout === 'list' ? (
      <>
        <span className={classes.number}>{number}</span>
        <SourceFavicon source={source} className={classes.glyph} />
        <span className={classes.title}>{source.title}</span>
        <span className={classes.siteName} data-trailing>
          {site}
        </span>
      </>
    ) : (
      <>
        <span className={classes.site}>
          <SourceFavicon source={source} className={classes.glyph} />
          <span className={classes.siteName}>{site}</span>
          <span className={classes.number}>{number}</span>
        </span>
        <span className={classes.title}>{source.title}</span>
      </>
    );
  const shared = {
    className: classes.card,
    'data-layout': layout,
    'data-active': active || undefined,
    'data-dimmed': dimmed || undefined,
    style: { '--i': number - 1 } as React.CSSProperties,
    onMouseEnter: () => onActiveChange?.(source.id),
    onMouseLeave: () => onActiveChange?.(null),
    onFocus: () => onActiveChange?.(source.id),
    onBlur: () => onActiveChange?.(null),
  };
  if (onSourceClick) {
    return (
      <UnstyledButton {...shared} onClick={() => onSourceClick(source)}>
        {content}
      </UnstyledButton>
    );
  }
  if (href) {
    return (
      <Box component="a" {...shared} href={href} target="_blank" rel="noopener noreferrer">
        {content}
        <VisuallyHidden>{` (${newTabLabel})`}</VisuallyHidden>
      </Box>
    );
  }
  return (
    <div {...shared} data-static>
      {content}
    </div>
  );
}

export function SourceList({
  sources,
  layout = 'row',
  maxVisible = 3,
  activeIds,
  onActiveChange,
  onSourceClick,
  withSummary = false,
  pagesRead,
  loading = false,
  loadingCount = 3,
  error,
  labels: labelsProp,
  className,
  style,
}: SourceListProps) {
  const labels = resolveSourcesLabels(labelsProp);
  const { ref, width } = useElementSize();
  const [moreOpened, setMoreOpened] = useState(false);
  const [chipsFit, setChipsFit] = useState<number | null>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const numbered: NumberedSource[] = sources.map((source, index) => ({
    source,
    number: index + 1,
  }));
  const measured = layout === 'chips' && !error && numbered.length > 0;
  useIsomorphicEffect(() => {
    setChipsFit(
      measured && measureRef.current ? fitChips(measureRef.current, width, numbered.length) : null
    );
  });
  const shown = visibleCount(layout, width, maxVisible, numbered.length, chipsFit);
  const visible = numbered.slice(0, shown);
  const hidden = numbered.slice(shown);
  const lit = new Set(activeIds ?? []);
  const anyLit = numbered.some((item) => lit.has(item.source.id));
  const hiddenLit = hidden.some((item) => lit.has(item.source.id));
  const placeholders = visibleCount(layout, width, maxVisible, loadingCount);
  const placeholderMore = layout !== 'list' && loadingCount > placeholders;
  const columns = layout === 'row' ? (loading && sources.length === 0 ? placeholders : shown) : 1;

  let body: React.ReactNode;
  if (error) {
    body = (
      <Alert
        color="red"
        variant="light"
        icon={<IconAlertCircle size={16} />}
        className={classes.error}
      >
        {error}
      </Alert>
    );
  } else if (loading && sources.length === 0) {
    body = (
      <div
        className={classes.items}
        data-layout={layout}
        data-with-more={placeholderMore || undefined}
        aria-hidden="true"
      >
        {Array.from({ length: placeholders }, (_, index) => (
          <div key={index} className={classes.card} data-layout={layout} data-placeholder>
            <Skeleton className={classes.skeletonSite} />
            {layout === 'row' && <Skeleton className={classes.skeletonTitle} />}
          </div>
        ))}
        {placeholderMore && (
          <div className={cx(classes.card, classes.more)} data-layout={layout} data-placeholder>
            <Skeleton className={classes.skeletonMore} />
          </div>
        )}
      </div>
    );
  } else if (sources.length === 0) {
    body = <p className={classes.empty}>{labels.empty}</p>;
  } else {
    body = (
      <div
        className={classes.items}
        data-layout={layout}
        data-with-more={hidden.length > 0 || undefined}
        role="list"
        aria-label={labels.sources}
      >
        {visible.map((item) => (
          <div key={item.source.id} role="listitem" className={classes.entry}>
            <SourceCard
              item={item}
              layout={layout}
              active={lit.has(item.source.id)}
              dimmed={anyLit && !lit.has(item.source.id)}
              newTabLabel={labels.newTab}
              onSourceClick={onSourceClick}
              onActiveChange={onActiveChange}
            />
          </div>
        ))}
        {hidden.length > 0 && (
          <div role="listitem" className={classes.entry}>
            <Popover
              opened={moreOpened}
              onChange={setMoreOpened}
              trapFocus
              returnFocus
              position="bottom-end"
              offset={6}
              width={300}
              classNames={{ dropdown: classes.dropdown }}
            >
              <Popover.Target>
                <UnstyledButton
                  className={cx(classes.card, classes.more)}
                  data-layout={layout}
                  data-active={hiddenLit || undefined}
                  data-dimmed={(anyLit && !hiddenLit) || undefined}
                  style={{ '--i': shown } as React.CSSProperties}
                  aria-label={labels.showMore(hidden.length)}
                  onClick={() => setMoreOpened((opened) => !opened)}
                >
                  <span className={classes.moreCount}>{labels.more(hidden.length)}</span>
                  <span className={classes.moreCaption}>{labels.moreCaption}</span>
                </UnstyledButton>
              </Popover.Target>
              <Popover.Dropdown>
                <SourcePreviewList
                  items={hidden}
                  newTabLabel={labels.newTab}
                  onSourceClick={onSourceClick}
                  onNavigate={() => setMoreOpened(false)}
                />
              </Popover.Dropdown>
            </Popover>
          </div>
        )}
      </div>
    );
  }

  return (
    <Box
      ref={ref}
      className={cx(classes.root, className)}
      style={{ ...style, '--source-list-columns': columns } as React.CSSProperties}
      data-loading={loading || undefined}
      data-narrow={(width > 0 && width < LIST_NARROW) || undefined}
      aria-busy={loading || undefined}
    >
      {withSummary && <SourceSummary sources={sources} pagesRead={pagesRead} labels={labels} />}
      {body}
      {measured && (
        <div ref={measureRef} className={classes.measure} aria-hidden="true">
          {numbered.slice(0, maxVisible).map((item) => (
            <span key={item.source.id} className={classes.card} data-layout="chips">
              <ChipContent {...item} />
            </span>
          ))}
          <span className={cx(classes.card, classes.more)} data-layout="chips">
            <span className={classes.moreCount}>{labels.more(numbered.length)}</span>
            <span className={classes.moreCaption}>{labels.moreCaption}</span>
          </span>
        </div>
      )}
      <VisuallyHiddenStatus>{loading ? labels.loading : ''}</VisuallyHiddenStatus>
    </Box>
  );
}

SourceList.displayName = 'SourceList';
