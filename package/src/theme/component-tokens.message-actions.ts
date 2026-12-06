import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const MESSAGE_ACTIONS_COMPONENT_TOKENS = {
  'message-action-button-size': {
    component: 'MessageActionButton',
    kind: 'length',
    description: 'Width and height of a message action button under a mouse pointer',
  },
  'message-action-button-radius': {
    component: 'MessageActionButton',
    kind: 'length',
    description: 'Corner radius of a message action button',
  },
  'message-action-button-color': {
    component: 'MessageActionButton',
    kind: 'color',
    description: 'Icon color of a message action button at rest',
  },
  'message-action-button-hover-bg': {
    component: 'MessageActionButton',
    kind: 'color',
    description: 'Background of a message action button under the pointer',
  },
  'message-action-button-pressed-bg': {
    component: 'MessageActionButton',
    kind: 'color',
    description: 'Background of a pressed message action button, such as a vote, or a busy one',
  },
  'message-action-button-pressed-ring': {
    component: 'MessageActionButton',
    kind: 'shadow',
    description: 'Inset ring drawn around a pressed or busy message action button',
  },
  'message-action-button-tooltip-arrow-display': {
    component: 'MessageActionButton',
    kind: 'other',
    description: 'Display of the arrow of the tooltip of a message action button, none hides it',
  },
  'message-action-button-line-display': {
    component: 'MessageActionButton',
    kind: 'other',
    description:
      'Display of the outline icon of a toolbar button that also has a solid one, `none` hides it; `inline-flex` in Default',
  },
  'message-action-button-solid-display': {
    component: 'MessageActionButton',
    kind: 'other',
    description:
      'Display of the solid icon of a toolbar button, `inline-flex` shows it in place of the outline icon; `none` in Default, `inline-flex` in Modern',
  },
  'message-actions-step-width': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Width of the previous and next version arrows under a mouse pointer',
  },
  'message-actions-step-icon-size': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Size of the chevron icon in the previous and next version arrows',
  },
  'message-actions-count-slash-color': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Color of the slash between the shown and the total version number',
  },
  'message-actions-fold-max-width': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Largest width of the feedback row that unfolds after a thumbs down',
  },
  'message-actions-panel-padding': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Padding of the feedback row around the question, the reasons and the field',
  },
  'message-actions-close-size': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Width and height of the close button of the feedback row',
  },
  'message-actions-close-offset': {
    component: 'MessageActions',
    kind: 'length',
    description:
      'Right margin of the close button of the feedback row, negative to align its glyph',
  },
  'message-actions-chip-height': {
    component: 'MessageActions',
    kind: 'length',
    description:
      'Height of the reason buttons and of Send in the feedback row under a mouse pointer',
  },
  'message-actions-chip-shadow': {
    component: 'MessageActions',
    kind: 'shadow',
    description: 'Inset ring that outlines a reason button of the feedback row',
  },
  'message-actions-chip-selected-bg': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Background of the picked reason button of the feedback row',
  },
  'message-actions-send-font-size': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Font size of the Send button of the feedback row',
  },
  'message-actions-sent-bg': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Background of the Send button once it says thanks',
  },
  'message-actions-sent-color': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Text and check color of the Send button once it says thanks',
  },
  'message-actions-step-color': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Icon color of the previous and next version arrows at rest',
  },
  'message-actions-step-disabled-opacity': {
    component: 'MessageActions',
    kind: 'number',
    description: 'Opacity of a version arrow that has no version to go to',
  },
  'message-actions-close-radius': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Corner radius of the close button of the feedback row',
  },
  'message-actions-close-color': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Icon color of the close button of the feedback row',
  },
  'message-actions-panel-failure-inset': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Side padding of the error line inside the feedback row',
  },
  'message-actions-send-disabled-bg': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Background of Send in the feedback row while it is off or sending',
  },
  'message-actions-send-disabled-color': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Text color of Send in the feedback row while it is off or sending',
  },
  'message-actions-send-disabled-opacity': {
    component: 'MessageActions',
    kind: 'number',
    description: 'Opacity of Send in the feedback row while it is off',
  },
  'message-actions-send-sending-bg': {
    component: 'MessageActions',
    kind: 'color',
    description: 'Background of Send in the feedback row while the details are being sent',
  },
  'message-actions-send-sending-color': {
    component: 'MessageActions',
    kind: 'color',
    description:
      'Text and spinner color of Send in the feedback row while the details are being sent',
  },
  'message-actions-step-stroke': {
    component: 'MessageActions',
    kind: 'number',
    description: 'Stroke width of the chevron in the previous and next version arrows',
  },
  'message-actions-count-line-height': {
    component: 'MessageActions',
    kind: 'length',
    description: 'Line height of the version counter between the arrows',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const MESSAGE_ACTIONS_TOKEN_FILES: AeComponentTokenFiles = {
  MessageActions: {
    prefix: 'message-actions-',
    files: ['message-actions/MessageActions/MessageActions.module.css'],
    shared: ['copy-state-copied-color'],
  },
  MessageActionButton: {
    prefix: 'message-action-button-',
    files: ['message-actions/MessageActionButton/MessageActionButton.module.css'],
  },
};
