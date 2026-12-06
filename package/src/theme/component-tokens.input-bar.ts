import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const INPUT_BAR_COMPONENT_TOKENS = {
  'input-collapsed-width': {
    component: 'InputBar',
    kind: 'length',
    description: 'Width of the folded one-line composer, set by the collapsedWidth prop',
  },
  'input-tray-bg': {
    component: 'InputBar',
    kind: 'color',
    description:
      'Background of the tray that holds the queue or the info bar together with the field',
  },
  'input-tray-padding': {
    component: 'InputBar',
    kind: 'length',
    description: 'Space between the edge of the queue tray and the field inside it',
  },
  'input-queue-padding': {
    component: 'InputBar',
    kind: 'length',
    description: 'Padding around the list of queued messages',
  },
  'input-queue-heading-display': {
    component: 'InputBar',
    kind: 'other',
    description: 'Display of the heading above the queued messages; none hides it',
  },
  'input-queue-gap': {
    component: 'InputBar',
    kind: 'length',
    description: 'Space between two queued messages',
  },
  'input-queue-max-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Tallest the list of queued messages grows before it scrolls',
  },
  'input-queue-row-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Minimum height of a row of a queued message',
  },
  'input-queue-row-gap': {
    component: 'InputBar',
    kind: 'length',
    description:
      'Space between the icon, the text, the next mark and the remove button of a queued row',
  },
  'input-queue-row-padding': {
    component: 'InputBar',
    kind: 'length',
    description: 'Padding inside a row of a queued message',
  },
  'input-queue-icon-display': {
    component: 'InputBar',
    kind: 'other',
    description: 'Display of the icon in front of a queued message; none hides it',
  },
  'input-queue-font-size': {
    component: 'InputBar',
    kind: 'length',
    description: 'Type size of the text of a queued message',
  },
  'input-queue-line-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Line height of the text of a queued message',
  },
  'input-queue-text-color': {
    component: 'InputBar',
    kind: 'color',
    description: 'Text color of a queued message',
  },
  'input-queue-next-display': {
    component: 'InputBar',
    kind: 'other',
    description: 'Display of the mark on the queued message that is sent next; none hides it',
  },
  'input-queue-remove-size': {
    component: 'InputBar',
    kind: 'length',
    description: 'Size of the remove button of a queued message',
  },
  'input-queue-remove-radius': {
    component: 'InputBar',
    kind: 'length',
    description: 'Corner radius of the remove button of a queued message',
  },
  'input-text-padding': {
    component: 'InputBar',
    kind: 'length',
    description: 'Padding around the text of the composer',
  },
  'input-text-font-size': {
    component: 'InputBar',
    kind: 'length',
    description: 'Font size of the text and the placeholder of the composer',
  },
  'input-collapsed-line-height': {
    component: 'InputBar',
    kind: 'length',
    description:
      'Line height of the text of a collapsed one-line composer, used to centre it on the send button',
  },
  'input-text-line-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Line height of the text typed in the composer',
  },
  'input-text-min-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Smallest height of the text area of the composer',
  },
  'input-text-max-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Tallest the text area of the composer grows before it scrolls',
  },
  'input-toolbar-padding': {
    component: 'InputBar',
    kind: 'length',
    description: 'Padding of the toolbar under the text, its top is the gap to the text',
  },
  'input-toolbar-gap': {
    component: 'InputBar',
    kind: 'length',
    description: 'Space between the left and the right group of the toolbar',
  },
  'input-caret-color': {
    component: 'InputBar',
    kind: 'color',
    description: 'Color of the text caret in the composer',
  },
  'input-control-size': {
    component: 'InputBar',
    kind: 'length',
    description: 'Size of the attach and send buttons',
  },
  'input-press-scale': {
    component: 'InputBar',
    kind: 'number',
    description: 'Scale of the attach and send buttons while pressed; 1 keeps them still',
  },
  'input-queue-in-duration': {
    component: 'InputBar',
    kind: 'duration',
    description: 'Length of the rise of a newly queued message; 0ms shows it at once',
  },
  'input-stop-in-duration': {
    component: 'InputBar',
    kind: 'duration',
    description: 'Length of the pop of the Stop square when the agent starts; 0ms shows it at once',
  },
  'input-send-radius': {
    component: 'InputBar',
    kind: 'length',
    description: 'Corner radius of Send in the toolbar; the folded line keeps a round button',
  },
  'input-control-radius': {
    component: 'InputBar',
    kind: 'length',
    description: 'Corner radius of the attach button',
  },
  'input-control-hover-color': {
    component: 'InputBar',
    kind: 'color',
    description: 'Icon color of the attach button under the pointer',
  },
  'input-focus-ring': {
    component: 'InputBar',
    kind: 'other',
    description:
      'Ring drawn around the field while it has focus, a box-shadow layer; a transparent one keeps the resting edge',
  },
  'input-footer-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Height of the tray under the field that holds the footer prop',
  },
  'input-footer-font-size': {
    component: 'InputBar',
    kind: 'length',
    description: 'Type size of the footer tray under the field',
  },
  'input-footer-line-height': {
    component: 'InputBar',
    kind: 'length',
    description: 'Line height of the footer tray under the field',
  },
  'input-footer-color': {
    component: 'InputBar',
    kind: 'color',
    description: 'Text color of the footer tray under the field',
  },
  'input-send-idle-bg': {
    component: 'InputBar',
    kind: 'color',
    description: 'Background of the send button while there is nothing to send',
  },
  'input-send-idle-color': {
    component: 'InputBar',
    kind: 'color',
    description: 'Arrow color of the send button while there is nothing to send',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const INPUT_BAR_TOKEN_FILES: AeComponentTokenFiles = {
  InputBar: {
    prefix: 'input-',
    files: [
      'input/InputBar.module.css',
      'input/SendButton.module.css',
      'input/AttachmentButton.module.css',
    ],
    shared: [
      'ease-spring',
      'unfold-ease',
      'model-picker-trigger-text-display',
      'model-picker-trigger-height',
      'model-picker-font-size',
      'model-picker-line-height',
      'effort-selector-trigger-text-display',
      'effort-selector-trigger-height',
      'effort-selector-trigger-font-size',
      'effort-selector-trigger-line-height',
      'mic-button-size',
      'model-picker-radius',
      'effort-selector-trigger-radius',
    ],
  },
};
