import type React from 'react';

/** A page, document or record an answer was built from */
export type Source = {
  /** Stable id that citations point to */
  id: string;
  /** Title of the page or document */
  title: string;
  /** Address of the source; only `http(s)` addresses become links */
  url?: string;
  /** Short name of the site or tool, such as `Notion` or `arxiv.org`; the host of `url` by default */
  site?: string;
  /** Favicon address or any node; a tile with the first letter of the site by default */
  icon?: string | React.ReactNode;
  /** Passage of the source the answer used, shown in previews */
  snippet?: string;
  /** Date of the source, already formatted */
  date?: string;
};

/** A piece of a cited answer: the text and the ids of the sources it relies on */
export type CitedSegment = {
  text: string;
  /** Ids of the sources this text cites; unknown ids are skipped */
  cite?: string[];
  /** Starts a new paragraph */
  paragraph?: boolean;
  /** Starts a bulleted item; consecutive items form one list */
  item?: boolean;
  /** Bold words before the text, such as `Dates:` */
  lead?: string;
};

/** Message part with the sources of an answer */
export type SourcesPart = {
  type: 'sources';
  sources: Source[];
};

export interface SourcesLabels {
  /** Accessible name of the list of sources */
  sources: string;
  /** Count on the tile with the sources that do not fit */
  more: (count: number) => string;
  /** Caption under the count on that tile */
  moreCaption: string;
  /** Accessible name of that tile; it starts with the visible `+N more` */
  showMore: (count: number) => string;
  /** Head line of a source list: `3 sources · 12 pages read` */
  summary: (count: number, pagesRead?: number) => string;
  /** Accessible name of a citation chip */
  citation: (sources: { number: number; site: string; title: string }[]) => string;
  /** Count of the other sources on a citation chip in the name display */
  citationMore: (count: number) => string;
  /** Shown when there are no sources */
  empty: string;
  /** Announced while sources load */
  loading: string;
  /** Read after a source link that opens in a new tab */
  newTab: string;
}
