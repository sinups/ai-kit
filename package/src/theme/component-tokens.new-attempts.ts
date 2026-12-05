import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_ATTEMPTS_COMPONENT_TOKENS = {
  'parallel-attempts-header-gap': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Space between the header and the attempt cards of parallel attempts',
  },
  'parallel-attempts-mark-color': {
    component: 'ParallelAttempts',
    kind: 'color',
    description: 'Color of the icon before the title of parallel attempts',
  },
  'parallel-attempts-title-font-size': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Text size of the title, the task and the header row of parallel attempts',
  },
  'parallel-attempts-title-line-height': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Line height of the header row of parallel attempts',
  },
  'parallel-attempts-title-color': {
    component: 'ParallelAttempts',
    kind: 'color',
    description: 'Text color of the title of parallel attempts',
  },
  'parallel-attempts-row-gap': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Space between the attempt cards',
  },
  'parallel-attempts-row-padding': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Padding of an attempt card',
  },
  'parallel-attempts-narrow-row-padding': {
    component: 'ParallelAttempts',
    kind: 'length',
    description:
      'Padding of an attempt card when the bar sits under the name, below 560px of width',
  },
  'parallel-attempts-column-gap': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Space between the model tile, the name, the bar and the score of an attempt card',
  },
  'parallel-attempts-icon-size': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Size of the tile with the model logo of an attempt card',
  },
  'parallel-attempts-icon-radius': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Corner radius of the tile with the model logo of an attempt card',
  },
  'parallel-attempts-line-height': {
    component: 'ParallelAttempts',
    kind: 'length',
    description:
      'Line height of the step or outcome line and of the time and cost of an attempt card',
  },
  'parallel-attempts-end-width': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Width of the column with the score, the time and cost and Use this one',
  },
  'parallel-attempts-step-color': {
    component: 'ParallelAttempts',
    kind: 'color',
    description: 'Text color of the live step line of a running attempt',
  },
  'parallel-attempts-bar-size': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Height of the bar of an attempt card',
  },
  'parallel-attempts-bar-radius': {
    component: 'ParallelAttempts',
    kind: 'length',
    description: 'Corner radius of the bar of an attempt card',
  },
  'parallel-attempts-fill-strength': {
    component: 'ParallelAttempts',
    kind: 'other',
    description: 'Share of the status color in the bar fill, as a percentage; 100% is a solid fill',
  },
  'parallel-attempts-fill-ring': {
    component: 'ParallelAttempts',
    kind: 'other',
    description:
      'Share of the status color in the hairline ring around the bar fill, as a percentage; 0% hides it',
  },
  'parallel-attempts-picked-fill-strength': {
    component: 'ParallelAttempts',
    kind: 'other',
    description: 'Share of the status color in the bar fill of the attempt in use, as a percentage',
  },
  'parallel-attempts-picked-fill-ring': {
    component: 'ParallelAttempts',
    kind: 'other',
    description:
      'Share of the status color in the ring around the bar fill of the attempt in use, as a percentage',
  },
  'parallel-attempts-picked-border': {
    component: 'ParallelAttempts',
    kind: 'color',
    description: 'Border color of the card of the attempt in use',
  },
  'parallel-attempts-picked-bg': {
    component: 'ParallelAttempts',
    kind: 'color',
    description: 'Tint laid over the card of the attempt in use',
  },
  'parallel-attempts-picked-shadow': {
    component: 'ParallelAttempts',
    kind: 'shadow',
    description: 'Shadow of the card of the attempt in use; its ring marks the pick',
  },
  'parallel-attempts-quiet-opacity': {
    component: 'ParallelAttempts',
    kind: 'number',
    description:
      'Opacity of the model tile and the bar of the attempts that stepped back: not in use, waiting or stopped; their text stays readable',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_ATTEMPTS_TOKEN_FILES: AeComponentTokenFiles = {
  ParallelAttempts: {
    prefix: 'parallel-attempts-',
    files: [
      'ParallelAttempts/ParallelAttempts.module.css',
      'ParallelAttempts/ParallelAttempts.tsx',
    ],
  },
};
