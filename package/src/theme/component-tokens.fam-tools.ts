import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';
import { TOOL_CALL_HEADER_TOKENS } from './component-tokens.tools';

export const FAM_TOOLS_COMPONENT_TOKENS = {
  'elicitation-form-bg': {
    component: 'ElicitationForm',
    kind: 'color',
    description: 'Background of the elicitation card and its body',
  },
  'elicitation-form-shadow': {
    component: 'ElicitationForm',
    kind: 'shadow',
    description: 'Shadow of the elicitation card, used to draw its edge without a border',
  },
  'elicitation-form-border-color': {
    component: 'ElicitationForm',
    kind: 'color',
    description: 'Border color of the elicitation card',
  },
  'elicitation-form-bar-bg': {
    component: 'ElicitationForm',
    kind: 'color',
    description: 'Background of the header and the footer of the elicitation card',
  },
  'elicitation-form-header-min-height': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Minimum height of the header with the server name',
  },
  'elicitation-form-header-padding': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Padding of the header with the server name',
  },
  'elicitation-form-body-padding': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Padding around the message and the fields of the elicitation card',
  },
  'elicitation-form-footer-min-height': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Minimum height of the footer with the answer buttons',
  },
  'elicitation-form-footer-padding': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Padding of the footer with the answer buttons and the decision',
  },
  'elicitation-form-icon-display': {
    component: 'ElicitationForm',
    kind: 'other',
    description:
      'Display of the bare icon before the server name, none hides it in favor of the tile',
  },
  'elicitation-form-tile-display': {
    component: 'ElicitationForm',
    kind: 'other',
    description: 'Display of the icon tile before the server name, none by default',
  },
  'elicitation-form-icon-size': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Size of the form or link icon before the server name',
  },
  'elicitation-form-icon-color': {
    component: 'ElicitationForm',
    kind: 'color',
    description: 'Color of the form or link icon before the server name',
  },
  'elicitation-form-icon-stroke': {
    component: 'ElicitationForm',
    kind: 'number',
    description: 'Stroke width of the form or link icon before the server name',
  },
  'elicitation-form-title-font-size': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Font size of the server name in the header',
  },
  'elicitation-form-title-line-height': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Line height of the server name in the header',
  },
  'elicitation-form-title-color': {
    component: 'ElicitationForm',
    kind: 'color',
    description: 'Text color of the server name in the header',
  },
  'elicitation-form-tile-size': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Size of the icon tile before the server name',
  },
  'elicitation-form-tile-icon-size': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Size of the glyph inside the header tile',
  },
  'elicitation-form-option-font-size': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Font size of the radio and checkbox option labels',
  },
  'elicitation-form-option-line-height': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Line height of the radio and checkbox option labels',
  },
  'elicitation-form-action-height': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Height of the footer buttons: cancel, decline, submit and open link',
  },
  'elicitation-form-action-padding-x': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Horizontal padding of the footer buttons',
  },
  'elicitation-form-action-font-size': {
    component: 'ElicitationForm',
    kind: 'length',
    description: 'Font size of the footer buttons',
  },
  'subagent-tool-elapsed-color': {
    component: 'SubagentTool',
    kind: 'color',
    description: 'Color of the elapsed time at the end of the sub-agent row',
  },
  'subagent-tool-list-gap': {
    component: 'SubagentTool',
    kind: 'length',
    description: 'Space between the nested tool rows of a sub-agent',
  },
  'subagent-tool-list-padding': {
    component: 'SubagentTool',
    kind: 'length',
    description: 'Padding around the list of nested tool rows of a sub-agent',
  },
  'subagent-tool-list-padding-stream': {
    component: 'SubagentTool',
    kind: 'length',
    description: 'Padding around the nested tool rows while a long sub-agent run streams',
  },
  'subagent-tool-stream-max-height': {
    component: 'SubagentTool',
    kind: 'length',
    description: 'Height the nested list is held at while more than five tools stream in',
  },
  'generic-tool-icon-color': {
    component: 'GenericTool',
    kind: 'color',
    description: 'Color of the tool icon before the title of a generic tool row',
  },
  'generic-tool-look-icon-display': {
    component: 'GenericTool',
    kind: 'other',
    description:
      'Display of the look-only icon (`lookIcon`) of a row given no icon, none by default and flex in Modern',
  },
  'generic-tool-status-mark-display': {
    component: 'GenericTool',
    kind: 'other',
    description:
      'Display of the status mark at the end of a generic tool row, none by default and inline-flex in Modern',
  },
  'generic-tool-icon-size': {
    component: 'GenericTool',
    kind: 'length',
    description: 'Side of the leading icon of a generic tool row',
  },
  'generic-tool-gap': {
    component: 'GenericTool',
    kind: 'length',
    description: 'Gap between the icon, label and detail of a generic tool row',
  },
  'generic-tool-min-height': {
    component: 'GenericTool',
    kind: 'length',
    description: 'Minimum height of a generic tool row, 44px in Modern where the row is a card',
  },
  'generic-tool-padding-inline': {
    component: 'GenericTool',
    kind: 'length',
    description: 'Inline padding of a generic tool row, 14px in Modern',
  },
  'generic-tool-bg': {
    component: 'GenericTool',
    kind: 'color',
    description:
      'Background of a generic tool row, transparent by default and the tool surface in Modern',
  },
  'generic-tool-shadow': {
    component: 'GenericTool',
    kind: 'shadow',
    description: 'Shadow of a generic tool row, none by default and the card shadow in Modern',
  },
  'mcp-tool-row-icon-display': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Display of the server icon before the title of an MCP row, none by default and flex in Modern',
  },
  'mcp-tool-row-icon-color': {
    component: 'McpTool',
    kind: 'color',
    description: 'Color of the server icon before the title of an MCP row',
  },
  'mcp-tool-row-status-mark-display': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Display of the status mark at the end of an MCP row, none by default and inline-flex in Modern',
  },
  'mcp-tool-row-icon-size': {
    component: 'McpTool',
    kind: 'length',
    description: 'Side of the leading icon of an MCP row',
  },
  'mcp-tool-row-gap': {
    component: 'McpTool',
    kind: 'length',
    description: 'Gap between the icon, label and detail of an MCP row',
  },
  'mcp-tool-row-min-height': {
    component: 'McpTool',
    kind: 'length',
    description: 'Minimum height of an MCP row, 44px in Modern where the row is a card',
  },
  'mcp-tool-row-padding': {
    component: 'McpTool',
    kind: 'length',
    description: 'Padding of an MCP row, 12px 14px in Modern',
  },
  'mcp-tool-row-open-padding-bottom': {
    component: 'McpTool',
    kind: 'length',
    description:
      'Bottom padding of an MCP row that is open or shows result lines, 12px in Modern so the panel does not touch the card edge',
  },
  'mcp-tool-row-bg': {
    component: 'McpTool',
    kind: 'color',
    description: 'Background of an MCP row, transparent by default and the tool surface in Modern',
  },
  'mcp-tool-row-shadow': {
    component: 'McpTool',
    kind: 'shadow',
    description: 'Shadow of an MCP row, none by default and the card shadow in Modern',
  },
  'mcp-tool-row-interrupted-display': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Display of an interrupted MCP row, inline by default and flex in Modern so its icon lines up',
  },
  'bash-tool-header-gap': {
    component: 'BashTool',
    kind: 'length',
    description: 'Gap between the terminal icon and the title in the command card header',
  },
  'bash-tool-icon-display': {
    component: 'BashTool',
    kind: 'other',
    description: 'Display of the terminal icon before the title, none by default',
  },
  'bash-tool-icon-size': {
    component: 'BashTool',
    kind: 'length',
    description: 'Size of the terminal icon before the title',
  },
  'bash-tool-icon-color': {
    component: 'BashTool',
    kind: 'color',
    description: 'Color of the terminal icon before the title',
  },
  'bash-tool-title-color': {
    component: 'BashTool',
    kind: 'color',
    description: 'Color of the finished command title, Ran command: ls',
  },
  'bash-tool-title-weight': {
    component: 'BashTool',
    kind: 'number',
    description: 'Font weight of the finished command title',
  },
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
  'search-tool-icon-color': {
    component: 'SearchTool',
    kind: 'color',
    description: 'Color of the Grep or Glob icon before the row label',
  },
  'search-tool-status-mark-display': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Display of the status mark at the end of a search row, none by default and inline-flex in Modern',
  },
  'search-tool-icon-size': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Side of the leading icon of a search row',
  },
  'search-tool-gap': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Gap between the icon, label and detail of a search row',
  },
  'search-tool-min-height': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Minimum height of a search row, 44px in Modern where the row is a card',
  },
  'search-tool-padding': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Padding of a search row, 12px 14px in Modern',
  },
  'search-tool-open-padding-bottom': {
    component: 'SearchTool',
    kind: 'length',
    description:
      'Bottom padding of an open search row, 12px in Modern so the panel does not touch the card edge',
  },
  'search-tool-bg': {
    component: 'SearchTool',
    kind: 'color',
    description:
      'Background of a search row, transparent by default and the tool surface in Modern',
  },
  'search-tool-shadow': {
    component: 'SearchTool',
    kind: 'shadow',
    description: 'Shadow of a search row, none by default and the card shadow in Modern',
  },
  'shell-output-compact-log-bg': {
    component: 'ShellOutput',
    kind: 'color',
    description:
      'Fill of the log in the compact variant inside a parent card, `transparent` lets the card surface show through',
  },
  'shell-output-compact-log-radius': {
    component: 'ShellOutput',
    kind: 'length',
    description: 'Corner radius of the log in the compact variant',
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
} as const satisfies Record<string, AeComponentTokenMeta>;

const TOOL_ROW_BASE_CARD = ['tool-row-base-icon-size', 'tool-row-base-gap'];

export const FAM_TOOLS_TOKEN_FILES: AeComponentTokenFiles = {
  ElicitationForm: {
    prefix: 'elicitation-form-',
    files: ['elicitation/ElicitationForm.module.css'],
  },
  SubagentTool: {
    prefix: 'subagent-tool-',
    files: ['tools/SubagentTool.module.css'],
    shared: TOOL_ROW_BASE_CARD,
  },
  GenericTool: {
    prefix: 'generic-tool-',
    files: ['tools/GenericTool.module.css'],
    shared: ['tool-label-color', 'tool-label-weight', ...TOOL_ROW_BASE_CARD],
  },
  McpTool: {
    prefix: 'mcp-tool-row-',
    files: ['tools/McpTool.module.css'],
    shared: TOOL_ROW_BASE_CARD,
  },
  BashTool: {
    prefix: 'bash-tool-',
    files: ['tools/BashTool.module.css'],
    shared: TOOL_CALL_HEADER_TOKENS,
  },
  SearchTool: {
    prefix: 'search-tool-',
    files: ['tools/SearchTool.module.css'],
    shared: [...TOOL_CALL_HEADER_TOKENS, ...TOOL_ROW_BASE_CARD],
  },
  ToolGroup: {
    prefix: 'tool-group-',
    files: ['tools/ToolGroup.module.css'],
    shared: ['stream-rows', ...TOOL_ROW_BASE_CARD],
  },
};
