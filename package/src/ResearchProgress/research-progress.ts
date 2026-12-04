import type React from 'react';

export type ResearchStatus = 'running' | 'done' | 'stopped' | 'error';

export type ResearchSourceStatus = 'queued' | 'reading' | 'read' | 'skipped' | 'failed';

export type ResearchSectionStatus = 'queued' | 'writing' | 'done' | 'failed';

export interface ResearchSource {
  /** Stable id; sections cite sources by it */
  id: string;
  /** Title of the page or document */
  title: string;
  /** Site shown under the title, taken from `url` when missing */
  domain?: string;
  /** Address of the source; the source card links to it when it is http or https */
  url?: string;
  /** Where the agent is with this source */
  status: ResearchSourceStatus;
  /** Logo of the site, drawn on a small tile; a globe by default */
  icon?: React.ReactNode;
  /** Passage the agent took from the source, shown in the source card */
  quote?: string;
  /** Words of `quote` to mark */
  highlight?: string | string[];
}

export interface ResearchSection {
  /** Stable id, passed to `onDeeper` */
  id: string;
  /** Heading of the report section */
  title: string;
  /** Where the agent is with this section */
  status: ResearchSectionStatus;
  /** One line about what the section says, shown once it is written */
  summary?: string;
  /** Words written so far */
  words?: number;
  /** Ids of the sources the section cites, in order */
  cites?: string[];
}

export interface ResearchSourceStateLabels {
  queued: string;
  reading: string;
  read: string;
  skipped: string;
  failed: string;
}

export interface ResearchProgressLabels {
  /** Accessible name of the card */
  region: (question?: string) => string;
  /** Head of the source column and accessible name of the source list */
  sources: string;
  /** Head of the report column and accessible name of the section list */
  report: string;
  /** Badge at the head of the source column while a source is being read */
  reading: string;
  /** Header badge of a finished run */
  ready: string;
  /** Header badge of a stopped run */
  stopped: string;
  /** Header badge of a failed run */
  failed: string;
  /** Stop button */
  stop: string;
  /** Button at the end of the footer once the report is ready */
  openReport: string;
  /** Second line of the section being written */
  writing: string;
  /** Second line of a section the run stopped while writing */
  unfinished: string;
  /** Tag of a source the agent skipped */
  skipped: string;
  /** Second line of a section that waits for its sources */
  waiting: string;
  /** Second line of a section that could not be written */
  sectionFailed: string;
  /** Shown while the agent plans, before the first source and section */
  planning: string;
  /** Row of a finished run without sources */
  noSources: string;
  /** Row of a run without sections */
  noSections: string;
  /** Word count of a section */
  words: (count: number) => string;
  /** Count after the cite tiles that do not fit */
  moreCites: (count: number) => string;
  /** Accessible name of the cite tiles */
  cites: (count: number) => string;
  /** Accessible name of the Dig deeper button */
  deeper: (section: string) => string;
  /** Footer: label of the sources counter */
  sourcesStat: string;
  /** Footer: label of the citations counter */
  citationsStat: string;
  /** Footer: label of the words counter */
  wordsStat: string;
  /** Footer: word after the sections counter */
  sectionsStat: string;
  /** Accessible name of the sections counter */
  sectionsProgress: (done: number, total: number) => string;
  /** States of a source, read after its title and site */
  sourceState: ResearchSourceStateLabels;
  /** States of a section, read after its title */
  sectionState: Record<ResearchSectionStatus, string>;
  /** Source card: heading of the sections that cite the source */
  citedIn: string;
  /** Source card: link to the source */
  openSource: string;
  /** Live announcement of the source being read */
  nowReading: (source: string) => string;
  /** Live announcement of the section being written */
  nowWriting: (section: string) => string;
  /** Numbers in the footer and in word counts */
  formatNumber: (value: number) => string;
}

export type ResearchProgressLabelOverrides = Partial<
  Omit<ResearchProgressLabels, 'sourceState' | 'sectionState'>
> & {
  sourceState?: Partial<ResearchSourceStateLabels>;
  sectionState?: Partial<Record<ResearchSectionStatus, string>>;
};

const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value);

export const DEFAULT_RESEARCH_PROGRESS_LABELS: ResearchProgressLabels = {
  region: (question) => (question ? `Deep research: ${question}` : 'Deep research'),
  sources: 'Sources',
  report: 'Report',
  reading: 'Reading',
  ready: 'Ready',
  stopped: 'Stopped',
  failed: 'Failed',
  stop: 'Stop',
  openReport: 'Open report',
  writing: 'Writing…',
  unfinished: 'Not finished',
  skipped: 'Skipped',
  waiting: 'Waiting for sources',
  sectionFailed: 'Could not be written',
  planning: 'Planning the research…',
  noSources: 'No sources were read',
  noSections: 'No sections yet',
  words: (count) => `${formatNumber(count)} ${count === 1 ? 'word' : 'words'}`,
  moreCites: (count) => `+${count}`,
  cites: (count) => `${count} ${count === 1 ? 'citation' : 'citations'}`,
  deeper: (section) => `Dig deeper into ${section}`,
  sourcesStat: 'Sources',
  citationsStat: 'Citations',
  wordsStat: 'Words',
  sectionsStat: 'sections',
  sectionsProgress: (done, total) => `${done} of ${total} sections written`,
  sourceState: {
    queued: 'queued',
    reading: 'reading now',
    read: 'read',
    skipped: 'skipped',
    failed: 'could not be read',
  },
  sectionState: {
    queued: 'waiting',
    writing: 'being written',
    done: 'written',
    failed: 'failed',
  },
  citedIn: 'Cited in',
  openSource: 'Open source',
  nowReading: (source) => `Reading ${source}`,
  nowWriting: (section) => `Writing ${section}`,
  formatNumber,
};

export interface ResearchTotals {
  read: number;
  total: number;
  citations: number;
  words: number;
  done: number;
  sections: number;
}

export function getResearchTotals(
  sources: ResearchSource[],
  sections: ResearchSection[]
): ResearchTotals {
  const counted = sources.filter((source) => source.status !== 'skipped');
  return {
    read: counted.filter((source) => source.status === 'read').length,
    total: counted.length,
    citations: sections.reduce((sum, section) => sum + (section.cites?.length ?? 0), 0),
    words: sections.reduce((sum, section) => sum + Math.max(0, section.words ?? 0), 0),
    done: sections.filter((section) => section.status === 'done').length,
    sections: sections.length,
  };
}

export function getSourceDomain(source: Pick<ResearchSource, 'domain' | 'url'>): string {
  if (source.domain) {
    return source.domain;
  }
  if (!source.url) {
    return '';
  }
  try {
    return new URL(source.url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function getCitingSections(
  sourceId: string,
  sections: ResearchSection[]
): ResearchSection[] {
  return sections.filter((section) => section.cites?.includes(sourceId));
}

export function getActiveIds(
  sources: ResearchSource[],
  sections: ResearchSection[],
  status: ResearchStatus
): { source?: string; section?: string } {
  if (status !== 'running') {
    return {};
  }
  return {
    source: sources.find((source) => source.status === 'reading')?.id,
    section: sections.find((section) => section.status === 'writing')?.id,
  };
}
