import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const TOOL_APPROVAL_COMPONENT_TOKENS = {
  'tool-approval-padding': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space between the edge of the approval card and its content',
  },
  'tool-approval-padding-narrow': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description:
      'Space between the edge of the approval card and its content when the card is narrower than 340px',
  },
  'tool-approval-gap': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space between the header, the arguments and the answers of the approval card',
  },
  'tool-approval-header-align': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'How the icon tile, the sentence and the chevron line up in the header of the approval card, as an align-items value',
  },
  'tool-approval-header-gap': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space between the icon tile, the sentence and the chevron of the approval card',
  },
  'tool-approval-tile-display': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'Display of the icon tile before the sentence of the approval card; none leaves the icons inside the names',
  },
  'tool-approval-tile-size': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Width and height of the icon tile of the approval card',
  },
  'tool-approval-tile-radius': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Corner radius of the icon tile of the approval card',
  },
  'tool-approval-tile-icon-size': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Size of the icon inside the tile of the approval card',
  },
  'tool-approval-sentence-display': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'Display of the request sentence of the approval card: flex lays the names out as chips, block as running text',
  },
  'tool-approval-sentence-font-size': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Font size of the request sentence of the approval card',
  },
  'tool-approval-sentence-line-height': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Line height of the request sentence of the approval card',
  },
  'tool-approval-sentence-color': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Color of the words of the request sentence around the names',
  },
  'tool-approval-sentence-font-weight': {
    component: 'ToolApprovalCard',
    kind: 'number',
    description: 'Font weight of the words of the request sentence around the names',
  },
  'tool-approval-description-color': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Color of the reason shown under the request sentence of the approval card',
  },
  'tool-approval-name-font-weight': {
    component: 'ToolApprovalCard',
    kind: 'number',
    description: 'Font weight of the agent, tool and server names in the request sentence',
  },
  'tool-approval-chip-display': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description: 'Display of the tool and server names in the request sentence',
  },
  'tool-approval-chip-padding': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space inside the tool and server names of the request sentence',
  },
  'tool-approval-chip-bg': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Background of the tool and server names of the request sentence',
  },
  'tool-approval-chip-icon-display': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description: 'Display of the icon before a tool or server name inside the request sentence',
  },
  'tool-approval-params-max-height': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Height after which the arguments of the approval card scroll',
  },
  'tool-approval-params-padding': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space inside the block with the arguments of the approval card',
  },
  'tool-approval-params-border-top': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description: 'Line above the arguments of the approval card, as a border shorthand',
  },
  'tool-approval-params-radius': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Corner radius of the block with the arguments of the approval card',
  },
  'tool-approval-params-bg': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Background of the block with the arguments of the approval card',
  },
  'tool-approval-params-font-size': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Text size of the arguments of the approval card',
  },
  'tool-approval-params-line-height': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Line height of the arguments of the approval card',
  },
  'tool-approval-actions-gap': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space between the answer buttons of the approval card',
  },
  'tool-approval-actions-padding-top': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space between the line above the answer buttons and the buttons',
  },
  'tool-approval-actions-border-top': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description: 'Line above the answer buttons of the approval card, as a border shorthand',
  },
  'tool-approval-button-gap': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space between the label of an answer button and its shortcut',
  },
  'tool-approval-button-height': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Height of an answer button of the approval card',
  },
  'tool-approval-button-padding-end': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Space after the shortcut inside an answer button',
  },
  'tool-approval-button-font-size': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Text size of an answer button of the approval card',
  },
  'tool-approval-button-line-height': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Line height of an answer button of the approval card',
  },
  'tool-approval-button-bg': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Background of the quiet answer buttons of the approval card',
  },
  'tool-approval-button-shadow': {
    component: 'ToolApprovalCard',
    kind: 'shadow',
    description: 'Shadow of the quiet answer buttons of the approval card, used to draw their edge',
  },
  'tool-approval-button-hover-bg': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Background of a quiet answer button of the approval card under the pointer',
  },
  'tool-approval-chosen-color': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Text color of the allow button that was chosen, once the card is answered',
  },
  'tool-approval-risk-tone-share': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'Share of the risk color in the text of the risk badge, as a percentage mixed with the text color; lower values darken the text in light and lighten it in dark',
  },
  'tool-approval-keys-opacity': {
    component: 'ToolApprovalCard',
    kind: 'number',
    description: 'Opacity of the shortcut keys inside the answer buttons of the approval card',
  },
  'tool-approval-outcome-mark-fill': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Fill of the disc behind the check in the outcome line of an allowed call',
  },
  'tool-approval-outcome-mark-color': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Color of the check in the outcome line of an allowed call',
  },
  'tool-approval-outcome-display': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'Display of the one-line outcome shown after the answer; none keeps the whole card instead',
  },
  'tool-approval-decided-rows': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'Height of the request after the answer, as a grid track: 1fr keeps it open, 0fr folds it away',
  },
  'tool-approval-decided-visibility': {
    component: 'ToolApprovalCard',
    kind: 'other',
    description:
      'Visibility of the request after the answer; hidden takes the folded request out of the tab order',
  },
  'tool-approval-title-color': {
    component: 'ToolApprovalCard',
    kind: 'color',
    description: 'Text color of a heading passed in `title`, in place of the sentence',
  },
  'tool-approval-title-font-weight': {
    component: 'ToolApprovalCard',
    kind: 'number',
    description: 'Font weight of a heading passed in `title`',
  },
  'tool-approval-subtitle-font-size': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Font size of the muted line under the heading (`subtitle`)',
  },
  'tool-approval-subtitle-line-height': {
    component: 'ToolApprovalCard',
    kind: 'length',
    description: 'Line height of the muted line under the heading (`subtitle`)',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const TOOL_APPROVAL_TOKEN_FILES: AeComponentTokenFiles = {
  ToolApprovalCard: {
    prefix: 'tool-approval-',
    files: ['approvals/ToolApprovalCard.module.css'],
    shared: ['status-mark-success-fill', 'status-mark-success-color'],
  },
};
