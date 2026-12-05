import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_TIPS_COMPONENT_TOKENS = {
  'tips-panel-max-width': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Widest the card of a tips panel grows',
  },
  'tips-panel-head-padding': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Padding of the head row with the title and the done counter of a tips panel',
  },
  'tips-panel-title-font-size': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Font size of the title of a tips panel',
  },
  'tips-panel-title-line-height': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Line height of the title of a tips panel',
  },
  'tips-panel-grid-padding': {
    component: 'TipsPanel',
    kind: 'length',
    description:
      'Padding around the grid of tips and around the empty and error states of a tips panel',
  },
  'tips-panel-tip-padding': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Padding inside one tip of a tips panel',
  },
  'tips-panel-tip-radius': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Corner radius of one tip and of its loading placeholder in a tips panel',
  },
  'tips-panel-tip-shadow': {
    component: 'TipsPanel',
    kind: 'shadow',
    description: 'Inset ring that draws the edge of one tip of a tips panel',
  },
  'tips-panel-done-bg': {
    component: 'TipsPanel',
    kind: 'color',
    description: 'Background of a tip of a tips panel once its action is taken',
  },
  'tips-panel-text-margin': {
    component: 'TipsPanel',
    kind: 'length',
    description:
      'Margin around the description of a tip, the space to the title above and the action below',
  },
  'tips-panel-text-font-size': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Font size of the description of a tip of a tips panel',
  },
  'tips-panel-text-line-height': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Line height of the description of a tip of a tips panel',
  },
  'tips-panel-foot-padding': {
    component: 'TipsPanel',
    kind: 'length',
    description: 'Padding of the foot row with the Close button of a tips panel',
  },
  'tips-panel-action-bg': {
    component: 'TipsPanel',
    kind: 'color',
    description: 'Fill of the quiet action button of a tip, the one that is not primary',
  },
  'tips-panel-action-hover': {
    component: 'TipsPanel',
    kind: 'color',
    description: 'Fill of the quiet action button of a tip under the pointer',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_TIPS_TOKEN_FILES: AeComponentTokenFiles = {
  TipsPanel: {
    prefix: 'tips-panel-',
    files: ['TipsPanel/TipsPanel.module.css', 'TipsPanel/TipsPanel.tsx'],
  },
};
