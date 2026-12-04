import { formatCount } from '../utils/format-count';
import type { SourcesLabels } from './types';

export const DEFAULT_SOURCES_LABELS: SourcesLabels = {
  sources: 'Sources',
  more: (count) => `+${count}`,
  moreCaption: 'more',
  showMore: (count) => `+${count} more ${count === 1 ? 'source' : 'sources'}`,
  summary: (count, pagesRead) =>
    pagesRead === undefined
      ? formatCount(count, 'source', 'sources')
      : `${formatCount(count, 'source', 'sources')} · ${formatCount(pagesRead, 'page', 'pages')} read`,
  citation: (sources) =>
    sources.map((source) => `Source ${source.number}: ${source.site} – ${source.title}`).join(', '),
  citationMore: (count) => `+${count}`,
  empty: 'No sources',
  loading: 'Loading sources',
  newTab: 'opens in a new tab',
};

export function resolveSourcesLabels(labels?: Partial<SourcesLabels>): SourcesLabels {
  return labels ? { ...DEFAULT_SOURCES_LABELS, ...labels } : DEFAULT_SOURCES_LABELS;
}
