import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const ENTITY_LIST_COMPONENT_TOKENS = {
  'entity-list-gap': {
    component: 'EntityList',
    kind: 'length',
    description: 'Space between rows of the entity list, and between its groups',
  },
  'entity-list-group-gap': {
    component: 'EntityList',
    kind: 'length',
    description: 'Space between a group header of the entity list and the rows under it',
  },
  'entity-list-group-label-padding': {
    component: 'EntityList',
    kind: 'length',
    description: 'Padding around a group header of the entity list',
  },
  'entity-list-group-label-line-height': {
    component: 'EntityList',
    kind: 'length',
    description: 'Line height of a group header of the entity list',
  },
  'entity-list-row-min-height': {
    component: 'EntityList',
    kind: 'length',
    description: 'Smallest height of an entity row, which a one-line row takes',
  },
  'entity-list-row-min-height-touch': {
    component: 'EntityList',
    kind: 'length',
    description: 'Smallest height of an entity row on a touch screen',
  },
  'entity-list-row-padding': {
    component: 'EntityList',
    kind: 'length',
    description: 'Padding inside an entity row',
  },
  'entity-list-row-gap': {
    component: 'EntityList',
    kind: 'length',
    description: 'Space between the icon of an entity row and its text',
  },
  'entity-list-row-transition-duration': {
    component: 'EntityList',
    kind: 'duration',
    description: 'Time the background of an entity row takes to change under the pointer',
  },
  'entity-list-icon-tile-size': {
    component: 'EntityList',
    kind: 'length',
    description: 'Side of the tile under the icon of an entity row with `iconTile`',
  },
  'entity-list-icon-tile-radius': {
    component: 'EntityList',
    kind: 'length',
    description: 'Corner radius of the tile under the icon of an entity row',
  },
  'entity-list-icon-tile-bg': {
    component: 'EntityList',
    kind: 'color',
    description: 'Fill of the tile under the icon of an entity row',
  },
  'entity-list-icon-tile-color': {
    component: 'EntityList',
    kind: 'color',
    description:
      'Color of the icon on the look tile of a row with `iconTile="look"`, the row text color by default',
  },
  'entity-list-create-border': {
    component: 'EntityList',
    kind: 'other',
    description:
      'Border of the create button of a list (`EntityListCreateButton`: Add server, New skill, New agent, Add hook), the Mantine `light` variant border by default',
  },
  'entity-list-create-bg': {
    component: 'EntityList',
    kind: 'color',
    description: 'Background of the create button of a list',
  },
  'entity-list-create-color': {
    component: 'EntityList',
    kind: 'color',
    description: 'Text and icon color of the create button of a list',
  },
  'entity-list-create-hover-bg': {
    component: 'EntityList',
    kind: 'color',
    description: 'Background of the create button of a list under the mouse pointer',
  },
  'entity-list-create-shadow': {
    component: 'EntityList',
    kind: 'shadow',
    description: 'Shadow of the create button of a list, none by default',
  },
  'entity-list-create-shadow-hover': {
    component: 'EntityList',
    kind: 'shadow',
    description: 'Shadow of the create button of a list under the mouse pointer',
  },
  'entity-list-title-color': {
    component: 'EntityList',
    kind: 'color',
    description: 'Colour of the main line of an entity row, selected or not',
  },
  'entity-list-title-font-weight': {
    component: 'EntityList',
    kind: 'number',
    description: 'Weight of the main line of an entity row',
  },
  'entity-list-description-line-height': {
    component: 'EntityList',
    kind: 'length',
    description: 'Line height of the secondary text of an entity row',
  },
  'entity-list-clear-display': {
    component: 'EntityList',
    kind: 'other',
    description:
      'Whether the button that clears the query shows under the no results text, `none` hides it',
  },
  'entity-list-label-wrap': {
    component: 'EntityList',
    kind: 'other',
    description:
      'Whether the status and badges may move under the title in a narrow row, `nowrap` keeps them beside it',
  },
  'entity-list-description-lines': {
    component: 'EntityList',
    kind: 'number',
    description:
      'Most lines of the secondary text of a row that clamps it, the prop value by default',
  },
  'entity-list-idle-actions-display': {
    component: 'EntityList',
    kind: 'other',
    description:
      'Display of the actions button of a row that is neither hovered, focused nor selected, on a device with hover; `none` hides it',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const ENTITY_LIST_TOKEN_FILES: AeComponentTokenFiles = {
  EntityList: {
    prefix: 'entity-list-',
    files: [
      'primitives/EntityList/EntityList.module.css',
      'primitives/EntityList/EntityList.tsx',
      'primitives/EntityList/EntityListItem.tsx',
      'primitives/EntityList/EntityListCreateButton.tsx',
    ],
  },
};
