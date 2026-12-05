import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_TOOL_LOG_COMPONENT_TOKENS = {
  'tool-call-log-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of the tool call log card',
  },
  'tool-call-log-bg': {
    component: 'ToolCallLog',
    kind: 'color',
    description: 'Background of the tool call log card, its rows and its details pane',
  },
  'tool-call-log-chrome-bg': {
    component: 'ToolCallLog',
    kind: 'color',
    description:
      'Background of the toolbar, the overview strip area and the footer of a tool call log',
  },
  'tool-call-log-inline-padding': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Side padding of the toolbar, the column heads and the rows of a tool call log',
  },
  'tool-call-log-toolbar-padding': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Padding of the toolbar with the filters and the search of a tool call log',
  },
  'tool-call-log-search-width': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Preferred width of the search field of a tool call log',
  },
  'tool-call-log-overview-padding': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Padding around the overview strip of a tool call log',
  },
  'tool-call-log-strip-height': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Height of the overview strip with every call of the run',
  },
  'tool-call-log-strip-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of the overview strip of a tool call log',
  },
  'tool-call-log-strip-bg': {
    component: 'ToolCallLog',
    kind: 'color',
    description: 'Background of the overview strip of a tool call log',
  },
  'tool-call-log-row-height': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Height of a call row of a tool call log under a mouse pointer',
  },
  'tool-call-log-row-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of the highlight behind a call row of a tool call log',
  },
  'tool-call-log-head-height': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Height of the row of column heads of a tool call log',
  },
  'tool-call-log-icon-size': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Size of the tile with the logo of the model or tool on a call row',
  },
  'tool-call-log-icon-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of the tile with the logo of the model or tool on a call row',
  },
  'tool-call-log-bar-height': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Height of a waterfall bar of a tool call log',
  },
  'tool-call-log-bar-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of a waterfall bar of a tool call log',
  },
  'tool-call-log-bar-fill': {
    component: 'ToolCallLog',
    kind: 'other',
    description: 'Share of the call colour in the fill of a waterfall bar, a percentage',
  },
  'tool-call-log-bar-ring': {
    component: 'ToolCallLog',
    kind: 'other',
    description:
      'Share of the call colour in the hairline around a waterfall bar, a percentage; 0% hides it',
  },
  'tool-call-log-tool-color': {
    component: 'ToolCallLog',
    kind: 'color',
    description:
      'Colour of tool calls in the overview strip, the waterfall bars and the timing phases of a tool call log',
  },
  'tool-call-log-foot-height': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Minimum height of the footer with the totals of a tool call log',
  },
  'tool-call-log-foot-padding': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Padding of the footer with the totals of a tool call log',
  },
  'tool-call-log-tabs-line-color': {
    component: 'ToolCallLog',
    kind: 'color',
    description:
      'Colour of the line under the detail tabs of a tool call log; transparent hides it',
  },
  'tool-call-log-tabs-align': {
    component: 'ToolCallLog',
    kind: 'other',
    description:
      'Alignment of the detail tab list of a tool call log: stretch for a full-width line, flex-start for a tray',
  },
  'tool-call-log-tabs-gap': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Gap between the detail tabs of a tool call log',
  },
  'tool-call-log-tabs-margin': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Side margin of the detail tab list of a tool call log',
  },
  'tool-call-log-tabs-padding': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Padding of the detail tab list of a tool call log',
  },
  'tool-call-log-tabs-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of the detail tab list of a tool call log',
  },
  'tool-call-log-tabs-bg': {
    component: 'ToolCallLog',
    kind: 'color',
    description: 'Background of the detail tab list of a tool call log',
  },
  'tool-call-log-tab-height': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Height of a detail tab of a tool call log under a mouse pointer',
  },
  'tool-call-log-tab-padding': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Side padding of a detail tab of a tool call log',
  },
  'tool-call-log-tab-radius': {
    component: 'ToolCallLog',
    kind: 'length',
    description: 'Corner radius of a detail tab of a tool call log',
  },
  'tool-call-log-tab-line-color': {
    component: 'ToolCallLog',
    kind: 'color',
    description: 'Colour of the line under the active detail tab of a tool call log',
  },
  'tool-call-log-tab-active-bg': {
    component: 'ToolCallLog',
    kind: 'color',
    description: 'Background of the active detail tab of a tool call log',
  },
  'tool-call-log-tab-active-shadow': {
    component: 'ToolCallLog',
    kind: 'shadow',
    description: 'Shadow that raises the active detail tab of a tool call log',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_TOOL_LOG_TOKEN_FILES: AeComponentTokenFiles = {
  ToolCallLog: {
    prefix: 'tool-call-log-',
    files: [
      'ToolCallLog/ToolCallLog.module.css',
      'ToolCallLog/ToolCallLog.tsx',
      'ToolCallLog/ToolCallLogDetail.tsx',
    ],
  },
};
