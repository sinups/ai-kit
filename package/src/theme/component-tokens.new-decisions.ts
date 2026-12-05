import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_DECISIONS_COMPONENT_TOKENS = {
  'decision-inbox-actions-gap': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Space between the two answer buttons of a decision',
  },
  'decision-inbox-actions-offset': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Space between the evidence line and the answer buttons of a decision',
  },
  'decision-inbox-detail-font-size': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Text size of the evidence line under the question of a decision',
  },
  'decision-inbox-detail-line-height': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Line height of the evidence line under the question of a decision',
  },
  'decision-inbox-glyph-size': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Size of the status mark in the heading and of the check in the confirmation',
  },
  'decision-inbox-head-gap': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Space between the status mark and the text of the decision inbox heading',
  },
  'decision-inbox-head-height': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Minimum height of the heading row with the count of open decisions',
  },
  'decision-inbox-inset': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Inline padding of the heading, the decisions and the empty line',
  },
  'decision-inbox-inset-narrow': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Inline padding of the decision inbox when it is 340px wide or narrower',
  },
  'decision-inbox-item-padding-bottom': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Space under the answer buttons of an open decision',
  },
  'decision-inbox-item-padding-top': {
    component: 'DecisionInbox',
    kind: 'length',
    description:
      'Space above the question of an open decision, and above and below a folded decision',
  },
  'decision-inbox-max-width': {
    component: 'DecisionInbox',
    kind: 'length',
    description: 'Widest the decision inbox grows in its container',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_DECISIONS_TOKEN_FILES: AeComponentTokenFiles = {
  DecisionInbox: {
    prefix: 'decision-inbox-',
    files: ['decision-inbox/DecisionInbox.module.css', 'decision-inbox/DecisionInbox.tsx'],
  },
};
