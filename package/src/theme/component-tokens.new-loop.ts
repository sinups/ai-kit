import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_LOOP_COMPONENT_TOKENS = {
  'agent-loop-radius': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Corner radius of the card an agent loop draws around itself',
  },
  'agent-loop-padding': {
    component: 'AgentLoop',
    kind: 'other',
    description: 'Padding inside the card of an agent loop',
  },
  'agent-loop-gap': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Space between the header, the row of steps and the slot under it',
  },
  'agent-loop-numbers-gap': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Space between the iteration, the time and the tokens in the header',
  },
  'agent-loop-tile-size': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Size of the tiles that hold the logos of models, tools and the subtitle',
  },
  'agent-loop-tile-radius': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Corner radius of the logo tiles',
  },
  'agent-loop-step-bg': {
    component: 'AgentLoop',
    kind: 'color',
    description: 'Fill of a step card',
  },
  'agent-loop-step-height': {
    component: 'AgentLoop',
    kind: 'length',
    description:
      'Fixed height of a step card; the arcs of the stacked layout are placed from it, so keep it in step with the content',
  },
  'agent-loop-step-padding': {
    component: 'AgentLoop',
    kind: 'other',
    description: 'Padding inside a step card',
  },
  'agent-loop-step-gap': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Space between two step cards, where the arrow between them sits',
  },
  'agent-loop-step-radius': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Corner radius of a step card',
  },
  'agent-loop-name-line-height': {
    component: 'AgentLoop',
    kind: 'length',
    description:
      'Line height of the first line of a step card: the label, the model tile and the status',
  },
  'agent-loop-summary-line-height': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Line height of the one-line summary of a step',
  },
  'agent-loop-meta-font-size': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Font size of the tokens line of a step card',
  },
  'agent-loop-queued-bg': {
    component: 'AgentLoop',
    kind: 'color',
    description: 'Fill of a step card that has not started yet',
  },
  'agent-loop-queued-shadow': {
    component: 'AgentLoop',
    kind: 'shadow',
    description: 'Shadow of a step card that has not started yet',
  },
  'agent-loop-running-bg': {
    component: 'AgentLoop',
    kind: 'other',
    description:
      'Background of the running step card, a colour or a gradient; a faint wash of the accent by default',
  },
  'agent-loop-done-fill': {
    component: 'AgentLoop',
    kind: 'color',
    description: 'Disc behind the check of a finished step; transparent by default',
  },
  'agent-loop-done-color': {
    component: 'AgentLoop',
    kind: 'color',
    description:
      'Check of a finished step; keep it apart from the accent, which marks the running step',
  },
  'agent-loop-running-shadow': {
    component: 'AgentLoop',
    kind: 'shadow',
    description: 'Raised shadow of the running step card',
  },
  'agent-loop-hover-bg': {
    component: 'AgentLoop',
    kind: 'color',
    description: 'Fill of a step card under the mouse',
  },
  'agent-loop-hover-shadow': {
    component: 'AgentLoop',
    kind: 'shadow',
    description: 'Shadow of a step card or a loop count under the mouse or with its card open',
  },
  'agent-loop-arc-width': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Stroke width of the arcs drawn for every way the run went back',
  },
  'agent-loop-arc-color': {
    component: 'AgentLoop',
    kind: 'color',
    description:
      'Colour of a way back the run never took and of the arrows between steps; keep it opaque, the arcs cross',
  },
  'agent-loop-never-color': {
    component: 'AgentLoop',
    kind: 'color',
    description: 'Colour of the arc of a way back the run never took; keep it opaque',
  },
  'agent-loop-never-style': {
    component: 'AgentLoop',
    kind: 'other',
    description:
      'Border style of the arc of a way back the run never took: dashed in Default, solid in Modern',
  },
  'agent-loop-tool-gap': {
    component: 'AgentLoop',
    kind: 'length',
    description:
      'Space between the tool tiles of a step; a negative value overlaps them, for tiles with a ring of their own',
  },
  'agent-loop-lane-gap': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Vertical space between two nested arcs under the row of steps',
  },
  'agent-loop-count-height': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Height of the count chip on an arc',
  },
  'agent-loop-count-radius': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Corner radius of the count chip on an arc',
  },
  'agent-loop-count-border': {
    component: 'AgentLoop',
    kind: 'other',
    description: 'Border of the count chip on an arc',
  },
  'agent-loop-count-shadow': {
    component: 'AgentLoop',
    kind: 'shadow',
    description: 'Shadow of the count chip on an arc',
  },
  'agent-loop-count-font-size': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Font size of the trigger and the count on an arc',
  },
  'agent-loop-card-width': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Width of the card that opens from a step or a loop count',
  },
  'agent-loop-card-padding': {
    component: 'AgentLoop',
    kind: 'other',
    description:
      'Padding inside the card that opens from a step or a loop count, on top of the popover padding',
  },
  'agent-loop-artifacts-divider-space': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Space between the divider and the Artifacts heading under the loop',
  },
  'agent-loop-artifact-min-width': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Narrowest an artifact tile gets before the grid drops a column',
  },
  'agent-loop-artifact-gap': {
    component: 'AgentLoop',
    kind: 'length',
    description: 'Space between the artifact tiles under the loop',
  },
  'agent-loop-artifact-padding': {
    component: 'AgentLoop',
    kind: 'other',
    description: 'Padding inside an artifact tile around its preview and caption',
  },
  'agent-loop-artifact-ratio': {
    component: 'AgentLoop',
    kind: 'other',
    description: 'Aspect ratio of the preview surface of an artifact tile',
  },
  'agent-loop-artifact-bg': {
    component: 'AgentLoop',
    kind: 'color',
    description: 'Background of the preview surface of an artifact tile without a thumbnail',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_LOOP_TOKEN_FILES: AeComponentTokenFiles = {
  AgentLoop: {
    prefix: 'agent-loop-',
    files: ['AgentLoop/AgentLoop.module.css', 'AgentLoop/AgentLoop.tsx'],
    shared: ['status-mark-success-fill', 'status-mark-success-color'],
  },
};
