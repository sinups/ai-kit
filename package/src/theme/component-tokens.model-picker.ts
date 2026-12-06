import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const MODEL_PICKER_COMPONENT_TOKENS = {
  'model-picker-trigger-height': {
    component: 'ModelPicker',
    kind: 'length',
    description:
      'Height of the toolbar button of the model and mode pickers and of the model badge',
  },
  'model-picker-trigger-gap': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Space between the tile, the name and the chevron of the model button',
  },
  'model-picker-trigger-padding': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Padding inside the toolbar button of the model and mode pickers',
  },
  'model-picker-trigger-hover-bg': {
    component: 'ModelPicker',
    kind: 'color',
    description: 'Background of the picker button under the pointer',
  },
  'model-picker-trigger-color': {
    component: 'ModelPicker',
    kind: 'color',
    description: 'Text color of the model button and of the model badge at rest',
  },
  'model-picker-version-color': {
    component: 'ModelPicker',
    kind: 'color',
    description:
      'Color of the version after the model name on the button and the badge; currentColor keeps it the color of the name',
  },
  'model-picker-version-hover-color': {
    component: 'ModelPicker',
    kind: 'color',
    description:
      'Color of the version on the model button under the pointer and while its menu is open',
  },
  'model-picker-trigger-hover-color': {
    component: 'ModelPicker',
    kind: 'color',
    description: 'Text color of the picker button under the pointer and while its menu is open',
  },
  'model-picker-trigger-open-bg': {
    component: 'ModelPicker',
    kind: 'color',
    description: 'Background of the picker button while its menu is open',
  },
  'model-picker-trigger-tile-size': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Size of the tile with the mark of the model on the button',
  },
  'model-picker-radius': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Corner radius of the picker button and of a row in its menu',
  },
  'model-picker-font-size': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Type size of the picker button and of the names in its menu',
  },
  'model-picker-line-height': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Line height of the picker button and of the names in its menu',
  },
  'model-picker-trigger-text-display': {
    component: 'ModelPicker',
    kind: 'other',
    description:
      'Display of the name on a toolbar button that has a picture: the model name next to its tile and the ModeSelector mode name next to its icon; none leaves the picture and the chevron, the name stays in the accessible label. A mode without an icon and a single static mode keep their name',
  },
  'model-picker-chevron-size': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Size of the chevron on the picker button',
  },
  'model-picker-glyph-display': {
    component: 'ModelPicker',
    kind: 'other',
    description:
      'Display of the tile with the first letter of a model that has no icon; none hides it',
  },
  'model-picker-menu-width': {
    component: 'ModelPicker',
    kind: 'length',
    description:
      'Width of the model menu with descriptions or ratings and the widest a plain menu grows',
  },
  'model-picker-row-tile-size': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Size of the tile with the mark of the model in a row of the menu',
  },
  'model-picker-row-gap': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Space between the tile, the text and the ratings in a row of the model menu',
  },
  'model-picker-row-selected-bg': {
    component: 'ModelPicker',
    kind: 'color',
    description: 'Background of the row of the selected model or mode',
  },
  'model-picker-name-flex': {
    component: 'ModelPicker',
    kind: 'other',
    description:
      'Flex of the model name in its row: 1 1 0% pushes the check to the end, 0 1 auto keeps the check next to the name',
  },
  'model-picker-name-weight': {
    component: 'ModelPicker',
    kind: 'number',
    description: 'Font weight of the model name in a row of the menu',
  },
  'model-picker-check-size': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Size of the check of the selected model or mode',
  },
  'model-picker-check-color': {
    component: 'ModelPicker',
    kind: 'color',
    description: 'Color of the check of the selected model or mode',
  },
  'model-picker-muted-color': {
    component: 'ModelPicker',
    kind: 'color',
    description:
      'Color of the secondary text of the model picker: the button, versions, descriptions, column names and the footer',
  },
  'model-picker-row-pointed-bg': {
    component: 'ModelPicker',
    kind: 'color',
    description:
      'Background of the row of the model menu under the pointer or the keyboard focus; unset keeps the hover and selected backgrounds',
  },
  'model-picker-row-dim-opacity': {
    component: 'ModelPicker',
    kind: 'number',
    description:
      'Opacity of the tile, check and rating meters of the other rows of the model menu while one row is under the pointer or the keyboard focus; their text keeps full contrast',
  },
  'model-picker-segment-hover-color': {
    component: 'ModelPicker',
    kind: 'color',
    description:
      'Color of the filled rating segments of the row under the pointer or the keyboard focus',
  },
  'model-picker-segment-unpointed-color': {
    component: 'ModelPicker',
    kind: 'color',
    description:
      'Color of the filled rating segments of the selected model while another row is pointed',
  },
  'model-picker-segment-radius': {
    component: 'ModelPicker',
    kind: 'length',
    description: 'Corner radius of a segment of the rating bars',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const MODEL_PICKER_TOKEN_FILES: AeComponentTokenFiles = {
  ModelPicker: {
    prefix: 'model-picker-',
    files: ['input/ModelPicker.module.css', 'input/ModeSelector.module.css'],
  },
};
