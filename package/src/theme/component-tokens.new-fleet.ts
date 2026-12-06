import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_FLEET_COMPONENT_TOKENS = {
  'agent-fleet-branch-indent': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Indent of the tree that opens under its card in a narrow fleet',
  },
  'agent-fleet-card-gap': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Space between the lead agent cards of a fleet',
  },
  'agent-fleet-card-height': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Height of a lead agent card, auto in Default so its lines set it',
  },
  'agent-fleet-card-hover-bg': {
    component: 'AgentFleet',
    kind: 'color',
    description: 'Background of a lead agent card under the pointer',
  },
  'agent-fleet-card-hover-shadow': {
    component: 'AgentFleet',
    kind: 'shadow',
    description: 'Shadow of a lead agent card under the pointer',
  },
  'agent-fleet-card-open-border': {
    component: 'AgentFleet',
    kind: 'color',
    description: 'Border color of the lead agent card whose tree is open',
  },
  'agent-fleet-card-padding': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Padding of a lead agent card',
  },
  'agent-fleet-card-row-gap': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Space between the lines of a lead agent card',
  },
  'agent-fleet-column-gap': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Space between the column of lead agent cards and the open tree',
  },
  'agent-fleet-column-width': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Width of the column of lead agent cards when the tree opens beside it',
  },
  'agent-fleet-dim-name-color': {
    component: 'AgentFleet',
    kind: 'color',
    description: 'Name and cost color of lead agents that are not open while one is',
  },
  'agent-fleet-dim-card-opacity': {
    component: 'AgentFleet',
    kind: 'number',
    description:
      'Opacity of the whole card of a lead agent that is not open while another one is; hover and keyboard focus bring it back to full strength. `1` in Default, `0.5` in Modern',
  },
  'agent-fleet-dim-opacity': {
    component: 'AgentFleet',
    kind: 'number',
    description:
      'Opacity of the tile, status sign and ring of lead agents that are not open while one is; the status word keeps full strength. Modern dims the whole card with `agent-fleet-dim-card-opacity` instead and keeps this at `1`',
  },
  'agent-fleet-inactive-opacity': {
    component: 'AgentFleet',
    kind: 'number',
    description:
      'Opacity of the tile, status sign and ring of a queued or cancelled lead agent; `agent-fleet-dim-opacity` when unset',
  },
  'agent-fleet-foot-font-size': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Font size of the phrase, cost and time at the bottom of a lead agent card',
  },
  'agent-fleet-header-gap': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Space between the header and the cards of an agent fleet',
  },
  'agent-fleet-link-display': {
    component: 'AgentFleet',
    kind: 'other',
    description: 'Display of the connector from the open card to its sub-agents, none hides it',
  },
  'agent-fleet-mark-color': {
    component: 'AgentFleet',
    kind: 'color',
    description: 'Color of the mark before the heading of an agent fleet',
  },
  'agent-fleet-model-font-size': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Font size of the model under the name of a lead agent',
  },
  'agent-fleet-model-line-height': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Line height of the model under the name of a lead agent',
  },
  'agent-fleet-name-line-height': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Line height of the name of a lead agent',
  },
  'agent-fleet-phrase-color': {
    component: 'AgentFleet',
    kind: 'color',
    description:
      'Text color the Needs you and failed phrases of an agent fleet start from before the status tint',
  },
  'agent-fleet-phrase-font-weight': {
    component: 'AgentFleet',
    kind: 'number',
    description: 'Font weight of the sub-agent phrase at the bottom of a lead agent card',
  },
  'agent-fleet-phrase-tint': {
    component: 'AgentFleet',
    kind: 'other',
    description:
      'Share of the status color in the Needs you and failed phrases of an agent fleet, a percentage; 0% keeps them gray',
  },
  'agent-fleet-pill-display': {
    component: 'AgentFleet',
    kind: 'other',
    description:
      'Display of the TaskStatusPill in the header of an agent fleet, none in Modern where a plain running count stands instead',
  },
  'agent-fleet-ring-track': {
    component: 'AgentFleet',
    kind: 'color',
    description: 'Track color of the small ring that shows how many sub-agents are through',
  },
  'agent-fleet-running-display': {
    component: 'AgentFleet',
    kind: 'other',
    description:
      'Display of the plain running count in the header of an agent fleet, none in Default where the TaskStatusPill says it',
  },
  'agent-fleet-title-color': {
    component: 'AgentFleet',
    kind: 'color',
    description: 'Text color of the heading of an agent fleet',
  },
  'agent-fleet-title-font-size': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Font size of the heading of an agent fleet',
  },
  'agent-fleet-title-line-height': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Line height of the heading of an agent fleet',
  },
  'agent-fleet-tree-width': {
    component: 'AgentFleet',
    kind: 'length',
    description: 'Largest width of the open tree beside the column of an agent fleet',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_FLEET_TOKEN_FILES: AeComponentTokenFiles = {
  AgentFleet: {
    prefix: 'agent-fleet-',
    files: ['AgentFleet/AgentFleet.module.css', 'AgentFleet/AgentFleet.tsx'],
    shared: [
      'agent-tree-link-color',
      'agent-tree-link-width',
      'task-status-pill-loader-display',
      'status-badge-glyph-display',
      'status-badge-dot-display',
    ],
  },
};
