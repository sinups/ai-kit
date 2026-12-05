import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_HANDOFF_COMPONENT_TOKENS = {
  'handoff-trail-agent-radius': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Corner radius of an agent card in a handoff trail',
  },
  'handoff-trail-agent-padding': {
    component: 'HandoffTrail',
    kind: 'other',
    description: 'Padding inside an agent card of a handoff trail',
  },
  'handoff-trail-agent-gap': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Space between the header, the description and the current task of an agent card',
  },
  'handoff-trail-face-size': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Size of the tile that holds the logo or initial of an agent',
  },
  'handoff-trail-face-radius': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Corner radius of the tile that holds the logo or initial of an agent',
  },
  'handoff-trail-column-face-radius': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Corner radius of the small agent tiles in the header of a handoff column',
  },
  'handoff-trail-meta-font-size': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Font size of the model and the cost in the header of an agent card',
  },
  'handoff-trail-meta-line-height': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Line height of the model and the cost in the header of an agent card',
  },
  'handoff-trail-description-font-size': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Font size of the two-line description of an agent',
  },
  'handoff-trail-description-line-height': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Line height of the two-line description of an agent',
  },
  'handoff-trail-now-bg': {
    component: 'HandoffTrail',
    kind: 'color',
    description: 'Fill of the box that shows the task an agent holds or the next one in its queue',
  },
  'handoff-trail-link-height': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Height of the row of lines between the agent cards and the handoff columns',
  },
  'handoff-trail-link-color': {
    component: 'HandoffTrail',
    kind: 'color',
    description:
      'Color of the lines and port dots that join an agent to its handoff columns; keep it opaque, the lines of one agent overlap',
  },
  'handoff-trail-column-bg': {
    component: 'HandoffTrail',
    kind: 'color',
    description: 'Fill of the tray that holds the handoffs between two agents, none by default',
  },
  'handoff-trail-column-padding': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Padding inside the tray of handoffs between two agents',
  },
  'handoff-trail-column-radius': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Corner radius of the tray of handoffs between two agents',
  },
  'handoff-trail-card-padding': {
    component: 'HandoffTrail',
    kind: 'other',
    description: 'Padding of the clickable part of a handoff card',
  },
  'handoff-trail-card-gap': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Space between the handoff cards of one column',
  },
  'handoff-trail-title-line-height': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Line height of the task title of a handoff card',
  },
  'handoff-trail-item-bg': {
    component: 'HandoffTrail',
    kind: 'color',
    description: 'Fill of a context item that went along with a handoff',
  },
  'handoff-trail-lost-bg': {
    component: 'HandoffTrail',
    kind: 'color',
    description: 'Fill of a context item that a handoff dropped',
  },
  'handoff-trail-lost-edge': {
    component: 'HandoffTrail',
    kind: 'shadow',
    description: 'Inset edge drawn around a context item that a handoff dropped',
  },
  'handoff-trail-line-width': {
    component: 'HandoffTrail',
    kind: 'length',
    description: 'Width of the lines and port rings that link an agent card to its handoff column',
  },
  'handoff-trail-foot-font-size': {
    component: 'HandoffTrail',
    kind: 'length',
    description:
      'Font size of the status word in the footer of a handoff card, the same as its dropped count',
  },
  'handoff-trail-lost-color': {
    component: 'HandoffTrail',
    kind: 'color',
    description: 'Text color of an item that was dropped in a handoff',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_HANDOFF_TOKEN_FILES: AeComponentTokenFiles = {
  HandoffTrail: {
    prefix: 'handoff-trail-',
    files: ['HandoffTrail/HandoffTrail.module.css', 'HandoffTrail/HandoffTrail.tsx'],
    shared: ['status-badge-text-font-size-xs'],
  },
};
