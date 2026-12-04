import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const CONFIRM_DIALOG_COMPONENT_TOKENS = {
  'confirm-dialog-align': {
    component: 'ConfirmDialog',
    kind: 'other',
    description:
      'Vertical place of the confirm dialog in the window: `flex-start` near the top, `center`, or `flex-end` as a bottom sheet',
  },
  'confirm-dialog-inset-block': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Space kept above and below the confirm dialog inside the window',
  },
  'confirm-dialog-inset-inline': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Space kept left and right of the confirm dialog inside the window',
  },
  'confirm-dialog-width': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Width of the confirm dialog outside full screen',
  },
  'confirm-dialog-radius': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Corner radius of the confirm dialog outside full screen',
  },
  'confirm-dialog-header-min-height': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Minimum height of the confirm dialog header with the title',
  },
  'confirm-dialog-header-padding': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Padding of the confirm dialog header with the title',
  },
  'confirm-dialog-title-font-size': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Font size of the confirm dialog title',
  },
  'confirm-dialog-title-line-height': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Line height of the confirm dialog title',
  },
  'confirm-dialog-title-letter-spacing': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Letter spacing of the confirm dialog title',
  },
  'confirm-dialog-close-display': {
    component: 'ConfirmDialog',
    kind: 'other',
    description:
      'Whether the close button shows in the confirm dialog header, `none` hides it; Escape and Cancel still close the dialog',
  },
  'confirm-dialog-body-padding': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Padding around the message, the error and the buttons of the confirm dialog',
  },
  'confirm-dialog-gap': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Space between the message, the error and the buttons of the confirm dialog',
  },
  'confirm-dialog-message-color': {
    component: 'ConfirmDialog',
    kind: 'color',
    description: 'Text colour of the confirm dialog message',
  },
  'confirm-dialog-message-padding-inline': {
    component: 'ConfirmDialog',
    kind: 'length',
    description:
      'Extra space left and right of the confirm dialog message inside the body padding, so the text can sit further in than the buttons',
  },
  'confirm-dialog-pending-opacity': {
    component: 'ConfirmDialog',
    kind: 'number',
    description:
      'Opacity of the confirm button while the action runs; Cancel keeps the theme disabled look',
  },
  'confirm-dialog-actions-gap': {
    component: 'ConfirmDialog',
    kind: 'length',
    description: 'Space between Cancel and the confirm button',
  },
  'confirm-dialog-action-flex': {
    component: 'ConfirmDialog',
    kind: 'other',
    description:
      'Flex value of each button of the confirm dialog; `1 1 0` makes the buttons share the row',
  },
  'confirm-dialog-danger-bg': {
    component: 'ConfirmDialog',
    kind: 'color',
    description: 'Background of the confirm button with `danger`',
  },
  'confirm-dialog-danger-hover-bg': {
    component: 'ConfirmDialog',
    kind: 'color',
    description: 'Background of the confirm button with `danger` under the pointer',
  },
  'confirm-dialog-danger-color': {
    component: 'ConfirmDialog',
    kind: 'color',
    description: 'Text and loader colour of the confirm button with `danger`',
  },
  'confirm-dialog-enter-offset': {
    component: 'ConfirmDialog',
    kind: 'length',
    description:
      'How far below its place the confirm dialog starts when it opens; `100%` slides it in as a sheet',
  },
  'confirm-dialog-enter-scale': {
    component: 'ConfirmDialog',
    kind: 'number',
    description: 'Scale the confirm dialog starts from when it opens',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const CONFIRM_DIALOG_TOKEN_FILES: AeComponentTokenFiles = {
  ConfirmDialog: {
    prefix: 'confirm-dialog-',
    files: [
      'primitives/ConfirmDialog/ConfirmDialog.module.css',
      'primitives/ConfirmDialog/ConfirmDialog.tsx',
    ],
  },
};
