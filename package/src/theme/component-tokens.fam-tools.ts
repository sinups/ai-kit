import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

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
  'bash-tool-icon-stroke': {
    component: 'BashTool',
    kind: 'number',
    description: 'Stroke width of the terminal icon before the title',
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
  ToolGroup: {
    prefix: 'tool-group-',
    files: ['tools/ToolGroup.module.css'],
    shared: ['stream-rows', ...TOOL_ROW_BASE_CARD],
  },
};
