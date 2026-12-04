import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_STATUS_COMPONENT_TOKENS = {
  'context-event-row-icon-color': {
    component: 'ContextEventRow',
    kind: 'color',
    description: 'Color of the kind icon before the verb of a context event row',
  },
  'context-event-row-items-flow': {
    component: 'ContextEventRow',
    kind: 'other',
    description:
      'Flex flow of the expanded items of a context event row, a column or a wrapping row of chips',
  },
  'context-event-row-items-gap': {
    component: 'ContextEventRow',
    kind: 'length',
    description: 'Space between the expanded items of a context event row',
  },
  'context-event-row-items-padding-block': {
    component: 'ContextEventRow',
    kind: 'length',
    description: 'Space above and below the expanded items of a context event row',
  },
  'context-event-row-items-padding-end': {
    component: 'ContextEventRow',
    kind: 'length',
    description:
      'Space after the expanded items of a context event row, keeps the ring of a long chip inside the row',
  },
  'context-event-row-rail-offset': {
    component: 'ContextEventRow',
    kind: 'length',
    description:
      'Start margin of the expanded items, puts the rail under the center of the kind icon',
  },
  'context-event-row-rail': {
    component: 'ContextEventRow',
    kind: 'other',
    description:
      'Border shorthand of the vertical rail that ties the expanded items to their row, none hides it',
  },
  'context-event-row-items-indent': {
    component: 'ContextEventRow',
    kind: 'length',
    description: 'Indent of the expanded items from the rail, or from the row start without a rail',
  },
  'context-event-row-item-padding': {
    component: 'ContextEventRow',
    kind: 'length',
    description: 'Padding inside one expanded item chip of a context event row',
  },
  'context-event-row-item-font-size': {
    component: 'ContextEventRow',
    kind: 'length',
    description: 'Font size of one expanded item chip of a context event row',
  },
  'context-event-row-item-line-height': {
    component: 'ContextEventRow',
    kind: 'length',
    description: 'Line height of one expanded item chip of a context event row',
  },
  'context-event-row-item-bg': {
    component: 'ContextEventRow',
    kind: 'color',
    description: 'Background of one expanded item chip of a context event row',
  },
  'context-event-row-item-shadow': {
    component: 'ContextEventRow',
    kind: 'shadow',
    description: 'Shadow ring around one expanded item chip of a context event row',
  },
  'context-event-row-item-overflow': {
    component: 'ContextEventRow',
    kind: 'other',
    description: 'Overflow of one item chip, hidden cuts a long item to one line with an ellipsis',
  },
  'context-event-row-item-white-space': {
    component: 'ContextEventRow',
    kind: 'other',
    description:
      'White space of one item chip, nowrap keeps a chip on one line; the full item is in its title',
  },
  'context-event-row-item-forced-outline': {
    component: 'ContextEventRow',
    kind: 'other',
    description: 'Outline that replaces the shadow ring of an item chip in forced colors mode',
  },
  'hook-activity-icon-color': {
    component: 'HookActivity',
    kind: 'color',
    description: 'Color of the hook icon of a finished hook activity row',
  },
  'hook-activity-rail-offset': {
    component: 'HookActivity',
    kind: 'length',
    description:
      'Start margin of the reason and hook list, puts the rail under the center of the hook icon',
  },
  'hook-activity-rail': {
    component: 'HookActivity',
    kind: 'other',
    description:
      'Border shorthand of the vertical rail that ties the reason and hook list to their row, none hides it',
  },
  'hook-activity-details-indent': {
    component: 'HookActivity',
    kind: 'length',
    description:
      'Indent of the reason and hook list from the rail, or from the row start without a rail',
  },
  'hook-activity-details-padding-end': {
    component: 'HookActivity',
    kind: 'length',
    description: 'Space under the reason and hook list of an opened hook activity row',
  },
  'hook-activity-duration-numeric': {
    component: 'HookActivity',
    kind: 'other',
    description: 'Numeric glyph variant of the hook duration, tabular figures keep columns even',
  },
  'hook-activity-duration-margin': {
    component: 'HookActivity',
    kind: 'length',
    description: 'Start margin of the hook duration, auto pushes it to the end of the row',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

const TOOL_ROW_BASE_ROW = [
  'tool-row-base-min-height',
  'tool-row-base-padding-inline',
  'tool-row-base-gap',
  'tool-row-base-icon-size',
  'tool-row-base-chevron-size',
  'tool-row-base-chevron-stroke',
  'tool-row-base-trigger-width',
  'tool-row-base-chevron-opacity',
  'tool-row-base-chevron-color',
  'tool-row-base-chevron-hover-color',
];

export const FAM_STATUS_TOKEN_FILES: AeComponentTokenFiles = {
  ContextEventRow: {
    prefix: 'context-event-row-',
    files: ['ContextEventRow/ContextEventRow.module.css'],
    shared: [
      ...TOOL_ROW_BASE_ROW,
      'tool-row-base-label-font-weight',
      'tool-label-color',
      'tool-row-base-detail-color',
    ],
  },
  HookActivity: {
    prefix: 'hook-activity-',
    files: ['HookActivity/HookActivity.module.css'],
    shared: TOOL_ROW_BASE_ROW,
  },
};
