import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const breakdown = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'ContextBreakdown', kind, description }) satisfies AeComponentTokenMeta;

export const CONTEXT_COMPONENT_TOKENS = {
  'context-usage-details-width': {
    component: 'ContextUsage',
    kind: 'length',
    description: 'Width of the details of the context ring when they show a breakdown',
  },
  'context-usage-trigger-radius': {
    component: 'ContextUsage',
    kind: 'length',
    description: 'Corner radius of the context ring button, a circle by default',
  },
  'context-usage-warning-color': {
    component: 'ContextUsage',
    kind: 'color',
    description:
      'Color of the ring, its percent and the compact button once usage reaches the warning level',
  },
  'context-usage-danger-color': {
    component: 'ContextUsage',
    kind: 'color',
    description:
      'Color of the ring, its percent and the compact button once usage reaches the danger level',
  },
  'context-breakdown-summary-display': breakdown(
    'other',
    'Display of the one-line summary of the context breakdown, none hides it'
  ),
  'context-breakdown-figure-display': breakdown(
    'other',
    'Display of the large number with the percent tag in the context breakdown, flex shows it'
  ),
  'context-breakdown-bar-display': breakdown(
    'other',
    'Display of the stacked usage bar of the context breakdown, none hides it'
  ),
  'context-breakdown-cells-display': breakdown(
    'other',
    'Display of the field of usage cells of the context breakdown, block shows it'
  ),
  'context-breakdown-tray-display': breakdown(
    'other',
    'Display of the footer of the context breakdown when it has no action, flex shows it'
  ),
  'context-breakdown-track': breakdown(
    'color',
    'Color of a free cell in the field of usage cells of the context breakdown'
  ),
  'context-breakdown-swatch-radius': breakdown(
    'length',
    'Corner radius of the color mark of a group and of a usage cell'
  ),
  'context-breakdown-row-gap': breakdown(
    'length',
    'Space between the parts of a group row of the context breakdown'
  ),
  'context-breakdown-row-min-height': breakdown(
    'length',
    'Smallest height of a group row of the context breakdown'
  ),
  'context-breakdown-row-padding': breakdown(
    'length',
    'Padding of a group row of the context breakdown'
  ),
  'context-breakdown-row-font-size': breakdown(
    'length',
    'Font size of a group row of the context breakdown'
  ),
  'context-breakdown-row-line-height': breakdown(
    'length',
    'Line height of a group row of the context breakdown'
  ),
  'context-breakdown-row-hover-bg': breakdown(
    'color',
    'Background of a hovered group row that can be expanded'
  ),
  'context-breakdown-row-static-hover-bg': breakdown(
    'color',
    'Background of a hovered group row that has no items'
  ),
  'context-breakdown-label-color': breakdown(
    'color',
    'Color of the name of a group in the context breakdown'
  ),
  'context-breakdown-saved-color': breakdown(
    'color',
    'Color of the footer line that says how many tokens the last action freed'
  ),
  'context-breakdown-dim-opacity': breakdown(
    'number',
    'Opacity of the other groups while one group is hovered or focused'
  ),
  'context-breakdown-chevron-size': breakdown(
    'length',
    'Size of the chevron of an expandable group row'
  ),
  'context-breakdown-chevron-color': breakdown(
    'color',
    'Color of the chevron of an expandable group row'
  ),
  'context-breakdown-chevron-rest': breakdown(
    'other',
    'Rotation of the chevron of a closed group, 0deg points right'
  ),
  'context-breakdown-chevron-open': breakdown(
    'other',
    'Rotation of the chevron of an open group, 90deg points down'
  ),
  'context-breakdown-value-min-width': breakdown(
    'length',
    'Smallest width of the token count in a group row'
  ),
  'context-breakdown-percent-display': breakdown(
    'other',
    'Display of the percent column of a group row, none hides it'
  ),
  'context-breakdown-items-padding': breakdown(
    'length',
    'Padding around the items of an open group of the context breakdown'
  ),
  'context-breakdown-item-font-size': breakdown(
    'length',
    'Font size of an item inside a group of the context breakdown'
  ),
  'context-breakdown-item-line-height': breakdown(
    'length',
    'Line height of an item inside a group of the context breakdown'
  ),
  'context-breakdown-item-min-height': breakdown(
    'length',
    'Smallest height of an item inside a group of the context breakdown'
  ),
  'context-breakdown-action-height': breakdown(
    'length',
    'Height of the button of a suggestion in the context breakdown'
  ),
  'context-breakdown-action-bg': breakdown(
    'color',
    'Background of the button of a suggestion in the context breakdown'
  ),
  'context-breakdown-action-shadow': breakdown(
    'shadow',
    'Shadow of the button of a suggestion in the context breakdown'
  ),
  'context-breakdown-warning-color': breakdown(
    'color',
    'Color of the percent tag and the footer text once usage reaches the warning level'
  ),
  'context-breakdown-danger-color': breakdown(
    'color',
    'Color of the percent tag and the footer text once usage reaches the danger level'
  ),
  'context-breakdown-item-padding': breakdown(
    'length',
    'Padding of an item inside a group of the context breakdown'
  ),
  'context-breakdown-compact-padding': breakdown(
    'length',
    'Padding of the compact context breakdown inside the details of the context ring'
  ),
  'context-breakdown-tray-bleed': breakdown(
    'length',
    'How far the footer rule reaches past the content on each side; set it to the padding of the card so the rule runs edge to edge'
  ),
  'context-breakdown-compact-tray-bleed': breakdown(
    'length',
    'How far the footer rule of the compact breakdown reaches past the content, to the edges of the details of the context ring'
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const CONTEXT_TOKEN_FILES: AeComponentTokenFiles = {
  ContextUsage: {
    prefix: 'context-usage-',
    files: ['ContextUsage/ContextUsage.module.css'],
  },
  ContextBreakdown: {
    prefix: 'context-breakdown-',
    files: ['ContextUsage/ContextBreakdown.module.css'],
  },
};
