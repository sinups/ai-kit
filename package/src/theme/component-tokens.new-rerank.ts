import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_RERANK_COMPONENT_TOKENS = {
  'rerank-list-bar-edge': {
    component: 'RerankList',
    kind: 'color',
    description:
      'Hairline edge of a similarity bar before the reranker scored the chunk, and of a left-out chunk',
  },
  'rerank-list-bar-edge-scored': {
    component: 'RerankList',
    kind: 'color',
    description: 'Hairline edge of a relevance bar of a scored chunk that is not left out',
  },
  'rerank-list-bar-fill': {
    component: 'RerankList',
    kind: 'color',
    description:
      'Fill of a similarity bar before the reranker scored the chunk, and of a left-out chunk',
  },
  'rerank-list-bar-fill-scored': {
    component: 'RerankList',
    kind: 'color',
    description: 'Fill of a relevance bar of a scored chunk that is not left out',
  },
  'rerank-list-bar-height': {
    component: 'RerankList',
    kind: 'length',
    description: 'Height of the score bar of a chunk',
  },
  'rerank-list-bar-radius': {
    component: 'RerankList',
    kind: 'length',
    description: 'Corner radius of the score bar of a chunk',
  },
  'rerank-list-bar-track': {
    component: 'RerankList',
    kind: 'color',
    description: 'Track behind the score bar of a chunk',
  },
  'rerank-list-bar-width': {
    component: 'RerankList',
    kind: 'length',
    description: 'Width of the score bar column',
  },
  'rerank-list-cols-padding': {
    component: 'RerankList',
    kind: 'length',
    description: 'Padding around the line with the chunk count and the score column header',
  },
  'rerank-list-cut-height': {
    component: 'RerankList',
    kind: 'length',
    description: 'Height of the line that cuts off what goes into the prompt',
  },
  'rerank-list-cut-label-padding': {
    component: 'RerankList',
    kind: 'length',
    description: 'Space between the label of the cut line and its two lines',
  },
  'rerank-list-cut-mark-size': {
    component: 'RerankList',
    kind: 'length',
    description: 'Size of the small squares at both ends of the cut label; 0 hides them',
  },
  'rerank-list-cut-mark-width': {
    component: 'RerankList',
    kind: 'length',
    description: 'Border width of the small squares at both ends of the cut label',
  },
  'rerank-list-favicon-size': {
    component: 'RerankList',
    kind: 'length',
    description: 'Size of the source logo inside its tile',
  },
  'rerank-list-gap': {
    component: 'RerankList',
    kind: 'length',
    description: 'Space between the head, the question and the list',
  },
  'rerank-list-head-gap': {
    component: 'RerankList',
    kind: 'length',
    description: 'Space between the reranker mark, its name and the tag',
  },
  'rerank-list-head-padding': {
    component: 'RerankList',
    kind: 'length',
    description: 'Padding around the head with the reranker',
  },
  'rerank-list-dropped-opacity': {
    component: 'RerankList',
    kind: 'number',
    description:
      'Opacity of the logo, bar and move arrow of a chunk the reranker left out; its text keeps full contrast',
  },
  'rerank-list-favicon-bg': {
    component: 'RerankList',
    kind: 'color',
    description: 'Background behind the letter that stands for a source without a logo',
  },
  'rerank-list-kept-bg': {
    component: 'RerankList',
    kind: 'color',
    description: 'Background of a chunk that goes into the prompt',
  },
  'rerank-list-kept-shadow': {
    component: 'RerankList',
    kind: 'shadow',
    description:
      'Shadow of a chunk that goes into the prompt, also kept under the ring of a selected chunk',
  },
  'rerank-list-logo-size': {
    component: 'RerankList',
    kind: 'length',
    description: 'Size of the tile with the source logo of a chunk',
  },
  'rerank-list-model-color': {
    component: 'RerankList',
    kind: 'color',
    description: 'Color of the reranker mark in the head',
  },
  'rerank-list-model-radius': {
    component: 'RerankList',
    kind: 'length',
    description: 'Corner radius of the tile with the reranker mark',
  },
  'rerank-list-model-size': {
    component: 'RerankList',
    kind: 'length',
    description: 'Size of the tile with the reranker mark',
  },
  'rerank-list-move-width': {
    component: 'RerankList',
    kind: 'length',
    description: 'Width of the column that says how many places a chunk moved',
  },
  'rerank-list-name-line-height': {
    component: 'RerankList',
    kind: 'length',
    description: 'Line height of the reranker name in the head',
  },
  'rerank-list-padding': {
    component: 'RerankList',
    kind: 'length',
    description: 'Padding inside the card of the rerank list',
  },
  'rerank-list-panel-bg': {
    component: 'RerankList',
    kind: 'color',
    description: 'Background of the panel that holds the chunks',
  },
  'rerank-list-panel-padding': {
    component: 'RerankList',
    kind: 'length',
    description: 'Padding inside the panel that holds the chunks',
  },
  'rerank-list-panel-radius': {
    component: 'RerankList',
    kind: 'length',
    description: 'Corner radius of the panel that holds the chunks',
  },
  'rerank-list-panel-shadow': {
    component: 'RerankList',
    kind: 'shadow',
    description: 'Edge of the panel that holds the chunks',
  },
  'rerank-list-query-bg': {
    component: 'RerankList',
    kind: 'color',
    description: 'Background of the question line',
  },
  'rerank-list-query-height': {
    component: 'RerankList',
    kind: 'length',
    description: 'Minimum height of the question line',
  },
  'rerank-list-query-padding-x': {
    component: 'RerankList',
    kind: 'length',
    description: 'Side padding of the question line',
  },
  'rerank-list-query-radius': {
    component: 'RerankList',
    kind: 'length',
    description: 'Corner radius of the question line',
  },
  'rerank-list-query-shadow': {
    component: 'RerankList',
    kind: 'shadow',
    description: 'Edge of the question line',
  },
  'rerank-list-rank-width': {
    component: 'RerankList',
    kind: 'length',
    description: 'Width of the rank column',
  },
  'rerank-list-row-gap-x': {
    component: 'RerankList',
    kind: 'length',
    description: 'Space between the columns of a chunk row',
  },
  'rerank-list-row-height': {
    component: 'RerankList',
    kind: 'length',
    description: 'Height of a chunk row; every row keeps it',
  },
  'rerank-list-row-padding-x': {
    component: 'RerankList',
    kind: 'length',
    description: 'Side padding of a chunk row',
  },
  'rerank-list-score-width': {
    component: 'RerankList',
    kind: 'length',
    description: 'Width of the score column',
  },
  'rerank-list-small-size': {
    component: 'RerankList',
    kind: 'length',
    description: 'Font size of the rank, the move, the score, the column headers and the cut label',
  },
  'rerank-list-snippet-size': {
    component: 'RerankList',
    kind: 'length',
    description: 'Font size of the one-line snippet under a chunk title',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_RERANK_TOKEN_FILES: AeComponentTokenFiles = {
  RerankList: {
    prefix: 'rerank-list-',
    files: ['RerankList/RerankList.module.css', 'RerankList/RerankList.tsx'],
  },
};
