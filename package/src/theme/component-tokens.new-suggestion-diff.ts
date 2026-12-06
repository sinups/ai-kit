import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_SUGGESTION_DIFF_COMPONENT_TOKENS = {
  'suggestion-diff-added-bg': {
    component: 'SuggestionDiff',
    kind: 'color',
    description: 'Tint behind the new words of a pending suggestion; unset uses --ae-diff-added-bg',
  },
  'suggestion-diff-added-bg-active': {
    component: 'SuggestionDiff',
    kind: 'color',
    description:
      'Tint behind the new words of the suggestion under the popover; unset uses --ae-diff-added-highlight',
  },
  'suggestion-diff-added-color': {
    component: 'SuggestionDiff',
    kind: 'color',
    description: 'Text colour of the new words of a pending suggestion',
  },
  'suggestion-diff-body-padding': {
    component: 'SuggestionDiff',
    kind: 'length',
    description:
      'Padding of the text area of a suggestion diff, around the header and the paragraph',
  },
  'suggestion-diff-count-gap': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Space between the count chip and the word suggestions in the footer',
  },
  'suggestion-diff-count-font-size': {
    component: 'SuggestionDiff',
    kind: 'length',
    description:
      'Font size of the number in the count chip of a suggestion diff; the Badge xs size when unset',
  },
  'suggestion-diff-count-size': {
    component: 'SuggestionDiff',
    kind: 'length',
    description:
      'Height and minimum width of the count chip of a suggestion diff; the Badge xs height when unset',
  },
  'suggestion-diff-footer-min-height': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Minimum height of the footer with the count and the actions of a suggestion diff',
  },
  'suggestion-diff-footer-padding': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Padding of the footer with the count and the actions of a suggestion diff',
  },
  'suggestion-diff-icon-size': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Size of the sparkle, check, chevron and button icons of a suggestion diff',
  },
  'suggestion-diff-label-gap': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Space between the sparkle and the header text of a suggestion diff',
  },
  'suggestion-diff-label-margin': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Space between the header and the paragraph of a suggestion diff',
  },
  'suggestion-diff-mark-radius': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Corner radius of the tinted removed and added words of a suggestion diff',
  },
  'suggestion-diff-removed-bg': {
    component: 'SuggestionDiff',
    kind: 'color',
    description:
      'Tint behind the struck words of a pending suggestion; unset uses --ae-diff-removed-bg',
  },
  'suggestion-diff-removed-bg-active': {
    component: 'SuggestionDiff',
    kind: 'color',
    description:
      'Tint behind the struck words of the suggestion under the popover; unset uses --ae-diff-removed-highlight',
  },
  'suggestion-diff-removed-color': {
    component: 'SuggestionDiff',
    kind: 'color',
    description: 'Text colour of the struck words of a pending suggestion',
  },
  'suggestion-diff-sparkle-color': {
    component: 'SuggestionDiff',
    kind: 'color',
    description: 'Colour of the sparkle before the header of a suggestion diff',
  },
  'suggestion-diff-strike-color': {
    component: 'SuggestionDiff',
    kind: 'color',
    description: 'Colour of the line through the removed words of a pending suggestion',
  },
  'suggestion-diff-text-line-height': {
    component: 'SuggestionDiff',
    kind: 'length',
    description: 'Line height of the paragraph of a suggestion diff, room for the word tints',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_SUGGESTION_DIFF_TOKEN_FILES: AeComponentTokenFiles = {
  SuggestionDiff: {
    prefix: 'suggestion-diff-',
    files: ['SuggestionDiff/SuggestionDiff.module.css', 'SuggestionDiff/SuggestionDiff.tsx'],
    shared: ['shortcut-hint-key-color'],
  },
};
