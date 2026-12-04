import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const COMMAND_PALETTE_COMPONENT_TOKENS = {
  'command-palette-width': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Width of the command palette dialog outside full screen',
  },
  'command-palette-radius': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Corner radius of the command palette dialog outside full screen',
  },
  'command-palette-search-section-width': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Width of the area around the search icon of the command palette',
  },
  'command-palette-search-padding': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Padding around the search field of the command palette',
  },
  'command-palette-search-height': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Height of the search field of the command palette',
  },
  'command-palette-search-height-touch': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Height of the search field of the command palette on a touch screen',
  },
  'command-palette-caret-color': {
    component: 'CommandPalette',
    kind: 'color',
    description: 'Colour of the text caret in the search field of the command palette',
  },
  'command-palette-search-icon-color': {
    component: 'CommandPalette',
    kind: 'color',
    description: 'Colour of the search icon of the command palette',
  },
  'command-palette-enter-display': {
    component: 'CommandPalette',
    kind: 'other',
    description: 'Whether the Enter key hint shows at the end of the search field, `none` hides it',
  },
  'command-palette-enter-section-width': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Width kept at the end of the search field for the Enter key hint',
  },
  'command-palette-gap': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Space between rows and between groups of the command palette',
  },
  'command-palette-list-padding': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Padding around the results list of the command palette',
  },
  'command-palette-footer-color': {
    component: 'CommandPalette',
    kind: 'color',
    description: 'Text color of the footer line under the command palette results',
  },
  'command-palette-footer-line-height': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Line height of the footer line under the command palette results',
  },
  'command-palette-footer-padding': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Padding of the footer line under the command palette results',
  },
  'command-palette-group-label-display': {
    component: 'CommandPalette',
    kind: 'other',
    description: 'Display of a group header of the command palette; none hides the headers',
  },
  'command-palette-group-label-padding': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Padding around a group header of the command palette',
  },
  'command-palette-group-label-line-height': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Line height of a group header of the command palette',
  },
  'command-palette-option-min-height': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Smallest height of a command row',
  },
  'command-palette-option-min-height-touch': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Smallest height of a command row on a touch screen',
  },
  'command-palette-option-padding': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Padding inside a command row',
  },
  'command-palette-option-transition-duration': {
    component: 'CommandPalette',
    kind: 'duration',
    description:
      'Time the highlight of a command row takes to follow the pointer or the arrow keys',
  },
  'command-palette-icon-gap': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Space between the icon of a command row and its name',
  },
  'command-palette-icon-active-color': {
    component: 'CommandPalette',
    kind: 'color',
    description: 'Colour of the icon of the highlighted command row',
  },
  'command-palette-body-display': {
    component: 'CommandPalette',
    kind: 'other',
    description:
      'Layout of the name and description of a command row: `block` stacks them, `flex` puts them on one line',
  },
  'command-palette-body-gap': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Space between the name and the description of a command row on one line',
  },
  'command-palette-label-white-space': {
    component: 'CommandPalette',
    kind: 'other',
    description:
      'Whether a long command name wraps, `nowrap` keeps it on one line with an ellipsis',
  },
  'command-palette-label-active-font-weight': {
    component: 'CommandPalette',
    kind: 'number',
    description: 'Weight of the name of the highlighted command row',
  },
  'command-palette-description-font-size': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Font size of the description of a command row',
  },
  'command-palette-description-line-height': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Line height of the description of a command row',
  },
  'command-palette-description-color': {
    component: 'CommandPalette',
    kind: 'color',
    description: 'Colour of the description of a command row',
  },
  'command-palette-description-min-width': {
    component: 'CommandPalette',
    kind: 'length',
    description:
      'Smallest width the description of a command row keeps next to a long name when both share one line',
  },
  'command-palette-shortcut-touch-display': {
    component: 'CommandPalette',
    kind: 'other',
    description: 'Whether command shortcuts show on a screen without hover, `none` hides them',
  },
  'command-palette-mark-radius': {
    component: 'CommandPalette',
    kind: 'length',
    description: 'Corner radius of the highlight behind matched characters',
  },
  'command-palette-mark-bg': {
    component: 'CommandPalette',
    kind: 'color',
    description: 'Fill of the highlight behind matched characters',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const COMMAND_PALETTE_TOKEN_FILES: AeComponentTokenFiles = {
  CommandPalette: {
    prefix: 'command-palette-',
    files: [
      'primitives/CommandPalette/CommandPalette.module.css',
      'primitives/CommandPalette/CommandPalette.tsx',
    ],
    shared: [
      'shortcut-hint-bg',
      'shortcut-hint-shadow',
      'shortcut-hint-padding',
      'shortcut-hint-radius',
      'shortcut-hint-gap',
      'shortcut-hint-gap-other',
      'shortcut-hint-color',
      'shortcut-hint-letter-spacing',
      'shortcut-hint-font-size',
      'shortcut-hint-key-bg',
      'shortcut-hint-key-color',
      'shortcut-hint-key-shadow',
      'shortcut-hint-key-radius',
      'shortcut-hint-key-line-height',
      'shortcut-hint-key-min-size',
      'shortcut-hint-key-padding',
      'shortcut-hint-key-outline-width',
    ],
  },
};
