import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_LEDGER_COMPONENT_TOKENS = {
  'change-ledger-header-gap': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Space between the header and the card of a change ledger',
  },
  'change-ledger-mark-color': {
    component: 'ChangeLedger',
    kind: 'color',
    description: 'Color of the ledger icon before the title of a change ledger',
  },
  'change-ledger-title-font-size': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Text size of the title, the agent and the header row of a change ledger',
  },
  'change-ledger-title-line-height': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Line height of the header row of a change ledger',
  },
  'change-ledger-title-color': {
    component: 'ChangeLedger',
    kind: 'color',
    description: 'Text color of the title of a change ledger',
  },
  'change-ledger-row-height': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Fixed height of a change row of a change ledger',
  },
  'change-ledger-row-padding': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Padding of a change row of a change ledger',
  },
  'change-ledger-row-gap': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Space between the icon, the text and the time of a change row',
  },
  'change-ledger-row-radius': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Corner radius of the highlight behind a change row of a change ledger',
  },
  'change-ledger-row-hover-bg': {
    component: 'ChangeLedger',
    kind: 'color',
    description: 'Background of a change row under the mouse pointer',
  },
  'change-ledger-icon-size': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Size of the tile with the logo of the system on a change row',
  },
  'change-ledger-icon-radius': {
    component: 'ChangeLedger',
    kind: 'length',
    description: 'Corner radius of the tile with the logo of the system on a change row',
  },
  'change-ledger-rule-display': {
    component: 'ChangeLedger',
    kind: 'other',
    description: 'CSS display of the hairline between change rows; none hides the lines',
  },
  'change-ledger-end-min-width': {
    component: 'ChangeLedger',
    kind: 'length',
    description:
      'Minimum width of the slot that holds the time, Undo and the flags of a change row',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_LEDGER_TOKEN_FILES: AeComponentTokenFiles = {
  ChangeLedger: {
    prefix: 'change-ledger-',
    files: ['ChangeLedger/ChangeLedger.module.css', 'ChangeLedger/ChangeLedger.tsx'],
  },
};
