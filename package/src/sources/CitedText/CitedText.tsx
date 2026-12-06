import React, { useMemo, useState } from 'react';
import { Box } from '@mantine/core';
import { useMediaQuery, useUncontrolled } from '@mantine/hooks';
import { cx } from '../../utils/cx';
import { CitationChip } from '../CitationChip/CitationChip';
import { SourceList, SourceSummary, type SourceListLayout } from '../SourceList/SourceList';
import { parseCitedText, resolveCitations } from '../sources';
import type { CitedSegment, Source, SourcesLabels } from '../types';
import classes from './CitedText.module.css';

export interface CitedTextProps {
  /** Sources in the order they are numbered, from 1 */
  sources: Source[];
  /** The answer in order; `cite` lists source ids, `paragraph` starts a new paragraph */
  segments?: CitedSegment[];
  /** The answer as text with `[1]` or `[1, 3]` markers, used when `segments` is not given */
  text?: string;
  /** `number` puts a numbered marker per source after a claim; `name` puts one chip with the site and `+N`. Default `number` */
  display?: 'number' | 'name';
  /** Where the sources go. Default `bottom` */
  sourcesPosition?: 'top' | 'bottom' | 'none';
  /** How the sources are drawn: compact `chips`, a `row` of cards or a numbered `list`. Default `chips` */
  sourcesLayout?: SourceListLayout;
  /** Most sources shown before the `+N` tile. Default `3` */
  maxVisibleSources?: number;
  /** Shows a head line with the first icons and `3 sources · 12 pages read` above the text */
  withSummary?: boolean;
  /** Shown right above the text, under the sources when they are on top, such as an `Answer` label */
  heading?: React.ReactNode;
  /** Pages read while searching, added to the head line */
  pagesRead?: number;
  /** Id of the source whose sentences are lit, for a controlled component */
  activeSourceId?: string | null;
  /** Id of the source lit at first, for an uncontrolled component */
  defaultActiveSourceId?: string | null;
  /** Called with the id of the source that is pointed at or focused, and with `null` when that ends */
  onActiveSourceChange?: (id: string | null) => void;
  /** Called when a source is chosen in a card or a preview; without it a source with an `http(s)` url opens in a new tab */
  onSourceClick?: (source: Source) => void;
  /** Overrides of `DEFAULT_SOURCES_LABELS`, merged key by key */
  labels?: Partial<SourcesLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline style of the root element */
  style?: React.CSSProperties;
}

type Paragraph = {
  key: number;
  item: boolean;
  items: { segment: CitedSegment; index: number }[];
};

type Block = { key: number; list: boolean; paragraphs: Paragraph[] };

function toBlocks(segments: CitedSegment[]): Block[] {
  const paragraphs: Paragraph[] = [];
  segments.forEach((segment, index) => {
    if (paragraphs.length === 0 || segment.paragraph || segment.item) {
      paragraphs.push({ key: index, item: Boolean(segment.item), items: [] });
    }
    paragraphs[paragraphs.length - 1].items.push({ segment, index });
  });
  const blocks: Block[] = [];
  paragraphs.forEach((paragraph) => {
    const last = blocks[blocks.length - 1];
    if (paragraph.item && last?.list) {
      last.paragraphs.push(paragraph);
    } else {
      blocks.push({ key: paragraph.key, list: paragraph.item, paragraphs: [paragraph] });
    }
  });
  return blocks;
}

const KEPT_WORD = 20;
const KEPT_TAIL = 8;

function splitEdges(text: string): {
  lead: string;
  body: string;
  last: string;
  punctuation: string;
  trail: string;
} {
  const lead = /^\s*/.exec(text)?.[0] ?? '';
  const trail = /\s*$/.exec(text.slice(lead.length))?.[0] ?? '';
  const core = text.slice(lead.length, text.length - trail.length);
  const space = core.search(/\s\S*$/);
  let body = space === -1 ? '' : core.slice(0, space + 1);
  let last = space === -1 ? core : core.slice(space + 1);
  const punctuation = /[.,;:!?)\]]+$/.exec(last)?.[0] ?? '';
  last = last.slice(0, last.length - punctuation.length);
  if (last.length > KEPT_WORD) {
    body += last.slice(0, -KEPT_TAIL);
    last = last.slice(-KEPT_TAIL);
  }
  return { lead, body, last, punctuation, trail };
}

export function CitedText({
  sources,
  segments: segmentsProp,
  text,
  display = 'number',
  sourcesPosition = 'bottom',
  sourcesLayout = 'chips',
  maxVisibleSources = 3,
  withSummary = false,
  heading,
  pagesRead,
  activeSourceId,
  defaultActiveSourceId = null,
  onActiveSourceChange,
  onSourceClick,
  labels,
  className,
  style,
}: CitedTextProps) {
  const segments = useMemo(
    () => segmentsProp ?? (text ? parseCitedText(text, sources) : []),
    [segmentsProp, text, sources]
  );
  const blocks = useMemo(() => toBlocks(segments), [segments]);
  const [pointedSegment, setPointedSegment] = useState<number | null>(null);
  const coarse = useMediaQuery('(pointer: coarse)');
  const [activeSource, setActiveSource] = useUncontrolled<string | null>({
    value: activeSourceId,
    defaultValue: defaultActiveSourceId,
    finalValue: null,
    onChange: onActiveSourceChange,
  });

  if (segments.length === 0) {
    return null;
  }

  const citedIds = (segment: CitedSegment) =>
    resolveCitations(sources, segment.cite).map((item) => item.source.id);
  const pointed = pointedSegment === null ? null : segments[pointedSegment];
  const litSources = pointed ? citedIds(pointed) : activeSource ? [activeSource] : [];
  const isLit = (segment: CitedSegment, index: number) =>
    pointed
      ? index === pointedSegment
      : Boolean(activeSource && segment.cite?.includes(activeSource));
  const dimmed = !pointed && Boolean(activeSource);

  const list =
    sourcesPosition === 'none' ? null : (
      <SourceList
        sources={sources}
        layout={sourcesLayout}
        maxVisible={maxVisibleSources}
        activeIds={litSources}
        onActiveChange={setActiveSource}
        onSourceClick={onSourceClick}
        labels={labels}
      />
    );

  const renderChips = (segment: CitedSegment, index: number) => {
    const ids = citedIds(segment);
    if (ids.length === 0) {
      return null;
    }
    const groups = display === 'number' && !coarse ? ids.map((id) => [id]) : [ids];
    const onActiveChange = (active: boolean) =>
      setPointedSegment((current) => (active ? index : current === index ? null : current));
    return groups.map((group) => (
      <CitationChip
        key={group.join(' ')}
        sources={sources}
        ids={group}
        display={display}
        active={Boolean(activeSource && group.includes(activeSource)) && !pointed}
        dimmed={litSources.length > 0 && !group.some((id) => litSources.includes(id))}
        onActiveChange={onActiveChange}
        onSourceClick={onSourceClick}
        labels={labels}
      />
    ));
  };

  const renderSegment = ({ segment, index }: { segment: CitedSegment; index: number }) => {
    const lead = segment.lead ? (
      <>
        <strong className={classes.lead}>{segment.lead}</strong>{' '}
      </>
    ) : null;
    const chips = renderChips(segment, index);
    if (!chips) {
      return (
        <React.Fragment key={index}>
          {lead}
          {segment.text}
        </React.Fragment>
      );
    }
    const { lead: space, body, last, punctuation, trail } = splitEdges(segment.text);
    const before = display === 'name';
    return (
      <React.Fragment key={index}>
        {lead}
        {space}
        <span className={classes.segment} data-active={isLit(segment, index) || undefined}>
          {body}
          <span className={classes.keep}>
            {before ? `${last}${last ? ' ' : ''}` : `${last}${punctuation}`}
            {chips}
            {before && punctuation}
          </span>
        </span>
        {trail}
      </React.Fragment>
    );
  };

  return (
    <Box className={cx(classes.root, className)} style={style}>
      {withSummary && <SourceSummary sources={sources} pagesRead={pagesRead} labels={labels} />}
      {sourcesPosition === 'top' && list}
      {heading !== undefined && heading !== null && (
        <div className={classes.heading}>{heading}</div>
      )}
      <div className={classes.text} data-dimmed={dimmed || undefined}>
        {blocks.map((block) =>
          block.list ? (
            <ul key={block.key} className={classes.list}>
              {block.paragraphs.map((paragraph) => (
                <li key={paragraph.key} className={classes.item}>
                  {paragraph.items.map(renderSegment)}
                </li>
              ))}
            </ul>
          ) : (
            <div key={block.key} className={classes.paragraph}>
              {block.paragraphs[0].items.map(renderSegment)}
            </div>
          )
        )}
      </div>
      {sourcesPosition === 'bottom' && list}
    </Box>
  );
}

CitedText.displayName = 'CitedText';
