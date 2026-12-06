import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_CHECKPOINTS_COMPONENT_TOKENS = {
  'checkpoint-trail-mark-color': {
    component: 'CheckpointTrail',
    kind: 'color',
    description: 'Color of the branch icon before the title of a checkpoint trail',
  },
  'checkpoint-trail-title-font-size': {
    component: 'CheckpointTrail',
    kind: 'length',
    description: 'Text size of the title and the task in the header of a checkpoint trail',
  },
  'checkpoint-trail-title-line-height': {
    component: 'CheckpointTrail',
    kind: 'length',
    description: 'Line height of the title and the task in the header of a checkpoint trail',
  },
  'checkpoint-trail-title-color': {
    component: 'CheckpointTrail',
    kind: 'color',
    description: 'Text color of the title of a checkpoint trail',
  },
  'checkpoint-trail-row-height': {
    component: 'CheckpointTrail',
    kind: 'length',
    description:
      'Height of a checkpoint row for a mouse; the rail scales with it, touch screens use 40px',
  },
  'checkpoint-trail-icon-size': {
    component: 'CheckpointTrail',
    kind: 'length',
    description: 'Size of the tile that holds the source icon of a checkpoint',
  },
  'checkpoint-trail-icon-radius': {
    component: 'CheckpointTrail',
    kind: 'length',
    description: 'Corner radius of the tile that holds the source icon of a checkpoint',
  },
  'checkpoint-trail-glyph-size': {
    component: 'CheckpointTrail',
    kind: 'length',
    description: 'Size of the source icon inside its tile',
  },
  'checkpoint-trail-line-color': {
    component: 'CheckpointTrail',
    kind: 'color',
    description:
      'Color of the rail and the dots on the way to the checkpoint the agent stands on; the dots lay it over the card, so a translucent color stays solid there',
  },
  'checkpoint-trail-head-color': {
    component: 'CheckpointTrail',
    kind: 'color',
    description: 'Color of the dot of the checkpoint the agent stands on, the accent by default',
  },
  'checkpoint-trail-attempt-color': {
    component: 'CheckpointTrail',
    kind: 'color',
    description: 'Text color of the chip that marks the first checkpoint of a new attempt',
  },
  'checkpoint-trail-behind-opacity': {
    component: 'CheckpointTrail',
    kind: 'number',
    description:
      'Opacity of the source icon of a checkpoint left behind by a rewind; its text stays readable',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_CHECKPOINTS_TOKEN_FILES: AeComponentTokenFiles = {
  CheckpointTrail: {
    prefix: 'checkpoint-trail-',
    files: ['CheckpointTrail/CheckpointTrail.module.css', 'CheckpointTrail/CheckpointTrail.tsx'],
  },
};
