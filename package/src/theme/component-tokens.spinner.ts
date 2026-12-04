import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const SPINNER_COMPONENT_TOKENS = {
  'spinner-color': {
    component: 'Spinner',
    kind: 'color',
    description: 'Color of the ring and its arc, the text color around the spinner when unset',
  },
  'spinner-stroke': {
    component: 'Spinner',
    kind: 'number',
    description: 'Stroke width of the ring in units of its 16-unit box',
  },
  'spinner-duration': {
    component: 'Spinner',
    kind: 'duration',
    description: 'Time of one full turn of the spinner',
  },
  'spinner-track-opacity': {
    component: 'Spinner',
    kind: 'number',
    description: 'Opacity of the full circle under the arc of the spinner',
  },
  'spinner-arc': {
    component: 'Spinner',
    kind: 'other',
    description: 'Dash pattern of the turning arc on a circle 37.7 units long: arc then gap',
  },
  'spinner-arc-start': {
    component: 'Spinner',
    kind: 'other',
    description: 'Angle where the arc starts on a still frame, -90deg is the top',
  },
  'spinner-thin-stroke': {
    component: 'Spinner',
    kind: 'number',
    description: 'Stroke width of the thin spinner icon in a shell tool header',
  },
  'spinner-thin-duration': {
    component: 'Spinner',
    kind: 'duration',
    description: 'Time of one full turn of the thin spinner icon',
  },
  'spinner-thin-track-opacity': {
    component: 'Spinner',
    kind: 'number',
    description: 'Opacity of the full circle under the arc of the thin spinner icon',
  },
  'spinner-thin-arc': {
    component: 'Spinner',
    kind: 'other',
    description: 'Dash pattern of the arc of the thin spinner icon: arc then gap',
  },
  'spinner-thin-start': {
    component: 'Spinner',
    kind: 'other',
    description: 'Angle where the arc of the thin spinner icon starts on a still frame',
  },
  'spinner-bold-stroke': {
    component: 'Spinner',
    kind: 'number',
    description: 'Stroke width of the bold spinner icon in a plan header, before its scale',
  },
  'spinner-bold-duration': {
    component: 'Spinner',
    kind: 'duration',
    description: 'Time of one full turn of the bold spinner icon',
  },
  'spinner-bold-scale': {
    component: 'Spinner',
    kind: 'number',
    description: 'Scale of the ring of the bold spinner icon inside its box',
  },
  'spinner-bold-track-opacity': {
    component: 'Spinner',
    kind: 'number',
    description: 'Opacity of the full circle under the arc of the bold spinner icon',
  },
  'spinner-bold-start': {
    component: 'Spinner',
    kind: 'other',
    description: 'Angle where the arc of the bold spinner icon starts on a still frame',
  },
  'spiral-color': {
    component: 'SpiralLoader',
    kind: 'color',
    description: 'Color of the squiggle of the spiral loader',
  },
  'spiral-opacity': {
    component: 'SpiralLoader',
    kind: 'number',
    description: 'Opacity of the whole spiral loader',
  },
  'spiral-stroke': {
    component: 'SpiralLoader',
    kind: 'number',
    description: 'Stroke width of the squiggle in units of its 16-unit box',
  },
  'copy-state-copied-color': {
    component: 'CopyStateIcon',
    kind: 'color',
    description: 'Color of the check a copy button shows after copying',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const SPINNER_TOKEN_FILES: AeComponentTokenFiles = {
  Spinner: {
    prefix: 'spinner-',
    files: ['Spinner/Spinner.module.css'],
  },
  SpiralLoader: {
    prefix: 'spiral-',
    files: ['SpiralLoader/SpiralLoader.module.css', 'SpiralLoader/SpiralLoader.tsx'],
  },
  CopyStateIcon: {
    prefix: 'copy-state-',
    files: ['icons/CopyStateIcon.module.css'],
  },
};
