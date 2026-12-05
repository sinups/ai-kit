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
  'generic-tool-fallback-icon-display': {
    component: 'GenericTool',
    kind: 'other',
    description:
      'Display of the icon column of a row given no icon, none by default and flex in Modern',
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
    shared: ['tool-label-color', 'tool-label-weight'],
  },
  McpTool: {
    prefix: 'mcp-tool-row-',
    files: ['tools/McpTool.module.css'],
  },
  BashTool: {
    prefix: 'bash-tool-',
    files: ['tools/BashTool.module.css'],
    shared: TOOL_CALL_HEADER_TOKENS,
  },
  SearchTool: {
    prefix: 'search-tool-',
    files: ['tools/SearchTool.module.css'],
    shared: TOOL_CALL_HEADER_TOKENS,
  },
  ToolGroup: {
    prefix: 'tool-group-',
    files: ['tools/ToolGroup.module.css'],
    shared: ['stream-rows', ...TOOL_ROW_BASE_CARD],
  },
};
