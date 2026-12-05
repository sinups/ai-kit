import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_FAN_OUT_COMPONENT_TOKENS = {
  'fan-out-grid-cell-gap': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Space between the cells of a fan-out grid',
  },
  'fan-out-grid-cell-gap-narrow': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Space between the cells of a fan-out grid narrower than 520px',
  },
  'fan-out-grid-cell-radius': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Corner radius of a cell of a fan-out grid; the legend swatches follow it',
  },
  'fan-out-grid-cell-size': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Width and height of a cell of a fan-out grid',
  },
  'fan-out-grid-cell-size-narrow': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Width and height of a cell of a fan-out grid narrower than 520px',
  },
  'fan-out-grid-details-padding': {
    component: 'FanOutGrid',
    kind: 'length',
    description:
      'Padding inside the details window of a cell, added to the padding of the dropdown',
  },
  'fan-out-grid-dim-opacity': {
    component: 'FanOutGrid',
    kind: 'number',
    description: 'Opacity of the cells the legend filter leaves out',
  },
  'fan-out-grid-foot-pull': {
    component: 'FanOutGrid',
    kind: 'length',
    description:
      'How far the legend keys and Retry failed reach into the space above and below them, so the legend row is shorter than its keys; 0 on touch screens',
  },
  'fan-out-grid-header-gap': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Space between the header of a fan-out grid and its panel',
  },
  'fan-out-grid-mark-color': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Color of the mark before the title of a fan-out grid',
  },
  'fan-out-grid-panel-gap': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Space between the cells and the legend of a fan-out grid',
  },
  'fan-out-grid-panel-padding': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Padding of the panel that holds the cells and the legend',
  },
  'fan-out-grid-panel-padding-narrow': {
    component: 'FanOutGrid',
    kind: 'length',
    description: 'Padding of the panel of a fan-out grid narrower than 520px',
  },
  'fan-out-grid-summary-gap': {
    component: 'FanOutGrid',
    kind: 'length',
    description:
      'Space between the progress, the cost and the time in the header of a fan-out grid',
  },
  'fan-out-grid-shine': {
    component: 'FanOutGrid',
    kind: 'color',
    description:
      'Color of the light that sweeps across a running cell, weaker in dark so the stripes do not glare',
  },
  'fan-out-grid-queued-bg': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Fill of a queued cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-queued-edge': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Hairline edge of a queued cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-running-bg': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Fill of a running cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-running-edge': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Hairline edge of a running cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-retrying-bg': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Fill of a retrying cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-retrying-edge': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Hairline edge of a retrying cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-completed-bg': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Fill of a completed cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-completed-edge': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Hairline edge of a completed cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-failed-bg': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Fill of a failed cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-failed-edge': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Hairline edge of a failed cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-cancelled-bg': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Fill of a cancelled cell and its legend swatch in a fan-out grid',
  },
  'fan-out-grid-cancelled-edge': {
    component: 'FanOutGrid',
    kind: 'color',
    description: 'Hairline edge of a cancelled cell and its legend swatch in a fan-out grid',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_FAN_OUT_TOKEN_FILES: AeComponentTokenFiles = {
  FanOutGrid: {
    prefix: 'fan-out-grid-',
    files: ['FanOutGrid/FanOutGrid.module.css', 'FanOutGrid/FanOutGrid.tsx'],
  },
};
