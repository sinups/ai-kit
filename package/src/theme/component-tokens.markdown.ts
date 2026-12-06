import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const MARKDOWN_COMPONENT_TOKENS = {
  'markdown-text-color': {
    component: 'Markdown',
    kind: 'color',
    description: 'Color of paragraphs and list items in rendered Markdown',
  },
  'markdown-line-height': {
    component: 'Markdown',
    kind: 'other',
    description: 'Line height of a paragraph in rendered Markdown, a number or a length',
  },
  'markdown-block-gap': {
    component: 'Markdown',
    kind: 'length',
    description: 'Space under a paragraph, a list and a quote in rendered Markdown',
  },
  'markdown-th-bg': {
    component: 'Markdown',
    kind: 'color',
    description: 'Background of the header row of a table',
  },
  'markdown-th-color': {
    component: 'Markdown',
    kind: 'color',
    description: 'Text color of the header row of a table',
  },
  'markdown-th-font-size': {
    component: 'Markdown',
    kind: 'length',
    description: 'Font size of the header row of a table',
  },
  'markdown-th-line-height': {
    component: 'Markdown',
    kind: 'length',
    description: 'Line height of the header row of a table',
  },
  'markdown-cell-padding': {
    component: 'Markdown',
    kind: 'other',
    description: 'Padding of a table cell, header cells included',
  },
  'markdown-cell-line-height': {
    component: 'Markdown',
    kind: 'length',
    description: 'Line height of a table body cell',
  },
  'markdown-h1-font-size': {
    component: 'Markdown',
    kind: 'length',
    description: 'Font size of a first-level heading in rendered Markdown',
  },
  'markdown-h2-font-size': {
    component: 'Markdown',
    kind: 'length',
    description: 'Font size of a second-level heading in rendered Markdown',
  },
  'markdown-h3-font-size': {
    component: 'Markdown',
    kind: 'length',
    description: 'Font size of a third-level heading in rendered Markdown',
  },
  'markdown-heading-font-weight': {
    component: 'Markdown',
    kind: 'number',
    description: 'Font weight of first- to third-level headings in rendered Markdown',
  },
  'markdown-strong-weight': {
    component: 'Markdown',
    kind: 'number',
    description: 'Font weight of bold text in rendered Markdown',
  },
  'markdown-link-color': {
    component: 'Markdown',
    kind: 'color',
    description: 'Color of a link in rendered Markdown',
  },
  'markdown-link-decoration': {
    component: 'Markdown',
    kind: 'other',
    description: 'Text decoration line of a link at rest, none or underline',
  },
  'markdown-link-decoration-color': {
    component: 'Markdown',
    kind: 'color',
    description: 'Color of the underline of a link at rest; on hover it takes the link color',
  },
  'markdown-caret-color': {
    component: 'Markdown',
    kind: 'color',
    description: 'Color of the caret after the growing text of a streamed answer',
  },
  'markdown-caret-height': {
    component: 'Markdown',
    kind: 'length',
    description: 'Height of the caret after the growing text of a streamed answer',
  },
  'markdown-caret-radius': {
    component: 'Markdown',
    kind: 'length',
    description: 'Corner radius of the caret after the growing text of a streamed answer',
  },
  'markdown-caret-shadow': {
    component: 'Markdown',
    kind: 'shadow',
    description: 'Glow around the caret after the growing text of a streamed answer',
  },
  'markdown-caret-motion': {
    component: 'Markdown',
    kind: 'other',
    description: 'Animation shorthand of the caret: keyframes name, duration, easing and repeat',
  },
  'markdown-fresh-motion': {
    component: 'Markdown',
    kind: 'other',
    description: 'Animation shorthand that brings in the words a streamed answer has just received',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

const MARKDOWN_CODE_PANEL = [
  'code-block-margin',
  'code-block-border',
  'code-block-shadow',
  'code-block-radius',
  'code-block-surface',
  'code-block-header-height',
  'code-block-header-padding',
  'code-block-header-bg',
  'code-block-header-shadow',
  'code-block-label-font-size',
  'code-block-body-padding',
];

export const MARKDOWN_TOKEN_FILES: AeComponentTokenFiles = {
  Markdown: {
    prefix: 'markdown-',
    files: ['Markdown/Markdown.module.css'],
    shared: MARKDOWN_CODE_PANEL,
  },
};
