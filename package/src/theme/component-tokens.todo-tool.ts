import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const TODO_TOOL_COMPONENT_TOKENS = {
  'todo-tool-gap': {
    component: 'TodoTool',
    kind: 'length',
    description:
      'Space between the rows of the to-do list, and between the list, its header and the Show all row',
  },
  'todo-tool-padding': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding between the edge of the to-do list and its content',
  },
  'todo-tool-border-width': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Width of the outline around the to-do list',
  },
  'todo-tool-radius': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Corner radius of the to-do list surface',
  },
  'todo-tool-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Background of the to-do list surface',
  },
  'todo-tool-shadow': {
    component: 'TodoTool',
    kind: 'shadow',
    description: 'Shadow of the to-do list surface',
  },
  'todo-tool-placeholder-padding': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding around the line shown while the to-do list is being written',
  },
  'todo-tool-header-height': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Smallest height of the to-do list header with the title and the counter',
  },
  'todo-tool-header-padding': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding inside the to-do list header',
  },
  'todo-tool-list-padding-top': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Space above the first to-do',
  },
  'todo-tool-row-padding-block': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding above and below the text of a to-do',
  },
  'todo-tool-row-padding-block-touch': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding above and below the text of a to-do on a touch screen',
  },
  'todo-tool-row-padding-inline': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding to the left and right of a to-do',
  },
  'todo-tool-mark-size': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Diameter of the status mark of a to-do',
  },
  'todo-tool-mark-gap': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Space between the status mark of a to-do and its text',
  },
  'todo-tool-mark-border-width': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Width of the ring of a status mark',
  },
  'todo-tool-pending-ring-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the ring of a to-do that has not started',
  },
  'todo-tool-pending-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Fill of the mark of a to-do that has not started',
  },
  'todo-tool-done-ring-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the ring of a finished to-do',
  },
  'todo-tool-done-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Fill of the mark of a finished to-do',
  },
  'todo-tool-done-glyph-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the check of a finished to-do',
  },
  'todo-tool-glyph-size': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Size of the check inside the mark of a finished to-do',
  },
  'todo-tool-check-stroke': {
    component: 'TodoTool',
    kind: 'number',
    description: 'Stroke width of the check of a finished to-do, in units of its 24 unit box',
  },
  'todo-tool-running-ring-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the ring of the to-do in progress',
  },
  'todo-tool-running-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the spinner of the to-do in progress',
  },
  'todo-tool-arrow-display': {
    component: 'TodoTool',
    kind: 'other',
    description: 'Whether the to-do in progress shows an arrow in its ring, `none` hides it',
  },
  'todo-tool-spinner-display': {
    component: 'TodoTool',
    kind: 'other',
    description: 'Whether the to-do in progress shows a spinner, `none` hides it',
  },
  'todo-tool-rail-width': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Width of the line that joins the status marks',
  },
  'todo-tool-rail-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the line that joins the status marks',
  },
  'todo-tool-rail-done-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the line under a finished to-do',
  },
  'todo-tool-text-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the to-do in progress',
  },
  'todo-tool-dimmed-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of finished and not started to-dos',
  },
  'todo-tool-done-decoration': {
    component: 'TodoTool',
    kind: 'other',
    description: 'Text decoration of a finished to-do, `none` removes the strike',
  },
  'todo-tool-activity-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the present-tense status next to the to-do in progress',
  },
  'todo-tool-count-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the `2/5` counter of finished todos in the header',
  },
  'todo-tool-owner-height': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Height of the chip with the name of the agent working on a to-do',
  },
  'todo-tool-owner-margin-block': {
    component: 'TodoTool',
    kind: 'length',
    description:
      'Margin above and below the owner chip, a negative value keeps a taller chip inside the line',
  },
  'todo-tool-owner-padding-inline': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Padding to the left and right of the owner chip',
  },
  'todo-tool-owner-border-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the outline of the owner chip',
  },
  'todo-tool-owner-radius': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Corner radius of the owner chip',
  },
  'todo-tool-owner-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Background of the owner chip',
  },
  'todo-tool-owner-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the owner chip',
  },
  'todo-tool-owner-font-size': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Font size of the owner chip',
  },
  'todo-tool-owner-line-height': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Line height of the owner chip',
  },
  'todo-tool-blocked-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the note that names the todos a to-do waits for',
  },
  'todo-tool-footer-padding-top': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Space above the error or the interrupted note under the to-do list',
  },
  'todo-tool-note-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the note that says the to-do update was interrupted',
  },
  'todo-tool-toggle-inset': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Space before the summary of hidden to-dos and the Show all button',
  },
  'todo-tool-toggle-dot-display': {
    component: 'TodoTool',
    kind: 'other',
    description: 'Whether the Show all row has a dot under the status marks, `none` hides it',
  },
  'todo-tool-agent-height': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Height of the agent chip in the header',
  },
  'todo-tool-agent-padding-inline': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Inline padding of the agent chip in the header, start and end',
  },
  'todo-tool-agent-radius': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Corner radius of the agent chip in the header',
  },
  'todo-tool-agent-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Background of the agent chip in the header',
  },
  'todo-tool-agent-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the agent chip in the header',
  },
  'todo-tool-icon-size': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Size of the tile that holds the icon before a to-do',
  },
  'todo-tool-icon-offset': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Shift of the icon tile from the top of the to-do row',
  },
  'todo-tool-icon-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Background of the tile behind the icon of a to-do',
  },
  'todo-tool-icon-shadow': {
    component: 'TodoTool',
    kind: 'shadow',
    description: 'Shadow of the tile behind the icon of a to-do',
  },
  'todo-tool-icon-glyph-size': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Size of an svg or img icon inside its tile',
  },
  'todo-tool-approval-ring-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the dashed ring of a to-do that waits for approval',
  },
  'todo-tool-approval-height': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Height of the Approval badge of a to-do',
  },
  'todo-tool-approval-radius': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Corner radius of the Approval badge of a to-do',
  },
  'todo-tool-approval-bg': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Background of the Approval badge of a to-do',
  },
  'todo-tool-approval-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the Approval badge of a to-do',
  },
  'todo-tool-description-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the second line under a to-do',
  },
  'todo-tool-duration-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of the duration on the right of a to-do',
  },
  'todo-tool-substeps-margin-top': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Space between a to-do and the list of its sub-steps',
  },
  'todo-tool-substep-height': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Minimum height of a sub-step row',
  },
  'todo-tool-substep-gap': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Space between the dot of a sub-step and its text',
  },
  'todo-tool-substep-dot-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the dot of a finished or pending sub-step',
  },
  'todo-tool-substep-active-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Color of the dot of the sub-step in progress',
  },
  'todo-tool-substep-color': {
    component: 'TodoTool',
    kind: 'color',
    description: 'Text color of finished and pending sub-steps',
  },
  'todo-tool-substep-meta-font-size': {
    component: 'TodoTool',
    kind: 'length',
    description: 'Font size of the fact on the right of a sub-step',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const TODO_TOOL_TOKEN_FILES: AeComponentTokenFiles = {
  TodoTool: {
    prefix: 'todo-tool-',
    files: ['tools/TodoTool.module.css'],
  },
};
