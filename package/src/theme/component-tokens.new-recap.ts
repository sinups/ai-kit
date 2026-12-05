import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_RECAP_COMPONENT_TOKENS = {
  'run-recap-action-color': {
    component: 'RunRecap',
    kind: 'color',
    description:
      'Text colour of the main action of a card (Approve, Merge, Retry); the button colour on its fill',
  },
  'run-recap-action-fill': {
    component: 'RunRecap',
    kind: 'color',
    description:
      'Fill laid over the main action of a card; transparent leaves the raised default button',
  },
  'run-recap-action-fill-hover': {
    component: 'RunRecap',
    kind: 'color',
    description:
      'Fill of the main action of a card under the pointer; transparent leaves the default hover',
  },
  'run-recap-away-color': {
    component: 'RunRecap',
    kind: 'color',
    description: 'Text colour of the chip with the time away next to Since 6:40 PM',
  },
  'run-recap-board-offset': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Space between the time labels under the chart and the three lanes of the recap',
  },
  'run-recap-card-bg': {
    component: 'RunRecap',
    kind: 'color',
    description: 'Background of an event card inside a lane of the recap',
  },
  'run-recap-card-hot-shadow': {
    component: 'RunRecap',
    kind: 'shadow',
    description: 'Shadow of the event card that is pointed at, focused or lit from the chart',
  },
  'run-recap-card-hot-tint': {
    component: 'RunRecap',
    kind: 'color',
    description: 'Tint laid over the event card that is pointed at, focused or lit from the chart',
  },
  'run-recap-card-padding': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Padding of an event card in the recap',
  },
  'run-recap-cards-gap': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Space between the event cards of one lane',
  },
  'run-recap-chart-height': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Height of the line chart of the night with one peak per event',
  },
  'run-recap-chart-offset': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Space between the heading of the recap and its chart, empty line or load error',
  },
  'run-recap-dot-size': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Size of the dot on the peak of every event in the chart',
  },
  'run-recap-grid-display': {
    component: 'RunRecap',
    kind: 'other',
    description: 'Display of the faint grid and frame behind the chart, none hides them',
  },
  'run-recap-lane-bg': {
    component: 'RunRecap',
    kind: 'color',
    description: 'Background of the well that holds the cards of one lane',
  },
  'run-recap-lane-head-height': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Height of the lane heading with its mark, name and count',
  },
  'run-recap-lane-head-padding': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Padding of the lane heading with its mark, name and count',
  },
  'run-recap-lane-padding': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Padding of the well around the heading and the cards of one lane',
  },
  'run-recap-lane-radius': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Corner radius of the well that holds one lane',
  },
  'run-recap-lane-shadow': {
    component: 'RunRecap',
    kind: 'shadow',
    description: 'Edge of the well that holds the cards of one lane',
  },
  'run-recap-line-color': {
    component: 'RunRecap',
    kind: 'color',
    description: 'Colour of the line of the chart of the night',
  },
  'run-recap-padding': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Padding of the recap card around its heading, chart and lanes',
  },
  'run-recap-radius': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Corner radius of the recap card',
  },
  'run-recap-title-font-size': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Text size of the recap heading, While you were away',
  },
  'run-recap-title-line-height': {
    component: 'RunRecap',
    kind: 'length',
    description: 'Line height of the recap heading, While you were away',
  },
  'run-recap-tile-resolved-bg': {
    component: 'RunRecap',
    kind: 'color',
    description:
      'Background of the mark tile of a card the user has approved or retried, behind the green check',
  },
  'run-recap-tile-resolved-shadow': {
    component: 'RunRecap',
    kind: 'shadow',
    description: 'Shadow of the mark tile of a card the user has approved or retried',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_RECAP_TOKEN_FILES: AeComponentTokenFiles = {
  RunRecap: {
    prefix: 'run-recap-',
    files: ['RunRecap/RunRecap.module.css', 'RunRecap/RunRecap.tsx'],
  },
};
