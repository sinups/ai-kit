import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_DELEGATE_COMPONENT_TOKENS = {
  'delegate-board-body-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of the pile and agents area under the bar of a delegate board',
  },
  'delegate-board-bar-height': {
    component: 'DelegateBoard',
    kind: 'length',
    description:
      'Minimum height of the bar with the title, hint and Auto switch of a delegate board',
  },
  'delegate-board-bar-padding': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Padding of the bar of a delegate board',
  },
  'delegate-board-bar-gap': {
    component: 'DelegateBoard',
    kind: 'length',
    description:
      'Gap between the glyph, title, hint and Auto switch in the bar of a delegate board',
  },
  'delegate-board-spark-color': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Colour of the spark glyph in front of the title of a delegate board',
  },
  'delegate-board-pile-width': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Width of the Unassigned column next to the agents of a delegate board',
  },
  'delegate-board-pile-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of the Unassigned well of a delegate board',
  },
  'delegate-board-pile-ring': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description: 'Inset ring around the Unassigned well of a delegate board',
  },
  'delegate-board-zone-ring': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description:
      'Ring every drop zone (agent rows, Unassigned) gets while a task is dragged in a delegate board',
  },
  'delegate-board-head-font-weight': {
    component: 'DelegateBoard',
    kind: 'number',
    description: 'Font weight of the Unassigned and Agents headings of a delegate board',
  },
  'delegate-board-task-radius': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Corner radius of an unassigned task card of a delegate board',
  },
  'delegate-board-task-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of an unassigned task card of a delegate board',
  },
  'delegate-board-task-shadow': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description: 'Ring or shadow of an unassigned task card of a delegate board',
  },
  'delegate-board-task-hover-shadow': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description: 'Ring or shadow of a task card or queued chip under the mouse in a delegate board',
  },
  'delegate-board-row-radius': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Corner radius of an agent row and its drop target in a delegate board',
  },
  'delegate-board-tile-size': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Size of the tile with the model mark or avatar of an agent in a delegate board',
  },
  'delegate-board-tile-radius': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Corner radius of the agent tile of a delegate board',
  },
  'delegate-board-tile-icon-size': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Size of the model mark or avatar glyph inside the agent tile of a delegate board',
  },
  'delegate-board-preview-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of the hand-off preview tag (+20m until 00:18) of a delegate board',
  },
  'delegate-board-preview-shadow': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description: 'Ring or shadow of the hand-off preview tag of a delegate board',
  },
  'delegate-board-chip-height': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Height of a task chip in the queue of an agent in a delegate board',
  },
  'delegate-board-chip-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of a queued task chip in a delegate board',
  },
  'delegate-board-chip-shadow': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description: 'Ring or shadow of a queued task chip in a delegate board',
  },
  'delegate-board-running-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of the running task chip, the first in a queue, of a delegate board',
  },
  'delegate-board-running-color': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Text and spinner colour of the running task chip of a delegate board',
  },
  'delegate-board-count-height': {
    component: 'DelegateBoard',
    kind: 'length',
    description:
      'Height and minimum width of the count chip next to the Unassigned heading of a delegate board',
  },
  'delegate-board-count-padding': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Inline padding of the Unassigned count chip of a delegate board',
  },
  'delegate-board-count-bg': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Background of the Unassigned count chip of a delegate board',
  },
  'delegate-board-count-shadow': {
    component: 'DelegateBoard',
    kind: 'shadow',
    description: 'Ring or shadow of the Unassigned count chip of a delegate board',
  },
  'delegate-board-count-font-size': {
    component: 'DelegateBoard',
    kind: 'length',
    description: 'Font size of the Unassigned count chip of a delegate board',
  },
  'delegate-board-count-color': {
    component: 'DelegateBoard',
    kind: 'color',
    description: 'Text colour of the Unassigned count chip of a delegate board',
  },
  'delegate-board-tool-size': {
    component: 'DelegateBoard',
    kind: 'length',
    description:
      'Size of the tool marks before the estimate of a task card or queued chip of a delegate board',
  },
  'delegate-board-task-meta-height': {
    component: 'DelegateBoard',
    kind: 'length',
    description:
      'Minimum height of the line with the tool marks and estimate under a task title of a delegate board',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_DELEGATE_TOKEN_FILES: AeComponentTokenFiles = {
  DelegateBoard: {
    prefix: 'delegate-board-',
    files: ['DelegateBoard/DelegateBoard.module.css', 'DelegateBoard/DelegateBoard.tsx'],
  },
};
