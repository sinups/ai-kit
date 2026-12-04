import type { AeComponentTokenMeta } from './component-tokens';

export const TOOL_CALL_HEADER_TOKENS = [
  'tool-call-header-min-height',
  'tool-call-header-padding',
  'tool-call-header-font-size',
  'tool-call-header-line-height',
];

export const TOOLS_COMPONENT_TOKENS = {
  'bash-tool-body-bg': {
    component: 'BashTool',
    kind: 'color',
    description: 'Background of the block with the command and its output',
  },
  'bash-tool-body-border-top': {
    component: 'BashTool',
    kind: 'other',
    description: 'Line between the header and the block with the command, as a border shorthand',
  },
  'bash-tool-body-line-height': {
    component: 'BashTool',
    kind: 'length',
    description: 'Line height of the command and its output',
  },
  'bash-tool-body-margin': {
    component: 'BashTool',
    kind: 'length',
    description: 'Space between the edges of the card and the block with the command',
  },
  'bash-tool-body-padding': {
    component: 'BashTool',
    kind: 'length',
    description: 'Padding inside the block with the command and its output',
  },
  'bash-tool-body-radius': {
    component: 'BashTool',
    kind: 'length',
    description: 'Corner radius of the block with the command and its output',
  },
  'bash-tool-body-shadow': {
    component: 'BashTool',
    kind: 'shadow',
    description: 'Shadow of the block with the command, used to draw its outline',
  },
  'bash-tool-header-height': {
    component: 'BashTool',
    kind: 'length',
    description:
      'Height of the header of a command card; auto lets it grow from its minimum height',
  },
  'bash-tool-output-max-height': {
    component: 'BashTool',
    kind: 'length',
    description: 'Height after which the plain text output is cut off',
  },
  'bash-tool-prompt-color': {
    component: 'BashTool',
    kind: 'color',
    description: 'Color of the prompt sign before the command',
  },
  'search-tool-header-border-bottom': {
    component: 'SearchTool',
    kind: 'other',
    description: 'Line under the header of the results panel, as a border shorthand',
  },
  'search-tool-header-height': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Height of the header of a search card; auto lets it grow from its minimum height',
  },
  'search-tool-header-shadow': {
    component: 'SearchTool',
    kind: 'shadow',
    description: 'Shadow of the header of a search card, used to draw the line under it',
  },
  'search-tool-item-radius': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Corner radius of one result in the list',
  },
  'search-tool-list-bg': {
    component: 'SearchTool',
    kind: 'color',
    description: 'Background of the list of results',
  },
  'tool-group-elapsed-color': {
    component: 'ToolGroup',
    kind: 'color',
    description: 'Color of the elapsed time next to the group label',
  },
  'tool-group-list-gap': {
    component: 'ToolGroup',
    kind: 'length',
    description:
      'Space between the rows of the group; a length with a unit, it is also used to compute the height of a streaming list',
  },
  'tool-group-list-padding': {
    component: 'ToolGroup',
    kind: 'length',
    description: 'Padding around the rows of the group',
  },
  'tool-group-list-padding-stream': {
    component: 'ToolGroup',
    kind: 'length',
    description: 'Padding around the rows while the group is a scrolling streaming list',
  },
  'tool-group-stream-row-height': {
    component: 'ToolGroup',
    kind: 'length',
    description: 'Height of one row used to compute the height of a streaming list',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;
