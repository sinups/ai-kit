import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const boundary = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'CompactBoundary', kind, description }) satisfies AeComponentTokenMeta;

export const COMPACT_BOUNDARY_COMPONENT_TOKENS = {
  'compact-boundary-label-line-height': boundary(
    'length',
    'Line height of the label and token change of the compaction divider'
  ),
  'compact-boundary-tokens-color': boundary(
    'color',
    'Color of the token change next to the label of the compaction divider'
  ),
  'compact-boundary-tokens-weight': boundary(
    'number',
    'Font weight of the token change next to the label of the compaction divider'
  ),
  'compact-boundary-chevron-color': boundary(
    'color',
    'Color of the chevron that shows or hides the summary of the compaction divider'
  ),
  'compact-boundary-summary-color': boundary(
    'color',
    'Text color of the summary under the compaction divider'
  ),
  'compact-boundary-summary-padding': boundary(
    'length',
    'Padding around the summary under the compaction divider'
  ),
  'compact-boundary-summary-radius': boundary(
    'length',
    'Corner radius of the surface behind the summary under the compaction divider'
  ),
  'compact-boundary-summary-bg': boundary(
    'color',
    'Background of the surface behind the summary under the compaction divider'
  ),
  'compact-boundary-summary-shadow': boundary(
    'shadow',
    'Edge of the surface behind the summary under the compaction divider'
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const COMPACT_BOUNDARY_TOKEN_FILES: AeComponentTokenFiles = {
  CompactBoundary: {
    prefix: 'compact-boundary-',
    files: ['CompactBoundary/CompactBoundary.module.css'],
    shared: ['markdown-text-color'],
  },
};
