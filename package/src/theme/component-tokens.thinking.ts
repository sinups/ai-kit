import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const THINKING_COMPONENT_TOKENS = {
  'tool-row-base-detail-color': {
    component: 'ToolRowBase',
    kind: 'color',
    description: 'Color of the detail text after the label of a tool row',
  },
  'tool-row-base-label-font-weight': {
    component: 'ToolRowBase',
    kind: 'number',
    description: 'Font weight of the label of a tool row when no parent sets its own',
  },
  'tool-row-base-min-height': {
    component: 'ToolRowBase',
    kind: 'length',
    description: 'Minimum height of the visible row that the focus ring follows',
  },
  'tool-row-base-padding-inline': {
    component: 'ToolRowBase',
    kind: 'length',
    description: 'Horizontal padding inside the visible row of a tool row',
  },
  'tool-row-base-gap': {
    component: 'ToolRowBase',
    kind: 'length',
    description:
      'Space between the icon, the label, the detail and the trailing content of a tool row',
  },
  'tool-row-base-icon-size': {
    component: 'ToolRowBase',
    kind: 'length',
    description: 'Side of the icon slot before the label of a tool row',
  },
  'tool-row-base-chevron-size': {
    component: 'ToolRowBase',
    kind: 'length',
    description: 'Side of the chevron of an expandable tool row',
  },
  'tool-row-base-chevron-stroke': {
    component: 'ToolRowBase',
    kind: 'number',
    description: 'Stroke width of the chevron of an expandable tool row',
  },
  'tool-row-base-trigger-width': {
    component: 'ToolRowBase',
    kind: 'length',
    description:
      'Width of the button of an expandable tool row, fit-content keeps clicks and hover to the visible row',
  },
  'tool-row-base-chevron-color': {
    component: 'ToolRowBase',
    kind: 'color',
    description: 'Color of the chevron of an expandable tool row at rest',
  },
  'tool-row-base-chevron-hover-color': {
    component: 'ToolRowBase',
    kind: 'color',
    description: 'Color of the chevron while the pointer is over an expandable tool row',
  },
  'tool-row-base-chevron-opacity': {
    component: 'ToolRowBase',
    kind: 'number',
    description:
      'Opacity of the chevron at rest; hover, keyboard focus and touch screens always show it',
  },
  'tool-row-base-label-hover-opacity': {
    component: 'ToolRowBase',
    kind: 'number',
    description: 'Opacity of the label while the pointer is over an expandable tool row',
  },
  'tool-row-base-content-grow': {
    component: 'ToolRowBase',
    kind: 'number',
    description:
      'Flex grow of the label, detail and trailing content of a tool row; 1 pushes the trailing content to the right edge',
  },
  'tool-row-base-body-gap': {
    component: 'ToolRowBase',
    kind: 'length',
    description:
      'Space between the row and its collapsible body, kept even while the body is closed; Modern sets 0 so every row is the same height',
  },
  'tool-row-base-body-offset': {
    component: 'ToolRowBase',
    kind: 'length',
    description:
      'Space above the opened body of an expandable tool row, inside the part that unfolds',
  },
  'tool-row-base-row-grow': {
    component: 'ToolRowBase',
    kind: 'number',
    description:
      'Flex grow of the row inside the toggle of an expandable tool row; 1 lets the row and its chevron span the whole card',
  },
  'tool-row-base-chevron-rotate': {
    component: 'ToolRowBase',
    kind: 'other',
    description:
      'Extra rotation of the chevron of a closed expandable tool row, added to the built-in turn; 0deg points it right',
  },
  'tool-row-base-chevron-open-rotate': {
    component: 'ToolRowBase',
    kind: 'other',
    description:
      'Extra rotation of the chevron of an open expandable tool row, added to the built-in 90deg turn',
  },
  'tool-activity-font-size': {
    component: 'ToolActivity',
    kind: 'length',
    description: 'Font size of the elapsed time and progress at the end of a tool row',
  },
  'tool-activity-color': {
    component: 'ToolActivity',
    kind: 'color',
    description: 'Color of the elapsed time and progress at the end of a tool row',
  },
  'thinking-tool-inset': {
    component: 'ThinkingTool',
    kind: 'length',
    description:
      'Start padding of the opened steps, so the timeline sits under the mark of a padded row',
  },
  'thinking-tool-steps-padding': {
    component: 'ThinkingTool',
    kind: 'length',
    description:
      'Padding around the list of reasoning steps under the row; its bottom is the space above the finished line',
  },
  'thinking-tool-mark-size': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Side of the box of the nine-square mark before the label',
  },
  'thinking-tool-mark-inset': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Padding inside the box of the mark around its grid of squares',
  },
  'thinking-tool-mark-spread': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Extra space added between the squares of the mark on top of their 1px gap',
  },
  'thinking-tool-single-indent': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Start padding of a thought that is a single paragraph',
  },
  'thinking-tool-line-draw-duration': {
    component: 'ThinkingTool',
    kind: 'duration',
    description: 'How long the timeline of a new step takes to draw down, 0ms keeps it static',
  },
  'thinking-tool-finished-mark-size': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Side of the check disc of the finished line',
  },
  'thinking-tool-step-gap': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Space between two reasoning steps',
  },
  'thinking-tool-step-indent': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Start padding of a reasoning step, the width of the timeline column',
  },
  'thinking-tool-step-line-height': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Line height of the text of a reasoning step',
  },
  'thinking-tool-step-color': {
    component: 'ThinkingTool',
    kind: 'color',
    description: 'Color of the text of a reasoning step, its bold lead included',
  },
  'thinking-tool-step-active-color': {
    component: 'ThinkingTool',
    kind: 'color',
    description: 'Color of the text of the step the model is writing now',
  },
  'thinking-tool-node-center': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Distance from the start edge to the center of the dots and the timeline',
  },
  'thinking-tool-dot-size': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Side of the dot of a finished reasoning step',
  },
  'thinking-tool-dot-color': {
    component: 'ThinkingTool',
    kind: 'color',
    description: 'Color of the dot of a finished reasoning step',
  },
  'thinking-tool-dot-active-size': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Side of the accent mark of the step the model is writing now',
  },
  'thinking-tool-dot-active-radius': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Corner radius of the accent mark of the step the model is writing now',
  },
  'thinking-tool-line-top': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Offset from the top of a step to the start of the timeline below its dot',
  },
  'thinking-tool-line-bottom': {
    component: 'ThinkingTool',
    kind: 'length',
    description:
      'Offset from the bottom of a step to the end of the timeline, negative to reach the next dot',
  },
  'thinking-tool-line-color': {
    component: 'ThinkingTool',
    kind: 'color',
    description: 'Color of the timeline between reasoning steps',
  },
  'thinking-tool-finished-display': {
    component: 'ThinkingTool',
    kind: 'other',
    description: 'Display of the finished line with a check under the last step, none hides it',
  },
  'thinking-tool-source-mark-size': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Size of the search icon in front of the Searched step',
  },
  'thinking-tool-source-height': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Height of a source chip of the Searched step on a mouse screen',
  },
  'thinking-tool-source-bg': {
    component: 'ThinkingTool',
    kind: 'color',
    description: 'Background of a source chip of the Searched step',
  },
  'thinking-tool-source-gap': {
    component: 'ThinkingTool',
    kind: 'length',
    description: 'Space between the source chips of the Searched step',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const THINKING_TOKEN_FILES: AeComponentTokenFiles = {
  ToolRowBase: {
    prefix: 'tool-row-base-',
    files: ['ToolRowBase/ToolRowBase.module.css'],
    shared: ['tool-label-weight', 'tool-label-color', 'detail-lines'],
  },
  ToolActivity: {
    prefix: 'tool-activity-',
    files: ['tools/ToolActivity.module.css'],
  },
  ThinkingTool: {
    prefix: 'thinking-tool-',
    files: ['tools/ThinkingTool.module.css'],
    shared: [
      'markdown-text-color',
      'markdown-line-height',
      'tool-row-base-min-height',
      'tool-row-base-padding-inline',
      'tool-row-base-gap',
      'tool-row-base-icon-size',
      'tool-row-base-chevron-size',
      'tool-row-base-chevron-stroke',
      'tool-row-base-trigger-width',
      'tool-row-base-chevron-opacity',
      'tool-row-base-chevron-color',
      'tool-row-base-chevron-hover-color',
      'tool-row-base-label-hover-opacity',
      'tool-activity-font-size',
      'tool-activity-color',
    ],
  },
};
