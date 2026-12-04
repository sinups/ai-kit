import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_SOURCES_COMPONENT_TOKENS = {
  'source-list-card-bg': {
    component: 'SourceList',
    kind: 'color',
    description: 'Background of a source card in a source list',
  },
  'source-list-card-radius': {
    component: 'SourceList',
    kind: 'length',
    description: 'Corner radius of a source card and of the +N tile in a source list',
  },
  'source-list-card-padding': {
    component: 'SourceList',
    kind: 'length',
    description: 'Padding of a source card and of the +N tile in a source list',
  },
  'source-list-card-active-bg': {
    component: 'SourceList',
    kind: 'color',
    description: 'Background of a source card that is pointed at or lit by its citation',
  },
  'source-list-card-active-shadow': {
    component: 'SourceList',
    kind: 'shadow',
    description: 'Shadow of a source card that is pointed at or lit by its citation',
  },
  'source-list-number-color': {
    component: 'SourceList',
    kind: 'color',
    description: 'Color of the number in the corner of a source card',
  },
  'source-list-number-font-size': {
    component: 'SourceList',
    kind: 'length',
    description: 'Text size of the number in the corner of a source card',
  },
  'source-list-number-active-color': {
    component: 'SourceList',
    kind: 'color',
    description: 'Color of the number of a source card that is pointed at or lit by its citation',
  },
  'source-list-number-letter-spacing': {
    component: 'SourceList',
    kind: 'length',
    description: 'Letter spacing of the number in the corner of a source card',
  },
  'source-list-tile-width': {
    component: 'SourceList',
    kind: 'length',
    description: 'Width of the +N tile that holds the sources which do not fit the row',
  },
  'source-list-chip-height': {
    component: 'SourceList',
    kind: 'length',
    description: 'Height of a source chip in the chips layout',
  },
  'source-list-chip-border': {
    component: 'SourceList',
    kind: 'color',
    description: 'Border color of a source chip in the chips layout',
  },
  'source-list-chip-shadow': {
    component: 'SourceList',
    kind: 'shadow',
    description: 'Inset edge of a source chip in the chips layout',
  },
  'source-list-chip-radius': {
    component: 'SourceList',
    kind: 'length',
    description: 'Corner radius of a source chip in the chips layout',
  },
  'source-list-chip-active-bg': {
    component: 'SourceList',
    kind: 'color',
    description: 'Background of a source chip that is pointed at or lit by its citation',
  },
  'source-list-chip-more-caption-display': {
    component: 'SourceList',
    kind: 'other',
    description: 'Display of the word "more" after +N in the chips layout; none leaves only +N',
  },
  'source-list-dim-opacity': {
    component: 'SourceList',
    kind: 'number',
    description: 'Opacity of the favicon of a source that is not lit while another one is',
  },
  'source-list-summary-overlap': {
    component: 'SourceList',
    kind: 'length',
    description: 'Space between the icons of the summary head; a negative value stacks them',
  },
  'source-list-summary-ring': {
    component: 'SourceList',
    kind: 'length',
    description: 'Width of the surface ring that separates stacked icons in the summary head',
  },
  'citation-chip-bg': {
    component: 'CitationChip',
    kind: 'color',
    description: 'Background of an inline citation chip at rest',
  },
  'citation-chip-shadow': {
    component: 'CitationChip',
    kind: 'shadow',
    description: 'Inset edge of an inline citation chip',
  },
  'citation-chip-radius': {
    component: 'CitationChip',
    kind: 'length',
    description: 'Corner radius of an inline citation chip',
  },
  'citation-chip-number-size': {
    component: 'CitationChip',
    kind: 'length',
    description: 'Height and minimum width of a numbered citation marker',
  },
  'citation-chip-number-font-size': {
    component: 'CitationChip',
    kind: 'length',
    description: 'Text size of the number in a numbered citation marker',
  },
  'citation-chip-number-color': {
    component: 'CitationChip',
    kind: 'color',
    description: 'Color of the source number in a citation preview',
  },
  'citation-chip-dim-bg': {
    component: 'CitationChip',
    kind: 'color',
    description: 'Background of a citation chip whose sources are not lit while another source is',
  },
  'cited-text-gap': {
    component: 'CitedText',
    kind: 'length',
    description: 'Space between the cited answer, its head line and its source cards',
  },
  'cited-text-line-height': {
    component: 'CitedText',
    kind: 'length',
    description: 'Line height of the text of a cited answer',
  },
  'cited-text-tint': {
    component: 'CitedText',
    kind: 'color',
    description: 'Tint behind a sentence whose citation or source is pointed at',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_SOURCES_TOKEN_FILES: AeComponentTokenFiles = {
  SourceList: {
    prefix: 'source-list-',
    files: ['sources/SourceList/SourceList.module.css', 'sources/SourceList/SourceList.tsx'],
  },
  CitationChip: {
    prefix: 'citation-chip-',
    files: [
      'sources/CitationChip/CitationChip.module.css',
      'sources/CitationChip/CitationChip.tsx',
      'sources/CitationChip/SourcePreviewList.tsx',
    ],
  },
  CitedText: {
    prefix: 'cited-text-',
    files: ['sources/CitedText/CitedText.module.css', 'sources/CitedText/CitedText.tsx'],
  },
};
