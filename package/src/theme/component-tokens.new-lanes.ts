import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_LANES_COMPONENT_TOKENS = {
  'agent-lanes-agent-gap': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Space between the tile of an agent and its name in the column of agent lanes',
  },
  'agent-lanes-agent-padding': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Padding of the name of an agent in the column of agent lanes',
  },
  'agent-lanes-avatar-size': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Size of the tile or avatar of an agent in agent lanes',
  },
  'agent-lanes-axis-height': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Height kept above the lanes for the time labels and the now mark',
  },
  'agent-lanes-block-height': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Height of a task block in agent lanes',
  },
  'agent-lanes-block-min-width': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Smallest width of a task block, so a task that just started can still be clicked',
  },
  'agent-lanes-block-padding': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Padding of a task block in agent lanes',
  },
  'agent-lanes-body-padding-bottom': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Space under the last lane of agent lanes',
  },
  'agent-lanes-body-padding-end': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Space between the now edge of the lanes and the side of the card',
  },
  'agent-lanes-body-bg': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Background of the lanes under the header of agent lanes',
  },
  'agent-lanes-curve-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color of the dashed hand-off curve between two task blocks',
  },
  'agent-lanes-done-bg': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Background of a done or cancelled task block',
  },
  'agent-lanes-flag-bg': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Background of the Needs you flag on a waiting task block',
  },
  'agent-lanes-flag-shadow': {
    component: 'AgentLanes',
    kind: 'shadow',
    description: 'Ring or shadow of the Needs you flag on a waiting task block',
  },
  'agent-lanes-grid-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color of the vertical time lines behind the lanes',
  },
  'agent-lanes-grid-style': {
    component: 'AgentLanes',
    kind: 'other',
    description: 'Line style of the vertical time lines behind the lanes: solid or dashed',
  },
  'agent-lanes-grid-width': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Width of the vertical time lines behind the lanes',
  },
  'agent-lanes-header-font-size': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Text size of the header of agent lanes',
  },
  'agent-lanes-header-gap': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Space between the parts of the header of agent lanes',
  },
  'agent-lanes-header-height': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Smallest height of the header of agent lanes',
  },
  'agent-lanes-header-line-height': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Line height of the header of agent lanes',
  },
  'agent-lanes-header-padding': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Padding of the header of agent lanes',
  },
  'agent-lanes-mark-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color of the mark before the heading of agent lanes',
  },
  'agent-lanes-names-width': {
    component: 'AgentLanes',
    kind: 'length',
    description:
      'Width of the column of agent names; under 520px of container it shrinks to the tiles',
  },
  'agent-lanes-now-bg': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Background of the now mark at the right edge of the lanes',
  },
  'agent-lanes-now-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Text color of the now mark at the right edge of the lanes',
  },
  'agent-lanes-radius': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Corner radius of the card of agent lanes',
  },
  'agent-lanes-row-height': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Height of the lane of one agent',
  },
  'agent-lanes-rule-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color of the line under each lane',
  },
  'agent-lanes-running-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Text color of a running task block',
  },
  'agent-lanes-running-tint': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color a running task block and the running dot in the header are tinted with',
  },
  'agent-lanes-tick-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color of the time labels above the lanes',
  },
  'agent-lanes-tick-font-size': {
    component: 'AgentLanes',
    kind: 'length',
    description: 'Text size of the time labels and the now mark above the lanes',
  },
  'agent-lanes-title-color': {
    component: 'AgentLanes',
    kind: 'color',
    description: 'Color of the heading of agent lanes',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_LANES_TOKEN_FILES: AeComponentTokenFiles = {
  AgentLanes: {
    prefix: 'agent-lanes-',
    files: ['AgentLanes/AgentLanes.module.css', 'AgentLanes/AgentLanes.tsx'],
  },
};
