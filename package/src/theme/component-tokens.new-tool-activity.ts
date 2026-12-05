import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_TOOL_ACTIVITY_COMPONENT_TOKENS = {
  'tool-activity-chart-axis-font-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Font size of the day labels under the dot field',
  },
  'tool-activity-chart-plot-gap': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Space between the dot field and the day labels',
  },
  'tool-activity-chart-plot-narrow-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the dot field column in a container up to 400px wide',
  },
  'tool-activity-chart-plot-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the column that holds the dot field and the day labels',
  },
  'tool-activity-chart-plot-radius': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Corner radius of the dot field column, which its focus ring follows',
  },
  'tool-activity-chart-color-1': {
    component: 'ToolActivityChart',
    kind: 'color',
    description:
      "Color of the first tool's dots and of every eighth tool after it: the ninth, the seventeenth",
  },
  'tool-activity-chart-color-2': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the second tool's dots",
  },
  'tool-activity-chart-color-3': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the third tool's dots",
  },
  'tool-activity-chart-color-4': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the fourth tool's dots",
  },
  'tool-activity-chart-color-5': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the fifth tool's dots",
  },
  'tool-activity-chart-color-6': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the sixth tool's dots",
  },
  'tool-activity-chart-color-7': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the seventh tool's dots",
  },
  'tool-activity-chart-color-8': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of the eighth tool's dots",
  },
  'tool-activity-chart-dot-narrow-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Largest size of a dot in a container up to 400px wide',
  },
  'tool-activity-chart-dot-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Largest size of a dot; dots shrink to fit many days or tools',
  },
  'tool-activity-chart-fade': {
    component: 'ToolActivityChart',
    kind: 'length',
    description:
      'Width of the fade that hides the oldest days at the left edge of the field; 0 shows them in full',
  },
  'tool-activity-chart-field-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Height of the dot field with five or more tools',
  },
  'tool-activity-chart-focus-offset': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Offset of the focus ring around the dot field; negative draws it inside',
  },
  'tool-activity-chart-frame-bg': {
    component: 'ToolActivityChart',
    kind: 'color',
    description:
      'Background of the frame that holds the header and the panel; transparent by default',
  },
  'tool-activity-chart-frame-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Space between the frame and the panel',
  },
  'tool-activity-chart-frame-radius': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Corner radius of the frame',
  },
  'tool-activity-chart-frame-shadow': {
    component: 'ToolActivityChart',
    kind: 'shadow',
    description: 'Shadow or inset line around the frame',
  },
  'tool-activity-chart-header-gap': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Space between the icon, the heading and Open in the header',
  },
  'tool-activity-chart-header-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Minimum height of the header',
  },
  'tool-activity-chart-header-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the header',
  },
  'tool-activity-chart-icon-color': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: 'Color of the mark before the heading',
  },
  'tool-activity-chart-icon-glyph-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Size of the glyph inside the icon tile',
  },
  'tool-activity-chart-icon-radius': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Corner radius of the tile before the heading',
  },
  'tool-activity-chart-icon-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Size of the tile that holds the mark before the heading',
  },
  'tool-activity-chart-icon-stroke': {
    component: 'ToolActivityChart',
    kind: 'number',
    description: 'Stroke width of the glyph inside the icon tile',
  },
  'tool-activity-chart-now-narrow-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the left column in a container up to 400px wide',
  },
  'tool-activity-chart-now-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the left column with today, the total and the summary',
  },
  'tool-activity-chart-off': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: 'Color of a dot on a day its tool was not used',
  },
  'tool-activity-chart-panel-bg': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: 'Background of the panel that holds the numbers and the dot field',
  },
  'tool-activity-chart-panel-gap': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Space between the left column and the dot field',
  },
  'tool-activity-chart-panel-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Minimum height of the panel',
  },
  'tool-activity-chart-panel-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the panel',
  },
  'tool-activity-chart-pill-bg': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: 'Background of the Today chip',
  },
  'tool-activity-chart-pill-color': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: 'Text color of the Today chip',
  },
  'tool-activity-chart-pill-gap': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Space between the Today chip and the total',
  },
  'tool-activity-chart-pill-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Minimum height of the Today chip',
  },
  'tool-activity-chart-pill-padding': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Padding of the Today chip',
  },
  'tool-activity-chart-pill-radius': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Corner radius of the Today chip',
  },
  'tool-activity-chart-pill-shadow': {
    component: 'ToolActivityChart',
    kind: 'shadow',
    description: 'Shadow of the Today chip',
  },
  'tool-activity-chart-rule-display': {
    component: 'ToolActivityChart',
    kind: 'other',
    description:
      'Display of the line between the left column and the dot field: none hides it, block shows it',
  },
  'tool-activity-chart-title-color': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: 'Color of the heading',
  },
  'tool-activity-chart-title-font-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Font size of the heading',
  },
  'tool-activity-chart-title-line-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Line height of the heading',
  },
  'tool-activity-chart-today-color': {
    component: 'ToolActivityChart',
    kind: 'color',
    description: "Color of today's count in the Today chip; keep it at 4.5:1 against the panel",
  },
  'tool-activity-chart-total-font-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Font size of the total',
  },
  'tool-activity-chart-total-letter-spacing': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Letter spacing of the total',
  },
  'tool-activity-chart-total-line-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Line height of the total',
  },
  'tool-activity-chart-total-narrow-font-size': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Font size of the total in a container up to 400px wide',
  },
  'tool-activity-chart-total-narrow-line-height': {
    component: 'ToolActivityChart',
    kind: 'length',
    description: 'Line height of the total in a container up to 400px wide',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_TOOL_ACTIVITY_TOKEN_FILES: AeComponentTokenFiles = {
  ToolActivityChart: {
    prefix: 'tool-activity-chart-',
    files: [
      'ToolActivityChart/ToolActivityChart.module.css',
      'ToolActivityChart/ToolActivityChart.tsx',
    ],
  },
};
