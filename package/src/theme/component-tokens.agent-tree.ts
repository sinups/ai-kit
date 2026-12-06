import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const AGENT_TREE_COMPONENT_TOKENS = {
  'agent-tree-indent': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Shift of every level of the agent tree from its parent',
  },
  'agent-tree-container-type': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'Whether the agent tree is a size container, as container-type: normal or inline-size; inline-size lets the first level stand in a row from 560px',
  },
  'agent-tree-indent-min': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Smallest shift of a level when the agent tree is too narrow for the full shift',
  },
  'agent-tree-offset-outside': {
    component: 'AgentTree',
    kind: 'number',
    description:
      'Where the shift of a level goes: 0 inside the node padding, so the highlight spans the row, or 1 outside the node, so it moves as a card',
  },
  'agent-tree-gap': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space between two nodes of the agent tree, and between a node and its children',
  },
  'agent-tree-header-gap': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space between the heading with the totals and the agent tree',
  },
  'agent-tree-focus-color': {
    component: 'AgentTree',
    kind: 'color',
    description: 'Color of the focus ring around a node of the agent tree',
  },
  'agent-tree-enter-duration': {
    component: 'AgentTree',
    kind: 'duration',
    description: 'Duration of the rise of children when a node is expanded, 0ms for none',
  },
  'agent-tree-status-ink': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'Share of the status color in the status text of the agent tree, the rest is the text color, as a percentage; the numbers of a full token meter use agent-tree-meter-full-ink instead',
  },
  'agent-tree-name-color': {
    component: 'AgentTree',
    kind: 'color',
    description: 'Color of the name of a node of the agent tree',
  },
  'agent-tree-link-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Whether the lines from a parent to its children are drawn: block or none',
  },
  'agent-tree-link-width': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Thickness of the lines from a parent to its children',
  },
  'agent-tree-link-color': {
    component: 'AgentTree',
    kind: 'color',
    description:
      'Color of the lines from a parent to its children; the line to a node that has not started (queued without tokens, tool uses or a start time) or was cancelled uses the border color instead',
  },
  'agent-tree-node-columns': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Columns of the grid inside a node of the agent tree, as grid-template-columns',
  },
  'agent-tree-node-areas': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'Places of the parts inside a node, as grid-template-areas: fold, icon, name, owner, status, task, line, meter, error, time',
  },
  'agent-tree-node-gap': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space between the columns inside a node of the agent tree',
  },
  'agent-tree-node-max-width': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Largest width of a node of the agent tree',
  },
  'agent-tree-node-width': {
    component: 'AgentTree',
    kind: 'length',
    description:
      'Width of a node of the agent tree; a deeper node keeps it while the tree has room',
  },
  'agent-tree-chart-node-width': {
    component: 'AgentTree',
    kind: 'length',
    description:
      'Width of a node when the agent tree is wide enough to stand as an org chart (560px and more, with container-type inline-size); without it the chart keeps the node width',
  },
  'agent-tree-meta-after-color': {
    component: 'AgentTree',
    kind: 'color',
    description:
      'Color of the elapsed time when metaPosition is start and the cost or other meta stands before it',
  },
  'agent-tree-node-padding': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Padding inside a node of the agent tree',
  },
  'agent-tree-node-padding-start': {
    component: 'AgentTree',
    kind: 'length',
    description:
      'Padding at the start of a node of the agent tree, added to the shift of its level',
  },
  'agent-tree-node-radius': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Corner radius of a node of the agent tree',
  },
  'agent-tree-node-bg': {
    component: 'AgentTree',
    kind: 'color',
    description: 'Background of a node of the agent tree at rest',
  },
  'agent-tree-node-shadow': {
    component: 'AgentTree',
    kind: 'shadow',
    description: 'Shadow of a node of the agent tree at rest, used to draw the edge of a card',
  },
  'agent-tree-node-fade-duration': {
    component: 'AgentTree',
    kind: 'duration',
    description:
      'Duration of the fade of the background and shadow of a node under the pointer, 0ms for none',
  },
  'agent-tree-node-hover-bg': {
    component: 'AgentTree',
    kind: 'color',
    description: 'Background of a node of the agent tree under the pointer',
  },
  'agent-tree-node-hover-shadow': {
    component: 'AgentTree',
    kind: 'shadow',
    description: 'Shadow of a node of the agent tree under the pointer',
  },
  'agent-tree-node-selected-bg': {
    component: 'AgentTree',
    kind: 'color',
    description: 'Background of the selected node of the agent tree',
  },
  'agent-tree-node-selected-shadow': {
    component: 'AgentTree',
    kind: 'shadow',
    description: 'Shadow of the selected node of the agent tree, used to draw a ring',
  },
  'agent-tree-inactive-color': {
    component: 'AgentTree',
    kind: 'color',
    description:
      'Color of the name of a node that has not started (queued without tokens, tool uses or a start time) or was cancelled',
  },
  'agent-tree-inactive-icon-opacity': {
    component: 'AgentTree',
    kind: 'number',
    description:
      'Opacity of the icon of a node that has not started (queued without tokens, tool uses or a start time) or was cancelled',
  },
  'agent-tree-fold-align': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Vertical place of the expand button in its grid cell, as align-self',
  },
  'agent-tree-fold-width': {
    component: 'AgentTree',
    kind: 'length',
    description:
      'Width of the expand button of a node; auto lets it grow with the number of children',
  },
  'agent-tree-fold-height': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Height of the expand button of a node',
  },
  'agent-tree-fold-padding': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Padding inside the expand button of a node',
  },
  'agent-tree-fold-leaf-display': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'Whether a node without children keeps the empty place of the expand button: inline-flex or none',
  },
  'agent-tree-fold-count-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Whether the expand button shows the number of children: inline or none',
  },
  'agent-tree-fold-icon-size': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Size of the chevron in the expand button of a node',
  },
  'agent-tree-meta-gap': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space above the row with the elapsed time and the expand button',
  },
  'agent-tree-meta-min-height': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Smallest height of the elapsed time of a node',
  },
  'agent-tree-name-line-height': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Line height of the name of a node',
  },
  'agent-tree-name-solo-row-end': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'Where the name of a node without an owner ends, as grid-row-end: span 2 centers it next to the icon',
  },
  'agent-tree-owner-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Whether the owner of a task is shown under its name: block or none',
  },
  'agent-tree-time-offset': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space before the elapsed time of a node',
  },
  'agent-tree-time-color': {
    component: 'AgentTree',
    kind: 'color',
    description: 'Color of the elapsed time of a node',
  },
  'agent-tree-time-font-size': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Font size of the elapsed time and the counters of a node',
  },
  'agent-tree-time-font-weight': {
    component: 'AgentTree',
    kind: 'number',
    description: 'Font weight of the elapsed time of a node',
  },
  'agent-tree-counts-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Whether tokens and tool uses are shown after the elapsed time: block or none',
  },
  'agent-tree-line-display': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'How the status and the last activity are laid out: flex keeps them in one line, contents places them in the grid of the node',
  },
  'agent-tree-dot-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Whether the status is shown as a dot with a word: flex or none',
  },
  'agent-tree-pill-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Whether the status is shown as a tinted pill with a sign: inline-flex or none',
  },
  'agent-tree-task-display': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Box of the last activity: block for one line, -webkit-box to clamp several lines',
  },
  'agent-tree-task-lines': {
    component: 'AgentTree',
    kind: 'number',
    description: 'Number of lines of the last activity before it is cut',
  },
  'agent-tree-task-gap': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space above the last activity of a node',
  },
  'agent-tree-task-line-height': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Line height of the last activity of a node',
  },
  'agent-tree-task-white-space': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Wrapping of the last activity: nowrap or normal',
  },
  'agent-tree-task-prefix': {
    component: 'AgentTree',
    kind: 'other',
    description: 'Text before the last activity, a quoted string',
  },
  'agent-tree-meter-color': {
    component: 'AgentTree',
    kind: 'color',
    description:
      'Fill of the token meter of a node when neither its owner nor a parent owner has a color; the meter shows with tokenLimit',
  },
  'agent-tree-meter-full-color': {
    component: 'AgentTree',
    kind: 'color',
    description:
      'Fill of the token meter once a node reaches its token limit; its numbers mix this color with the text color',
  },
  'agent-tree-meter-full-ink': {
    component: 'AgentTree',
    kind: 'other',
    description:
      'Share of the full meter color in the numbers of a token meter at its limit, the rest is the text color, as a percentage',
  },
  'agent-tree-meter-gap': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space between the token meter bar and its numbers, such as 44k / 200k',
  },
  'agent-tree-meter-bar-max-width': {
    component: 'AgentTree',
    kind: 'length',
    description:
      'Widest the bar of the token meter grows; none lets it fill the card, a length keeps it short in a wide row',
  },
  'agent-tree-meter-offset': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Space above the token meter of a node',
  },
  'agent-tree-meter-font-size': {
    component: 'AgentTree',
    kind: 'length',
    description: 'Font size of the numbers of the token meter',
  },
  'agent-tree-meter-duration': {
    component: 'AgentTree',
    kind: 'duration',
    description:
      'How long the token meter takes to slide to a new value, 0ms for a jump; under reduced motion it always jumps',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const AGENT_TREE_TOKEN_FILES: AeComponentTokenFiles = {
  AgentTree: {
    prefix: 'agent-tree-',
    files: ['tasks/AgentTree/AgentTree.module.css', 'tasks/AgentTree/AgentTree.tsx'],
    shared: [
      'status-mark-gap',
      'status-mark-running-color',
      'status-mark-success-fill',
      'status-mark-success-color',
      'status-mark-success-check-scale',
      'status-mark-success-check-width',
      'status-mark-success-pop-duration',
      'status-mark-error-fill',
      'status-mark-error-sign-color',
    ],
  },
};
