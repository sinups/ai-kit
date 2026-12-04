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
} as const satisfies Record<string, AeComponentTokenMeta>;

export const EFFORT_SELECTOR_TOKEN_FILES: AeComponentTokenFiles = {
  EffortSelector: {
    prefix: 'effort-selector-',
    files: ['model-settings/EffortSelector/EffortSelector.module.css'],
  },
};
