import type { AeComponentTokenFiles, AeComponentTokenMeta } from "./component-tokens";

export const USAGE_PANEL_COMPONENT_TOKENS = {
  "usage-panel-padding": {
    component: "UsagePanel",
    kind: "length",
    description: "Padding between the surface of the usage panel and its content",
  },
  "usage-panel-radius": {
    component: "UsagePanel",
    kind: "length",
    description: "Corner radius of the surface of the usage panel",
  },
  "usage-panel-bg": {
    component: "UsagePanel",
    kind: "color",
    description: "Background of the surface of the usage panel",
  },
  "usage-panel-shadow": {
    component: "UsagePanel",
    kind: "shadow",
    description: "Shadow that draws the edge of the usage panel",
  },
  "usage-panel-forced-border-width": {
    component: "UsagePanel",
    kind: "length",
    description: "Width of the outline the usage panel gets in forced colors",
  },
  "usage-panel-gap": {
    component: "UsagePanel",
    kind: "length",
    description: "Space between the header and the blocks of the usage panel",
  },
  "usage-panel-title-font-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Font size of the heading of the usage panel",
  },
  "usage-panel-title-line-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Line height of the heading of the usage panel",
  },
  "usage-panel-title-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Color of the heading of the usage panel",
  },
  "usage-panel-section-title-font-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Font size of a block heading inside the usage panel",
  },
  "usage-panel-section-title-letter-spacing": {
    component: "UsagePanel",
    kind: "length",
    description:
      "Letter spacing of a block heading (By model, By day, Limits); the kit eyebrow spacing by default, `normal` in Modern",
  },
  "usage-panel-section-title-transform": {
    component: "UsagePanel",
    kind: "other",
    description:
      "Text transform of a block heading; the kit eyebrow transform by default, `none` in Modern so headings read in sentence case",
  },
  "usage-panel-summary-display": {
    component: "UsagePanel",
    kind: "other",
    description: "Layout of the totals of the usage panel: `grid` for tiles, `flex` for one line",
  },
  "usage-panel-summary-align": {
    component: "UsagePanel",
    kind: "other",
    description: "Vertical alignment of the totals of the usage panel",
  },
  "usage-panel-summary-gap": {
    component: "UsagePanel",
    kind: "length",
    description: "Space between the totals of the usage panel",
  },
  "usage-panel-stat-direction": {
    component: "UsagePanel",
    kind: "other",
    description: "Order of the label and the value inside one total of the usage panel",
  },
  "usage-panel-stat-align": {
    component: "UsagePanel",
    kind: "other",
    description: "Alignment of the label against the value inside one total of the usage panel",
  },
  "usage-panel-stat-gap": {
    component: "UsagePanel",
    kind: "length",
    description: "Space between the label and the value of one total of the usage panel",
  },
  "usage-panel-stat-label-transform": {
    component: "UsagePanel",
    kind: "other",
    description: "Letter case of the labels of the totals of the usage panel",
  },
  "usage-panel-stat-value-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Color of the numbers of the totals of the usage panel",
  },
  "usage-panel-stat-value-font-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Font size of the cost and the request count of the usage panel",
  },
  "usage-panel-stat-value-line-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Line height of the cost and the request count of the usage panel",
  },
  "usage-panel-total-font-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Font size of the token total of the usage panel",
  },
  "usage-panel-total-line-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Line height of the token total of the usage panel",
  },
  "usage-panel-total-letter-spacing": {
    component: "UsagePanel",
    kind: "length",
    description: "Letter spacing of the token total of the usage panel",
  },
  "usage-panel-limits-order": {
    component: "UsagePanel",
    kind: "number",
    description:
      "Place of the plan limits among the blocks of the usage panel: `0` after the totals, `1` after the charts",
  },
  "usage-panel-rule-width": {
    component: "UsagePanel",
    kind: "length",
    description: "Width of the line above the plan limits and the footer of the usage panel",
  },
  "usage-panel-rule-gap": {
    component: "UsagePanel",
    kind: "length",
    description:
      "Space between the line above the plan limits of the usage panel and their heading",
  },
  "usage-panel-limit-columns": {
    component: "UsagePanel",
    kind: "other",
    description: "Grid columns the plan limits of the usage panel are laid out in",
  },
  "usage-panel-limit-gap": {
    component: "UsagePanel",
    kind: "length",
    description: "Space between the plan limits of the usage panel",
  },
  "usage-panel-limit-head-direction": {
    component: "UsagePanel",
    kind: "other",
    description: "Whether the numbers of a plan limit sit beside its name or under it",
  },
  "usage-panel-limit-head-align": {
    component: "UsagePanel",
    kind: "other",
    description: "Alignment of the name of a plan limit against its numbers",
  },
  "usage-panel-limit-head-gap": {
    component: "UsagePanel",
    kind: "length",
    description: "Space between the name of a plan limit and its numbers",
  },
  "usage-panel-limit-value-align": {
    component: "UsagePanel",
    kind: "other",
    description:
      "Alignment of the numbers of a plan limit: `end` next to the name, `start` under it",
  },
  "usage-panel-limit-value-white-space": {
    component: "UsagePanel",
    kind: "other",
    description: "Whether the numbers of a plan limit may wrap: `nowrap` or `normal`",
  },
  "usage-panel-limit-label-font-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Font size of the name of a plan limit",
  },
  "usage-panel-limit-label-line-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Line height of the name of a plan limit",
  },
  "usage-panel-limit-label-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Color of the name of a plan limit",
  },
  "usage-panel-limit-used-font-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Font size of the used amount of a plan limit",
  },
  "usage-panel-limit-used-font-weight": {
    component: "UsagePanel",
    kind: "number",
    description: "Weight of the used amount of a plan limit",
  },
  "usage-panel-limit-used-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Color of the used amount of a plan limit",
  },
  "usage-panel-limit-bar-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Thickness of the bar of a plan limit",
  },
  "usage-panel-normal-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Fill of the bar of a plan limit below the warning threshold",
  },
  "usage-panel-warning-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Fill of the bar and the mark of a plan limit past the warning threshold",
  },
  "usage-panel-danger-color": {
    component: "UsagePanel",
    kind: "color",
    description: "Fill of the bar and the mark of a plan limit past the danger threshold",
  },
  "usage-panel-detail-display": {
    component: "UsagePanel",
    kind: "other",
    description: "Shows the model table and the list of days of the usage panel: `block` or `none`",
  },
  "usage-panel-chart-display": {
    component: "UsagePanel",
    kind: "other",
    description:
      "Shows the stacked bar with a legend and the daily columns of the usage panel: `block` or `none`",
  },
  "usage-panel-breakdown-bar-size": {
    component: "UsagePanel",
    kind: "length",
    description: "Thickness of the stacked bar that splits usage by model",
  },
  "usage-panel-legend-row-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Smallest height of a row of the model legend of the usage panel",
  },
  "usage-panel-day-bar-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Height of the tallest daily column of the usage panel",
  },
  "usage-panel-day-bar-width": {
    component: "UsagePanel",
    kind: "length",
    description:
      "Widest drawn width of a daily column of the usage panel; the column stays tappable across its slot",
  },
  "usage-panel-container-type": {
    component: "UsagePanel",
    kind: "other",
    description:
      "Container type of the body of the usage panel; `inline-size` turns on the narrow layout of limits and legend at 368 px and below",
  },
  "usage-panel-footer-min-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Smallest height of the footer of the usage panel",
  },
  "usage-panel-footer-touch-min-height": {
    component: "UsagePanel",
    kind: "length",
    description: "Smallest height of the footer of the usage panel on a touch screen",
  },
  "usage-panel-header-narrow-direction": {
    component: "UsagePanel",
    kind: "other",
    description:
      "Direction of the header of a usage panel narrower than 420 px: `column` puts the period switch under the heading",
  },
  "usage-panel-header-narrow-align": {
    component: "UsagePanel",
    kind: "other",
    description: "Alignment of the heading and the period switch in a narrow usage panel",
  },
  "usage-panel-period-narrow-width": {
    component: "UsagePanel",
    kind: "length",
    description: "Width of the period switch in a narrow usage panel",
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const USAGE_PANEL_TOKEN_FILES: AeComponentTokenFiles = {
  UsagePanel: {
    prefix: "usage-panel-",
    files: ["model-settings/UsagePanel/UsagePanel.module.css"],
  },
};
