import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const QUESTION_COMPONENT_TOKENS = {
  'question-tool-radius': {
    component: 'QuestionTool',
    kind: 'length',
    description: 'Corner radius of the question card',
  },
  'question-tool-shadow': {
    component: 'QuestionTool',
    kind: 'shadow',
    description: 'Shadow that lifts the question card off the page',
  },
  'question-tool-body-bg': {
    component: 'QuestionTool',
    kind: 'color',
    description:
      'Background of the steps, the review and the answers under the header of the question card',
  },
  'question-tool-summary-display': {
    component: 'QuestionTool',
    kind: 'other',
    description:
      'Layout of the answers the card folds into: block for one line, grid for a row per question',
  },
  'question-tool-summary-padding': {
    component: 'QuestionTool',
    kind: 'length',
    description: 'Padding around the answers the question card folds into',
  },
  'question-tool-summary-row-display': {
    component: 'QuestionTool',
    kind: 'other',
    description: 'Layout of one answered question in the folded card: inline or grid',
  },
  'question-tool-summary-inline-display': {
    component: 'QuestionTool',
    kind: 'other',
    description:
      'Whether the folded card shows the numbers and the bullets that join the answers in one line',
  },
  'question-tool-summary-question-display': {
    component: 'QuestionTool',
    kind: 'other',
    description: 'Whether the folded card shows the question above its answer',
  },
  'question-tool-summary-answer-color': {
    component: 'QuestionTool',
    kind: 'color',
    description: 'Text color of an answer in the folded question card',
  },
  'question-tool-summary-answer-font-size': {
    component: 'QuestionTool',
    kind: 'length',
    description: 'Text size of an answer in the folded question card',
  },
  'question-tool-summary-answer-line-height': {
    component: 'QuestionTool',
    kind: 'length',
    description: 'Line height of an answer in the folded question card',
  },
  'question-gap': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Space between the question, its answer controls and the buttons',
  },
  'question-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding around the question form',
  },
  'question-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the question form',
  },
  'question-title-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding around the text of the question',
  },
  'question-title-font-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Text size of the question',
  },
  'question-title-weight': {
    component: 'QuestionPrompt',
    kind: 'number',
    description: 'Font weight of the question',
  },
  'question-index-display': {
    component: 'QuestionPrompt',
    kind: 'other',
    description: 'Whether the number of the question is shown before its text',
  },
  'question-options-gap': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Space between two answer options',
  },
  'question-option-gap': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Space between the key of an option and its label',
  },
  'question-option-min-height': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Smallest height of an answer option',
  },
  'question-option-bleed': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'How far an answer option reaches past the text column on each side',
  },
  'question-option-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding inside an answer option',
  },
  'question-option-radius': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Corner radius of an answer option and of the row with the custom answer',
  },
  'question-option-hover-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of an answer option under the pointer',
  },
  'question-option-checked-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of a chosen answer option',
  },
  'question-key-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Height and smallest width of the key with the letter of an option',
  },
  'question-key-border-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Border color of the key of an option',
  },
  'question-key-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the key of an option',
  },
  'question-key-font-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Text size of the letter on the key of an option',
  },
  'question-key-hover-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the key while its option is under the pointer',
  },
  'question-key-hover-shadow': {
    component: 'QuestionPrompt',
    kind: 'shadow',
    description: 'Shadow of the key while its option is under the pointer',
  },
  'question-key-checked-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background and border of the key of a chosen option',
  },
  'question-key-checked-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Color of the letter on the key of a chosen option',
  },
  'question-label-weight': {
    component: 'QuestionPrompt',
    kind: 'number',
    description: 'Font weight of the label of an answer option',
  },
  'question-label-display': {
    component: 'QuestionPrompt',
    kind: 'other',
    description:
      'Layout of the option label: inline, or -webkit-box to cut it after a number of lines',
  },
  'question-label-lines': {
    component: 'QuestionPrompt',
    kind: 'number',
    description: 'How many lines an option label shows before it is cut, none for all',
  },
  'question-description-display': {
    component: 'QuestionPrompt',
    kind: 'other',
    description:
      'Whether the description of an option continues its label (inline) or takes its own line (block)',
  },
  'question-description-font-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Text size of the description of an answer option',
  },
  'question-description-line-height': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Line height of the description of an answer option',
  },
  'question-description-white-space': {
    component: 'QuestionPrompt',
    kind: 'other',
    description:
      'Whether the description of an option wraps (normal) or is cut to one line (nowrap)',
  },
  'question-custom-min-height': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Smallest height of the row with the custom answer',
  },
  'question-custom-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding of the row with the custom answer',
  },
  'question-custom-height': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Height of the field of the custom answer',
  },
  'question-custom-input-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding inside the field of the custom answer',
  },
  'question-custom-border-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Border color of the field of the custom answer',
  },
  'question-custom-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the field of the custom answer',
  },
  'question-custom-focus-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the row with the custom answer while its field has focus',
  },
  'question-custom-focus-shadow': {
    component: 'QuestionPrompt',
    kind: 'shadow',
    description:
      'Shadow of the row with the custom answer while its field has focus, used to draw the focus line',
  },
  'question-custom-focus-outline': {
    component: 'QuestionPrompt',
    kind: 'other',
    description: 'Focus outline of the field of the custom answer, as an outline shorthand',
  },
  'question-custom-placeholder-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Placeholder color of the custom answer field',
  },
  'question-narrow-recommended-row': {
    component: 'QuestionPrompt',
    kind: 'other',
    description:
      'Grid row of the Recommended chip in a form narrower than 280px; auto puts it under the option label, 1 / span 2 keeps it on the label line',
  },
  'question-narrow-recommended-column': {
    component: 'QuestionPrompt',
    kind: 'other',
    description:
      'Grid column of the Recommended chip in a form narrower than 280px; 2 puts it under the option label, 3 keeps it at the end of the row',
  },
  'question-recommended-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Text color of the Recommended chip of an option',
  },
  'question-field-placeholder-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Placeholder color of the free-text answer and of the notes field',
  },
  'question-field-border-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Border color of the free-text answer and of the notes field',
  },
  'question-field-radius': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Corner radius of the free-text answer and of the notes field',
  },
  'question-field-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the free-text answer and of the notes field',
  },
  'question-field-shadow': {
    component: 'QuestionPrompt',
    kind: 'shadow',
    description:
      'Shadow of the free-text answer and of the notes field, used to draw their outline',
  },
  'question-footer-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding around the row with the Skip and Send buttons',
  },
  'question-header-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding of the header above the question',
  },
  'question-header-border': {
    component: 'QuestionPrompt',
    kind: 'other',
    description: 'Line under the header of the question, as a border shorthand',
  },
  'question-header-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the header above the question',
  },
  'question-caption-height': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Height of the caption in the header of the question',
  },
  'question-caption-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding of the caption in the header of the question',
  },
  'question-caption-radius': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Corner radius of the caption in the header of the question',
  },
  'question-caption-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Background of the caption in the header of the question',
  },
  'question-caption-font-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Text size of the caption in the header of the question',
  },
  'question-caption-weight': {
    component: 'QuestionPrompt',
    kind: 'number',
    description: 'Font weight of the caption in the header of the question',
  },
  'question-caption-icon-display': {
    component: 'QuestionPrompt',
    kind: 'other',
    description: 'Whether the icon is shown before the caption in the header of the question',
  },
  'question-nav-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Size of the previous and next buttons in the header of the question',
  },
  'question-nav-icon-size': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Size of the arrows in the previous and next buttons of the header',
  },
  'question-nav-icon-rotate': {
    component: 'QuestionPrompt',
    kind: 'other',
    description:
      'Turn of the arrows in the header pager: none for up and down, -90deg for left and right',
  },
  'question-state-transition': {
    component: 'QuestionPrompt',
    kind: 'other',
    description: 'Color transition of option rows, keys and pager buttons on hover and selection',
  },
  'question-tile-min-width': {
    component: 'QuestionPrompt',
    kind: 'length',
    description:
      'Narrowest width of a picture tile before the grid of the tiles layout drops a column',
  },
  'question-tiles-gap': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Space between the picture tiles of the tiles layout',
  },
  'question-tile-padding': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Padding of a picture tile around its picture and its label',
  },
  'question-tile-hover-border-color': {
    component: 'QuestionPrompt',
    kind: 'color',
    description: 'Border of the picture of a tile under the pointer',
  },
  'question-tile-aspect-ratio': {
    component: 'QuestionPrompt',
    kind: 'other',
    description: 'Aspect ratio of the picture of a tile, 3 / 2 by default',
  },
  'question-tile-media-radius': {
    component: 'QuestionPrompt',
    kind: 'length',
    description: 'Corner radius of the picture of a tile',
  },
  'question-tile-media-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description:
      'Background behind the picture of a tile, seen around a picture that does not fill it',
  },
  'question-tiles-stretch': {
    component: 'QuestionPrompt',
    kind: 'number',
    description:
      'Whether picture tiles share a wide row between them: 0 keeps them at the smallest tile width and leaves empty columns, 1 makes them as wide as the row divided by the number of options',
  },
  'question-tile-recommended-bg': {
    component: 'QuestionPrompt',
    kind: 'color',
    description:
      'Background of the Recommended tag in the top corner of a tile picture; the Badge background by default',
  },
  'question-tile-recommended-shadow': {
    component: 'QuestionPrompt',
    kind: 'shadow',
    description: 'Shadow of the Recommended tag in the top corner of a tile picture',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const QUESTION_TOKEN_FILES: AeComponentTokenFiles = {
  QuestionTool: {
    prefix: 'question-tool-',
    files: ['question/QuestionTool.module.css'],
  },
  QuestionPrompt: {
    prefix: 'question-',
    files: ['question/QuestionPrompt.module.css', 'question/QuestionHeader.module.css'],
  },
};
