import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const AGENT_MESSAGE_COMPONENT_TOKENS = {
  'agent-message-width': {
    component: 'AgentMessage',
    kind: 'other',
    description:
      'Width of a message on its own surface (`withSurface`): auto spans the row, fit-content makes a bubble as wide as its text',
  },
  'agent-message-max-width': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Largest width of a message between agents',
  },
  'agent-message-padding': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Padding inside a message on its own surface (`withSurface`)',
  },
  'agent-message-radius': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Corner radius of a message between agents',
  },
  'agent-message-bg': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Background of a message on its own surface (`withSurface`)',
  },
  'agent-message-shadow': {
    component: 'AgentMessage',
    kind: 'shadow',
    description: 'Shadow of a message between agents, used to draw the edge of a bubble',
  },
  'agent-message-shadow-hover': {
    component: 'AgentMessage',
    kind: 'shadow',
    description: 'Shadow of a message on its own surface under the pointer, on devices with hover',
  },
  'agent-message-gap': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Space between the header, the summary and the content of a message',
  },
  'agent-message-header-display': {
    component: 'AgentMessage',
    kind: 'other',
    description:
      'How the header is laid out: flex keeps sender, recipient and time in one wrapping row, grid places them by the header areas',
  },
  'agent-message-header-areas': {
    component: 'AgentMessage',
    kind: 'other',
    description:
      'Places of the parts of the header when it is a grid, as grid-template-areas: sender, to, time',
  },
  'agent-message-header-columns': {
    component: 'AgentMessage',
    kind: 'other',
    description: 'Columns of the header when it is a grid, as grid-template-columns',
  },
  'agent-message-header-gap': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Space between the parts of the header of a message',
  },
  'agent-message-route-display': {
    component: 'AgentMessage',
    kind: 'other',
    description:
      'Box of the sender and the recipient: flex keeps them together, contents hands them to the header grid',
  },
  'agent-message-to-display': {
    component: 'AgentMessage',
    kind: 'other',
    description:
      'Box of the arrow and the recipient: contents keeps them in the row after the sender, inline-flex makes a chip of them',
  },
  'agent-message-to-padding': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Padding inside the recipient chip',
  },
  'agent-message-quoted-padding': {
    component: 'AgentMessage',
    kind: 'length',
    description:
      'Padding inside the recipient chip when it also quotes the message being answered (`quote`)',
  },
  'agent-message-quote-color': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Text color of the quoted message under the recipient (`quote`)',
  },
  'agent-message-to-radius': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Corner radius of the recipient chip',
  },
  'agent-message-to-bg': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Background of the recipient chip',
  },
  'agent-message-name-padding': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Padding at the sides of the name of the sender and of the recipient',
  },
  'agent-message-name-bg': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Background of the name of the sender and of the recipient',
  },
  'agent-message-sender-color': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Color of the name of the sender',
  },
  'agent-message-sender-font-size': {
    component: 'AgentMessage',
    kind: 'length',
    description: 'Font size of the name of the sender',
  },
  'agent-message-recipient-color': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Color of the name of the recipient',
  },
  'agent-message-arrow-color': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Color of the arrow between the sender and the recipient',
  },
  'agent-message-summary-color': {
    component: 'AgentMessage',
    kind: 'color',
    description: 'Color of the summary of a message',
  },
  'agent-message-toggle-shift': {
    component: 'AgentMessage',
    kind: 'number',
    description:
      'Shift of the show message button to the start by its own padding: 0 for none, 1 lines its text up with the summary',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const AGENT_MESSAGE_TOKEN_FILES: AeComponentTokenFiles = {
  AgentMessage: {
    prefix: 'agent-message-',
    files: ['tasks/AgentMessage/AgentMessage.module.css', 'tasks/AgentMessage/AgentMessage.tsx'],
  },
};
