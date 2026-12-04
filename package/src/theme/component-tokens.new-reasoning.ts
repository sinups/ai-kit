import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_REASONING_COMPONENT_TOKENS = {
  'reasoning-summary-block-padding': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Padding of each section of a reasoning summary card',
  },
  'reasoning-summary-block-gap': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Space between the header, the bar and the kinds of a reasoning summary',
  },
  'reasoning-summary-title-font-size': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Font size of the header and the total time of a reasoning summary',
  },
  'reasoning-summary-title-line-height': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Line height of the header and the total time of a reasoning summary',
  },
  'reasoning-summary-bar-height': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Height of the bar with one segment per step of a reasoning summary',
  },
  'reasoning-summary-rest-bg': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Track at the end of the bar that shows the time likely left while it reasons',
  },
  'reasoning-summary-swatch-display': {
    component: 'ReasoningSummary',
    kind: 'other',
    description: 'Display of the small colour square in front of a kind of step',
  },
  'reasoning-summary-kind-icon-display': {
    component: 'ReasoningSummary',
    kind: 'other',
    description: 'Display of the tinted icon tile in front of a kind of step',
  },
  'reasoning-summary-models-padding': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Padding of the list of models in a reasoning summary',
  },
  'reasoning-summary-model-height': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Minimum height of a model row in a reasoning summary',
  },
  'reasoning-summary-effort-off': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of the unlit bars of the effort meter of a model',
  },
  'reasoning-summary-footer-padding': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Padding of the footer with the sources and the Steps toggle',
  },
  'reasoning-summary-stack-offset': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Offset between the stacked source logos in the footer, negative to overlap',
  },
  'reasoning-summary-list-padding': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Padding of the Sources and Steps lists under the footer',
  },
  'reasoning-summary-row-height': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Minimum height of a row in the Sources and Steps lists',
  },
  'reasoning-summary-details-indent': {
    component: 'ReasoningSummary',
    kind: 'length',
    description: 'Start padding of the details under a model row, so they line up under its name',
  },
  'reasoning-summary-mark-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of the mark in front of the header of a finished reasoning summary',
  },
  'reasoning-summary-search-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of search steps in the bar, the kinds and the lists',
  },
  'reasoning-summary-read-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of read steps in the bar, the kinds and the lists',
  },
  'reasoning-summary-analyze-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of analyze steps in the bar, the kinds and the lists',
  },
  'reasoning-summary-plan-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of plan steps in the bar, the kinds and the lists',
  },
  'reasoning-summary-code-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of code steps in the bar, the kinds and the lists',
  },
  'reasoning-summary-test-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of test steps in the bar, the kinds and the lists',
  },
  'reasoning-summary-other-color': {
    component: 'ReasoningSummary',
    kind: 'color',
    description: 'Colour of steps of a kind without a colour of its own',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_REASONING_TOKEN_FILES: AeComponentTokenFiles = {
  ReasoningSummary: {
    prefix: 'reasoning-summary-',
    files: [
      'ReasoningSummary/ReasoningSummary.module.css',
      'ReasoningSummary/ReasoningSummary.tsx',
    ],
  },
};
