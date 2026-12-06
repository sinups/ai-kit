import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const EFFORT_SELECTOR_COMPONENT_TOKENS = {
  'effort-selector-control-width': {
    component: 'EffortSelector',
    kind: 'other',
    description:
      'Width of the segmented levels: `auto` stretches them across the component, `fit-content` sizes them by their labels',
  },
  'effort-selector-segment-flex': {
    component: 'EffortSelector',
    kind: 'other',
    description:
      'Flex of each level in the segmented control: `1` makes equal columns, `0 0 auto` sizes each level by its label',
  },
  'effort-selector-menu-width': {
    component: 'EffortSelector',
    kind: 'other',
    description:
      'Width of the inline menu, `260px` by default; `max-content` keeps each level description on one line, capped by the viewport',
  },
  'effort-selector-description-gap': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Space between the levels and the description of the selected level',
  },
  'effort-selector-description-line-height': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Line height of the description of the selected level',
  },
  'effort-selector-section-gap': {
    component: 'EffortSelector',
    kind: 'length',
    description:
      'Space between the levels with their description and the Extended thinking switch, `--ae-space-md` by default',
  },
  'effort-selector-trigger-height': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Height of the inline effort button in a composer toolbar',
  },
  'effort-selector-trigger-padding-x': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Inline padding of the inline effort button',
  },
  'effort-selector-trigger-radius': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Corner radius of the inline effort button',
  },
  'effort-selector-trigger-font-size': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Text size of the inline effort button',
  },
  'effort-selector-trigger-font-weight': {
    component: 'EffortSelector',
    kind: 'other',
    description: 'Text weight of the inline effort button, `500` by default',
  },
  'effort-selector-trigger-line-height': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Line height of the inline effort button',
  },
  'effort-selector-trigger-text-display': {
    component: 'EffortSelector',
    kind: 'other',
    description:
      'Display of the level name in the inline effort button; `none` leaves the icon and the chevron, as InputBar does below 36em',
  },
  'effort-selector-chevron-size': {
    component: 'EffortSelector',
    kind: 'length',
    description: 'Width and height of the chevron of the inline effort button',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const EFFORT_SELECTOR_TOKEN_FILES: AeComponentTokenFiles = {
  EffortSelector: {
    prefix: 'effort-selector-',
    files: ['model-settings/EffortSelector/EffortSelector.module.css'],
  },
};
