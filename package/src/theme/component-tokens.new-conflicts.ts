import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_CONFLICTS_COMPONENT_TOKENS = {
  'conflict-matrix-body-bg': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Background under the matrix and the ways, below the header of a conflict matrix',
  },
  'conflict-matrix-header-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Height of the header with the title and the status or Merge button of a conflict matrix',
  },
  'conflict-matrix-header-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Padding of the header row of a conflict matrix',
  },
  'conflict-matrix-header-gap': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Gap between the radar glyph, the title and the status in the header of a conflict matrix',
  },
  'conflict-matrix-icon-color': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Colour of the radar glyph in front of the title of a conflict matrix',
  },
  'conflict-matrix-title-font-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Font size of the title of a conflict matrix',
  },
  'conflict-matrix-title-line-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Line height of the title of a conflict matrix',
  },
  'conflict-matrix-title-color': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Colour of the title of a conflict matrix',
  },
  'conflict-matrix-status-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Height of the status pill that stands in for Merge until it can be used of a conflict matrix',
  },
  'conflict-matrix-status-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Padding of the status pill of a conflict matrix',
  },
  'conflict-matrix-status-radius': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Corner radius of the status pill of a conflict matrix',
  },
  'conflict-matrix-status-shadow': {
    component: 'ConflictMatrix',
    kind: 'shadow',
    description: 'Ring that draws the edge of the status pill of a conflict matrix',
  },
  'conflict-matrix-head-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Height of the head row with the legend and the agent columns of a conflict matrix',
  },
  'conflict-matrix-row-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Height of a file row of a conflict matrix',
  },
  'conflict-matrix-file-width': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Width of the file column on containers wider than 440px of a conflict matrix',
  },
  'conflict-matrix-file-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Padding of the file column, the legend and the placeholder rows of a conflict matrix',
  },
  'conflict-matrix-file-gap': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Gap between the state dot and the path in a file row of a conflict matrix',
  },
  'conflict-matrix-file-font-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Font size of the file paths of a conflict matrix',
  },
  'conflict-matrix-file-line-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Line height of the file paths of a conflict matrix',
  },
  'conflict-matrix-grid-color': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Colour of the lines between rows and columns of the matrix of a conflict matrix',
  },
  'conflict-matrix-tile-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Size of the agent tile in the column heads, the ways and the hover card of a conflict matrix',
  },
  'conflict-matrix-tile-radius': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Corner radius of the agent tile of a conflict matrix',
  },
  'conflict-matrix-tile-icon-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Size of the model logo inside the agent tile of a conflict matrix',
  },
  'conflict-matrix-mark-width': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Width of the bar that marks a changed, conflicting or kept file in a cell of a conflict matrix',
  },
  'conflict-matrix-mark-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Height of the bar in a cell of a conflict matrix',
  },
  'conflict-matrix-mark-radius': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Corner radius of the bar in a cell and of the legend swatches of a conflict matrix',
  },
  'conflict-matrix-mark-fill': {
    component: 'ConflictMatrix',
    kind: 'other',
    description:
      'Share of the state colour in the fill of a bar, a percentage of a conflict matrix',
  },
  'conflict-matrix-mark-ring': {
    component: 'ConflictMatrix',
    kind: 'other',
    description:
      'Share of the state colour in the hairline ring of a bar, a percentage of a conflict matrix',
  },
  'conflict-matrix-conflict-row-bg': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Background of the open conflict whose ways are shown of a conflict matrix',
  },
  'conflict-matrix-active-row-bg': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Background of the settled conflict whose ways are shown of a conflict matrix',
  },
  'conflict-matrix-card-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Padding inside the hover card of an agent, added to the dropdown padding of a conflict matrix',
  },
  'conflict-matrix-tip-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Padding inside the hover card of a cell, added to the dropdown padding of a conflict matrix',
  },
  'conflict-matrix-pick-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Padding around the heading and the ways of a conflict of a conflict matrix',
  },
  'conflict-matrix-pick-title-font-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Font size of Pick a way and Settled of a conflict matrix',
  },
  'conflict-matrix-pick-title-line-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Line height of Pick a way and Settled of a conflict matrix',
  },
  'conflict-matrix-ways-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Padding around the grid of ways of a conflict matrix',
  },
  'conflict-matrix-way-padding': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Padding inside one way of a conflict matrix',
  },
  'conflict-matrix-way-gap': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Gap between the agent line and the sentence of a way of a conflict matrix',
  },
  'conflict-matrix-way-radius': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Corner radius of one way of a conflict matrix',
  },
  'conflict-matrix-way-name-font-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Font size of the agent name in a way of a conflict matrix',
  },
  'conflict-matrix-way-name-line-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Line height of the agent name in a way of a conflict matrix',
  },
  'conflict-matrix-way-summary-line-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Line height of the sentence of a way of a conflict matrix',
  },
  'conflict-matrix-calm-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Least height of the line shown while there is nothing to settle, so the card keeps its size of a conflict matrix',
  },
  'conflict-matrix-calm-font-size': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Font size of the line shown while there is nothing to settle of a conflict matrix',
  },
  'conflict-matrix-calm-line-height': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Line height of the line shown while there is nothing to settle of a conflict matrix',
  },
  'conflict-matrix-row-stripe-bg': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Background of every other file row, the zebra of a conflict matrix',
  },
  'conflict-matrix-tile-shadow': {
    component: 'ConflictMatrix',
    kind: 'shadow',
    description:
      'Ring and shadow of the agent tiles in the column heads and the ways of a conflict matrix',
  },
  'conflict-matrix-mark-ring-width': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Width of the ring around a bar of a conflict matrix',
  },
  'conflict-matrix-dropped-fill': {
    component: 'ConflictMatrix',
    kind: 'other',
    description:
      'Share of the text colour in the fill of the short bar of an edit that was not kept, a percentage of a conflict matrix',
  },
  'conflict-matrix-dropped-ring': {
    component: 'ConflictMatrix',
    kind: 'other',
    description:
      'Share of the text colour in the ring of the short bar of an edit that was not kept, a percentage of a conflict matrix',
  },
  'conflict-matrix-dropped-tile-opacity': {
    component: 'ConflictMatrix',
    kind: 'number',
    description: 'Opacity of the agent tile in a way that was not kept of a conflict matrix',
  },
  'conflict-matrix-way-bg': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Background of a way that is not kept of a conflict matrix',
  },
  'conflict-matrix-way-shadow': {
    component: 'ConflictMatrix',
    kind: 'shadow',
    description: 'Ring and shadow of a way that is not kept of a conflict matrix',
  },
  'conflict-matrix-way-hover-shadow': {
    component: 'ConflictMatrix',
    kind: 'shadow',
    description: 'Ring and shadow of a way under the pointer of a conflict matrix',
  },
  'conflict-matrix-way-checked-border': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Border colour of the kept way of a conflict matrix',
  },
  'conflict-matrix-way-checked-bg': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Background of the kept way of a conflict matrix',
  },
  'conflict-matrix-way-checked-shadow': {
    component: 'ConflictMatrix',
    kind: 'shadow',
    description: 'Ring and shadow of the kept way of a conflict matrix',
  },
  'conflict-matrix-kept-summary-color': {
    component: 'ConflictMatrix',
    kind: 'color',
    description: 'Colour of the sentence of the kept way of a conflict matrix',
  },
  'conflict-matrix-narrow-agent-width': {
    component: 'ConflictMatrix',
    kind: 'length',
    description:
      'Width of an agent column when the matrix is 440px wide or less of a conflict matrix',
  },
  'conflict-matrix-narrow-mark-width': {
    component: 'ConflictMatrix',
    kind: 'length',
    description: 'Width of a bar when the matrix is 440px wide or less of a conflict matrix',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_CONFLICTS_TOKEN_FILES: AeComponentTokenFiles = {
  ConflictMatrix: {
    prefix: 'conflict-matrix-',
    files: ['ConflictMatrix/ConflictMatrix.module.css', 'ConflictMatrix/ConflictMatrix.tsx'],
  },
};
