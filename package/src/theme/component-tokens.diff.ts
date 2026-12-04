import type { AeComponentTokenMeta } from './component-tokens';

export const DIFF_COMPONENT_TOKENS = {
  'diff-file-view-path-font': {
    component: 'DiffFileView',
    kind: 'font',
    description: 'Font of the file path in the header of a file diff',
  },
  'diff-file-view-path-font-size': {
    component: 'DiffFileView',
    kind: 'length',
    description: 'Text size of the file path in the header of a file diff',
  },
  'diff-stats-bar-gap': {
    component: 'DiffStats',
    kind: 'length',
    description: 'Space between the added and the removed part of the bar of line counts',
  },
  'diff-stats-bar-height': {
    component: 'DiffStats',
    kind: 'length',
    description: 'Height of the bar of line counts',
  },
  'diff-stats-bar-radius': {
    component: 'DiffStats',
    kind: 'length',
    description: 'Corner radius of the whole bar of line counts',
  },
  'diff-stats-count-font': {
    component: 'DiffStats',
    kind: 'font',
    description: 'Font of the added and removed line counts',
  },
  'diff-stats-count-font-weight': {
    component: 'DiffStats',
    kind: 'number',
    description: 'Font weight of the added and removed line counts',
  },
  'diff-stats-segment-radius': {
    component: 'DiffStats',
    kind: 'length',
    description: 'Corner radius of the added and the removed part of the bar of line counts',
  },
  'diff-stats-zero-color': {
    component: 'DiffStats',
    kind: 'color',
    description: 'Color of a line count that is zero',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;
