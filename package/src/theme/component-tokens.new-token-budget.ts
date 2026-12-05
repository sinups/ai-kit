import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_TOKEN_BUDGET_COMPONENT_TOKENS = {
  'token-budget-axis-color': {
    component: 'TokenBudget',
    kind: 'color',
    description:
      'Color of the zero on the axis of a token budget; the limit on the axis takes the over-limit text color',
  },
  'token-budget-bar-alpha': {
    component: 'TokenBudget',
    kind: 'other',
    description:
      'Opacity of the model color in the bars of a token budget as a percentage; the picked run is always solid',
  },
  'token-budget-bar-width': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Width of one bar of a token budget; bars get thinner when the runs do not fit',
  },
  'token-budget-chart-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Height of the bar chart of a token budget',
  },
  'token-budget-color-1': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the bars and the legend key of the first model of a token budget',
  },
  'token-budget-color-2': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the second model of a token budget',
  },
  'token-budget-color-3': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the third model of a token budget',
  },
  'token-budget-color-4': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the fourth model of a token budget',
  },
  'token-budget-color-5': {
    component: 'TokenBudget',
    kind: 'color',
    description:
      'Color of the fifth model of a token budget; the sixth model starts again from the first color',
  },
  'token-budget-color-unknown': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the bars of runs without a known model in a token budget',
  },
  'token-budget-dim': {
    component: 'TokenBudget',
    kind: 'number',
    description: 'Opacity of the bars that step back while another run of a token budget is picked',
  },
  'token-budget-fade-size': {
    component: 'TokenBudget',
    kind: 'length',
    description:
      'Width of the fade that lets the oldest runs of a token budget disappear at the start edge',
  },
  'token-budget-frame-bg': {
    component: 'TokenBudget',
    kind: 'color',
    description:
      'Background of the frame that holds the header and the panel of a token budget; transparent by default',
  },
  'token-budget-frame-padding': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Space between the frame of a token budget and its panel',
  },
  'token-budget-frame-radius': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Corner radius of the frame of a token budget',
  },
  'token-budget-frame-shadow': {
    component: 'TokenBudget',
    kind: 'shadow',
    description: 'Shadow or inset line around the frame of a token budget',
  },
  'token-budget-header-gap': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Space between the icon, the heading and Open in the header of a token budget',
  },
  'token-budget-header-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Minimum height of the header of a token budget',
  },
  'token-budget-header-padding': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Padding of the header of a token budget',
  },
  'token-budget-icon-color': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the mark before the heading of a token budget',
  },
  'token-budget-icon-glyph-size': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Size of the glyph inside the icon tile of a token budget',
  },
  'token-budget-icon-radius': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Corner radius of the tile before the heading of a token budget',
  },
  'token-budget-icon-size': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Size of the tile that holds the mark before the heading of a token budget',
  },
  'token-budget-limit-alpha': {
    component: 'TokenBudget',
    kind: 'other',
    description:
      'Opacity of the limit line of a token budget as a percentage of the over-limit color',
  },
  'token-budget-over-color': {
    component: 'TokenBudget',
    kind: 'color',
    description:
      'Fill of the part of a bar above the limit and of the limit line of a token budget',
  },
  'token-budget-over-text': {
    component: 'TokenBudget',
    kind: 'color',
    description:
      'Color of the over-budget count, the limit number and Over by in a token budget; keep it at 4.5:1 on the panel',
  },
  'token-budget-panel-bg': {
    component: 'TokenBudget',
    kind: 'color',
    description:
      'Background of the panel with the average, the chart and the legend of a token budget',
  },
  'token-budget-panel-gap': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Space between the top row, the chart and the legend of a token budget',
  },
  'token-budget-panel-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Minimum height of the panel of a token budget, kept while loading and when empty',
  },
  'token-budget-panel-narrow-padding': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Padding of the panel of a token budget in a container up to 420px wide',
  },
  'token-budget-panel-padding': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Padding of the panel of a token budget',
  },
  'token-budget-pill-bg': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Background of the Limit pill in the top row of a token budget',
  },
  'token-budget-pill-color': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the word Limit in the pill of a token budget',
  },
  'token-budget-pill-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Height of the Limit pill of a token budget',
  },
  'token-budget-pill-radius': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Corner radius of the Limit pill of a token budget',
  },
  'token-budget-pill-sep-color': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the dot between Limit and its number in the pill of a token budget',
  },
  'token-budget-pill-shadow': {
    component: 'TokenBudget',
    kind: 'shadow',
    description: 'Shadow or ring of the Limit pill of a token budget',
  },
  'token-budget-tip-padding': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Padding of the tip that shows the picked run of a token budget',
  },
  'token-budget-tip-radius': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Corner radius of the tip that shows the picked run of a token budget',
  },
  'token-budget-title-color': {
    component: 'TokenBudget',
    kind: 'color',
    description: 'Color of the heading of a token budget',
  },
  'token-budget-title-font-size': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Font size of the heading of a token budget',
  },
  'token-budget-title-line-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Line height of the heading of a token budget',
  },
  'token-budget-value-font-size': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Font size of the average tokens per run of a token budget',
  },
  'token-budget-value-letter-spacing': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Letter spacing of the average tokens per run of a token budget',
  },
  'token-budget-value-line-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Line height of the average tokens per run of a token budget',
  },
  'token-budget-value-narrow-font-size': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Font size of the average tokens per run in a container up to 420px wide',
  },
  'token-budget-value-narrow-line-height': {
    component: 'TokenBudget',
    kind: 'length',
    description: 'Line height of the average tokens per run in a container up to 420px wide',
  },
  'token-budget-way-mask': {
    component: 'TokenBudget',
    kind: 'other',
    description:
      'Mask image that fades the ends of the line around the Limit pill of a token budget',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_TOKEN_BUDGET_TOKEN_FILES: AeComponentTokenFiles = {
  TokenBudget: {
    prefix: 'token-budget-',
    files: ['TokenBudget/TokenBudget.module.css', 'TokenBudget/TokenBudget.tsx'],
  },
};
