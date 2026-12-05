import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_TIME_SPLIT_COMPONENT_TOKENS = {
  'time-split-color-1': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the first part of a time split: its ticks, legend square and line',
  },
  'time-split-color-2': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the second part of a time split',
  },
  'time-split-color-3': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the third part of a time split',
  },
  'time-split-color-4': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the fourth part of a time split',
  },
  'time-split-color-other': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the Other part that merges the parts past the third largest',
  },
  'time-split-frame-bg': {
    component: 'TimeSplit',
    kind: 'color',
    description:
      'Background of the frame that holds the header and the panel of a time split; transparent by default',
  },
  'time-split-frame-padding': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Space between the frame of a time split and its panel',
  },
  'time-split-frame-radius': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Corner radius of the frame of a time split',
  },
  'time-split-frame-shadow': {
    component: 'TimeSplit',
    kind: 'shadow',
    description: 'Shadow or inset line around the frame of a time split',
  },
  'time-split-header-gap': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Space between the icon, the heading and Open in the header of a time split',
  },
  'time-split-header-height': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Minimum height of the header of a time split',
  },
  'time-split-header-padding': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Padding of the header of a time split',
  },
  'time-split-icon-color': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the mark before the heading of a time split',
  },
  'time-split-icon-radius': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Corner radius of the tile before the heading of a time split',
  },
  'time-split-icon-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Size of the tile that holds the mark before the heading of a time split',
  },
  'time-split-panel-height': {
    component: 'TimeSplit',
    kind: 'length',
    description:
      'Minimum height of the panel with the total, the strip and the parts of a time split',
  },
  'time-split-panel-narrow-padding': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Padding of the panel of a time split in a container up to 420px wide',
  },
  'time-split-panel-padding': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Padding of the panel of a time split',
  },
  'time-split-share-font-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Font size of the share under the time of every part',
  },
  'time-split-share-line-height': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Line height of the share under the time of every part',
  },
  'time-split-strip-fill-size': {
    component: 'TimeSplit',
    kind: 'length',
    description:
      'Width of the solid layer of the strip: 100% draws one continuous bar per part, 0 leaves only the ticks',
  },
  'time-split-strip-gap': {
    component: 'TimeSplit',
    kind: 'length',
    description:
      'Space between the parts of a continuous strip; 0 when the strip is split into ticks',
  },
  'time-split-strip-height': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Height of the strip of a time split',
  },
  'time-split-strip-radius': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Corner radius of the ends of the strip of a time split',
  },
  'time-split-tick-gap': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Space between the ticks of the strip; 0 draws a continuous strip',
  },
  'time-split-time-narrow-font-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Font size of the time of every part in a container up to 420px wide',
  },
  'time-split-title-color': {
    component: 'TimeSplit',
    kind: 'color',
    description: 'Color of the heading of a time split',
  },
  'time-split-title-font-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Font size of the heading of a time split',
  },
  'time-split-title-line-height': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Line height of the heading of a time split',
  },
  'time-split-total-font-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Font size of the total time of a time split',
  },
  'time-split-total-letter-spacing': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Letter spacing of the total time of a time split',
  },
  'time-split-total-line-height': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Line height of the total time of a time split',
  },
  'time-split-total-narrow-font-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Font size of the total time in a container up to 420px wide',
  },
  'time-split-total-narrow-line-height': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Line height of the total time in a container up to 420px wide',
  },
  'time-split-icon-glyph-size': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Size of the glyph inside the icon tile of a time split',
  },
  'time-split-icon-stroke': {
    component: 'TimeSplit',
    kind: 'number',
    description: 'Stroke width of the glyph inside the icon tile of a time split',
  },
  'time-split-panel-bg': {
    component: 'TimeSplit',
    kind: 'color',
    description:
      'Background of the panel that holds the total, the strip and the parts of a time split',
  },
  'time-split-strip-dim': {
    component: 'TimeSplit',
    kind: 'number',
    description:
      'Opacity of the ticks of the parts that step back while another part is highlighted',
  },
  'time-split-tick-narrow-gap': {
    component: 'TimeSplit',
    kind: 'length',
    description: 'Space between two ticks of a time split below 420px of container width',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_TIME_SPLIT_TOKEN_FILES: AeComponentTokenFiles = {
  TimeSplit: {
    prefix: 'time-split-',
    files: ['TimeSplit/TimeSplit.module.css', 'TimeSplit/TimeSplit.tsx'],
  },
};
