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
  'subagent-tool-chevron-rotate': {
    component: 'SubagentTool',
    kind: 'other',
    description:
      'Extra rotation of the header chevron while the sub-agent is closed; 0deg points it right, Modern sets 90deg so it points down',
  },
  'subagent-tool-chevron-open-rotate': {
    component: 'SubagentTool',
    kind: 'other',
    description:
      'Extra rotation of the header chevron while the sub-agent is open, added to the built-in 90deg turn; Modern sets 180deg so it points up',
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
  'generic-tool-content-grow': {
    component: 'GenericTool',
    kind: 'number',
    description:
      'Whether the title, subtitle and status mark of a generic row fill its width, 1 in Modern puts the mark at the end',
  },
  'generic-tool-trail-display': {
    component: 'GenericTool',
    kind: 'other',
    description:
      'Display of the cluster of trailing content and status mark, contents by default and inline-flex in Modern',
  },
  'generic-tool-duration-display': {
    component: 'GenericTool',
    kind: 'other',
    description:
      'Display of the time a finished call of a generic tool row took, after the status mark; none by default, inline in Modern',
  },
  'generic-tool-duration-offset': {
    component: 'GenericTool',
    kind: 'length',
    description:
      'Start margin of the finished time of a generic tool row that brings it closer to the status mark than the row gap, 0 by default',
  },
  'generic-tool-settled-trail-display': {
    component: 'GenericTool',
    kind: 'other',
    description:
      'Display of the trailing content of a finished call of a generic tool row whose time is known; contents by default, none in Modern, where the time after the mark replaces it',
  },
  'action-row-icon-color': {
    component: 'ActionRow',
    kind: 'color',
    description: 'Color of the look-only tool icon of an action row',
  },
  'action-row-look-icon-display': {
    component: 'ActionRow',
    kind: 'other',
    description:
      'Display of the look-only tool icon of an action row, none by default and flex in Modern',
  },
  'action-row-status-mark-display': {
    component: 'ActionRow',
    kind: 'other',
    description:
      'Display of the spinner or check at the end of an action row, none by default and inline-flex in Modern',
  },
  'action-row-icon-size': {
    component: 'ActionRow',
    kind: 'length',
    description: 'Side of the leading icon of an action row',
  },
  'action-row-gap': {
    component: 'ActionRow',
    kind: 'length',
    description: 'Gap between the icon, label and status mark of an action row',
  },
  'action-row-content-grow': {
    component: 'ActionRow',
    kind: 'number',
    description:
      'Whether the label and status mark of an action row fill its width, 1 in Modern puts the mark at the end',
  },
  'action-row-min-height': {
    component: 'ActionRow',
    kind: 'length',
    description: 'Minimum height of an action row, 44px in Modern where the row is a card',
  },
  'action-row-padding-inline': {
    component: 'ActionRow',
    kind: 'length',
    description: 'Inline padding of an action row, 14px in Modern',
  },
  'action-row-bg': {
    component: 'ActionRow',
    kind: 'color',
    description:
      'Background of an action row, transparent by default and the tool surface in Modern',
  },
  'action-row-shadow': {
    component: 'ActionRow',
    kind: 'shadow',
    description: 'Shadow of an action row, none by default and the card shadow in Modern',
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
  'mcp-tool-row-padding-inline': {
    component: 'McpTool',
    kind: 'length',
    description: 'Inline padding of the MCP row, 14px in Modern so the whole card is the button',
  },
  'mcp-tool-row-content-grow': {
    component: 'McpTool',
    kind: 'number',
    description:
      'Whether the label, detail and status mark of an MCP row fill its width, 1 in Modern puts the mark at the end',
  },
  'mcp-tool-row-row-grow': {
    component: 'McpTool',
    kind: 'number',
    description:
      'Whether the clickable row of an expandable MCP call fills the card width, 1 in Modern',
  },
  'mcp-tool-row-chevron-rotate': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Extra rotation of the chevron of a closed MCP row, 90deg in Modern so it points down',
  },
  'mcp-tool-row-chevron-open-rotate': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Extra rotation of the chevron of an open MCP row, 180deg in Modern so it points up',
  },
  'mcp-tool-row-body-inset': {
    component: 'McpTool',
    kind: 'length',
    description:
      'Inline inset of the arguments, output and result lines under an MCP row, 14px in Modern',
  },
  'mcp-tool-row-body-shadow': {
    component: 'McpTool',
    kind: 'shadow',
    description: 'Shadow of the opened body of an MCP row, a hairline at its top in Modern',
  },
  'mcp-tool-row-trail-display': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Display of the cluster of elapsed time and status mark, contents by default and inline-flex in Modern',
  },
  'mcp-tool-row-duration-display': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Display of the time a finished call of an MCP tool row took, after the status mark; none by default, inline in Modern',
  },
  'mcp-tool-row-duration-offset': {
    component: 'McpTool',
    kind: 'length',
    description:
      'Start margin of the finished time of an MCP tool row that brings it closer to the status mark than the row gap, 0 by default',
  },
  'mcp-tool-row-settled-trail-display': {
    component: 'McpTool',
    kind: 'other',
    description:
      'Display of the trailing content of a finished call of an MCP tool row whose time is known; contents by default, none in Modern, where the time after the mark replaces it',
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
  'bash-tool-status-mark-display': {
    component: 'BashTool',
    kind: 'other',
    description:
      'Display of the status mark (check, or warning on a non-zero exit code) at the right edge of a finished command card header; none hides it, Modern sets inline-flex',
  },
  'bash-tool-trail-display': {
    component: 'BashTool',
    kind: 'other',
    description:
      'Display of the cluster of status mark and finished time in a command card header, contents by default and inline-flex in Modern',
  },
  'bash-tool-duration-display': {
    component: 'BashTool',
    kind: 'other',
    description:
      'Display of the time a finished command took, after the status mark; none by default, inline in Modern',
  },
  'bash-tool-duration-offset': {
    component: 'BashTool',
    kind: 'length',
    description:
      'Start margin of the finished time of a command card that brings it closer to the status mark than the header gap, 0 by default',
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
  'search-tool-trail-display': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Display of the cluster of status mark and finished time at the end of a search row, contents by default and inline-flex in Modern',
  },
  'search-tool-duration-display': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Display of the time a finished search took, after the status mark; none by default, inline in Modern',
  },
  'search-tool-duration-offset': {
    component: 'SearchTool',
    kind: 'length',
    description:
      'Start margin of the finished time of a search row that brings it closer to the status mark than the row gap, 0 by default',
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
  'search-tool-padding-inline': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Inline padding of the search row, 14px in Modern so the whole card is the button',
  },
  'search-tool-content-grow': {
    component: 'SearchTool',
    kind: 'number',
    description:
      'Whether the label, detail and status mark of a search row fill its width, 1 in Modern puts the mark at the end',
  },
  'search-tool-row-grow': {
    component: 'SearchTool',
    kind: 'number',
    description: 'Whether the clickable row of a search card fills the card width, 1 in Modern',
  },
  'search-tool-chevron-rotate': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Extra rotation of the chevron of a closed search row, 90deg in Modern so it points down',
  },
  'search-tool-chevron-open-rotate': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Extra rotation of the chevron of an open search row, 180deg in Modern so it points up',
  },
  'search-tool-look-icon-display': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Display of the search icon drawn when no icon is passed, none by default and flex in Modern',
  },
  'search-tool-panel-padding': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Padding of the opened results panel, 4px at the top and sides in Modern',
  },
  'search-tool-panel-border': {
    component: 'SearchTool',
    kind: 'other',
    description:
      'Border of the opened results panel as a shorthand, 0 in Modern where it is part of the card',
  },
  'search-tool-panel-shadow': {
    component: 'SearchTool',
    kind: 'shadow',
    description: 'Shadow of the opened results panel, a hairline at its top in Modern',
  },
  'search-tool-panel-radius': {
    component: 'SearchTool',
    kind: 'length',
    description: 'Corner radius of the opened results panel, 0 in Modern',
  },
  'search-tool-panel-bg': {
    component: 'SearchTool',
    kind: 'color',
    description: 'Background of the opened results panel, transparent in Modern',
  },
  'search-tool-open-padding-bottom': {
    component: 'SearchTool',
    kind: 'length',
    description:
      'Bottom padding of an open search card, 8px in Modern so the list does not touch the card edge',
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
  'tool-group-chevron-rotate': {
    component: 'ToolGroup',
    kind: 'other',
    description:
      'Extra rotation of the group header chevron while the group is closed; 0deg points it right, Modern sets 90deg so it points down',
  },
  'tool-group-chevron-open-rotate': {
    component: 'ToolGroup',
    kind: 'other',
    description:
      'Extra rotation of the group header chevron while the group is open, added to the built-in 90deg turn; Modern sets 180deg so it points up',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

const TOOL_ROW_BASE_CARD = ['tool-row-base-icon-size', 'tool-row-base-gap'];

const TOOL_ROW_BASE_ROW = [
  ...TOOL_ROW_BASE_CARD,
  'tool-row-base-content-grow',
  'tool-row-base-min-height',
  'tool-row-base-padding-inline',
];

const TOOL_ROW_BASE_CHEVRON = ['tool-row-base-chevron-rotate', 'tool-row-base-chevron-open-rotate'];

const TOOL_ROW_BASE_TOGGLE = ['tool-row-base-row-grow', ...TOOL_ROW_BASE_CHEVRON];

export const FAM_TOOLS_TOKEN_FILES: AeComponentTokenFiles = {
  ElicitationForm: {
    prefix: 'elicitation-form-',
    files: ['elicitation/ElicitationForm.module.css'],
  },
  SubagentTool: {
    prefix: 'subagent-tool-',
    files: ['tools/SubagentTool.module.css'],
    shared: [...TOOL_ROW_BASE_CARD, ...TOOL_ROW_BASE_CHEVRON],
  },
  GenericTool: {
    prefix: 'generic-tool-',
    files: ['tools/GenericTool.module.css'],
    shared: ['tool-label-color', 'tool-label-weight', ...TOOL_ROW_BASE_ROW],
  },
  ActionRow: {
    prefix: 'action-row-',
    files: ['tools/ActionRow.module.css'],
    shared: TOOL_ROW_BASE_ROW,
  },
  McpTool: {
    prefix: 'mcp-tool-row-',
    files: ['tools/McpTool.module.css'],
    shared: [...TOOL_ROW_BASE_ROW, ...TOOL_ROW_BASE_TOGGLE],
  },
  BashTool: {
    prefix: 'bash-tool-',
    files: ['tools/BashTool.module.css'],
    shared: TOOL_CALL_HEADER_TOKENS,
  },
  SearchTool: {
    prefix: 'search-tool-',
    files: ['tools/SearchTool.module.css'],
    shared: [...TOOL_CALL_HEADER_TOKENS, ...TOOL_ROW_BASE_ROW, ...TOOL_ROW_BASE_TOGGLE],
  },
  ToolGroup: {
    prefix: 'tool-group-',
    files: ['tools/ToolGroup.module.css'],
    shared: ['stream-rows', ...TOOL_ROW_BASE_CARD, ...TOOL_ROW_BASE_CHEVRON],
  },
};
