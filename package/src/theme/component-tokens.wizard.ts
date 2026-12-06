import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const WIZARD_COMPONENT_TOKENS = {
  'wizard-back-border-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Border color of the Back button of a wizard',
  },
  'wizard-back-icon-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Color of the arrow on the Back button of a wizard',
  },
  'wizard-card-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the card that holds the current step of a wizard',
  },
  'wizard-card-border': {
    component: 'Wizard',
    kind: 'other',
    description: 'Border of the card that holds the current step of a wizard',
  },
  'wizard-card-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the step content and the footer of a wizard',
  },
  'wizard-card-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of the card that holds the current step of a wizard',
  },
  'wizard-card-padding-bottom-done': {
    component: 'Wizard',
    kind: 'length',
    description: 'Bottom padding of the wizard card on the success screen, which has no footer',
  },
  'wizard-card-radius': {
    component: 'Wizard',
    kind: 'length',
    description: 'Corner radius of the card that holds the current step of a wizard',
  },
  'wizard-card-shadow': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Shadow of the card that holds the current step of a wizard',
  },
  'wizard-choice-badge-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the badge on a choice card of a wizard',
  },
  'wizard-choice-badge-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Text color of the badge on a choice card of a wizard',
  },
  'wizard-choice-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the highlight behind the selected choice card of a wizard',
  },
  'wizard-choice-border-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Border color of the highlight behind the selected choice card of a wizard',
  },
  'wizard-choice-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of a choice card of a wizard',
  },
  'wizard-choice-radio-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Size of the radio circle on a choice card of a wizard',
  },
  'wizard-choice-radius': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Corner radius of a choice card of a wizard and of the highlight behind the selected one',
  },
  'wizard-choice-shadow': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Ring around the highlight behind the selected choice card of a wizard',
  },
  'wizard-compact-bar-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Height of the step bars in the compact layout of a wizard',
  },
  'wizard-compact-counter-weight': {
    component: 'Wizard',
    kind: 'number',
    description: 'Font weight of the "Step 2 of 4" counter in the compact layout of a wizard',
  },
  'wizard-compact-direction': {
    component: 'Wizard',
    kind: 'other',
    description:
      'Order of the counter and the step bars in the compact layout of a wizard: column puts the bars under the counter, column-reverse above it',
  },
  'wizard-compact-font-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of the counter and the step name in the compact layout of a wizard',
  },
  'wizard-compact-header-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of the step counter above the card in the compact layout of a wizard',
  },
  'wizard-compact-letter-spacing': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Letter spacing of the counter and the step name in the compact layout of a wizard',
  },
  'wizard-compact-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of the counter and the step name in the compact layout of a wizard',
  },
  'wizard-compact-text-transform': {
    component: 'Wizard',
    kind: 'other',
    description:
      'Letter case of the counter and the step name in the compact layout of a wizard: none or uppercase',
  },
  'wizard-content-gap': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Space between the step heading and the fields, and between the fields of a wizard',
  },
  'wizard-description-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of the description under the step heading of a wizard',
  },
  'wizard-description-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of the description under the step heading of a wizard',
  },
  'wizard-enter-distance': {
    component: 'Wizard',
    kind: 'length',
    description: 'How far a new step of a wizard slides in from the side',
  },
  'wizard-enter-duration': {
    component: 'Wizard',
    kind: 'duration',
    description: 'Duration of the slide and fade of a new step of a wizard',
  },
  'wizard-footer-border': {
    component: 'Wizard',
    kind: 'other',
    description: 'Line above the footer with the Back and Next buttons of a wizard',
  },
  'wizard-footer-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the buttons in the footer of a wizard',
  },
  'wizard-footer-margin-inline': {
    component: 'Wizard',
    kind: 'length',
    description: 'Side margin of the wizard footer, negative to reach the edges of the card',
  },
  'wizard-footer-min-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Minimum height of the footer with the Back and Next buttons of a wizard',
  },
  'wizard-footer-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of the footer with the Back and Next buttons of a wizard',
  },
  'wizard-footer-rule-display': {
    component: 'Wizard',
    kind: 'other',
    description: 'CSS display of the line above the footer of a wizard; none hides the line',
  },
  'wizard-frame-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the frame around the step list and the card of a wizard',
  },
  'wizard-frame-border': {
    component: 'Wizard',
    kind: 'other',
    description: 'Border of the frame around the step list and the card of a wizard',
  },
  'wizard-frame-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the frame of a wizard and the card inside it',
  },
  'wizard-frame-radius': {
    component: 'Wizard',
    kind: 'length',
    description: 'Corner radius of the frame around the step list and the card of a wizard',
  },
  'wizard-frame-shadow': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Shadow of the frame around the step list and the card of a wizard',
  },
  'wizard-heading-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of the step heading of a wizard',
  },
  'wizard-heading-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of the step heading of a wizard',
  },
  'wizard-heading-weight': {
    component: 'Wizard',
    kind: 'number',
    description: 'Font weight of the step heading of a wizard',
  },
  'wizard-height-duration': {
    component: 'Wizard',
    kind: 'duration',
    description: 'Duration of the height change of a wizard when the step changes',
  },
  'wizard-modal-frame-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the frame of a wizard inside WizardModal',
  },
  'wizard-modal-frame-border': {
    component: 'Wizard',
    kind: 'other',
    description: 'Border of the frame of a wizard inside WizardModal',
  },
  'wizard-modal-frame-shadow': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Shadow of the frame of a wizard inside WizardModal',
  },
  'wizard-modal-header-min-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Minimum height of the title row of WizardModal',
  },
  'wizard-modal-header-padding': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Padding of the title row of WizardModal, so the title starts on the edge of the steps below it',
  },
  'wizard-modal-title-font-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Font size of the title of WizardModal',
  },
  'wizard-modal-title-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of the title of WizardModal',
  },
  'wizard-modal-title-letter-spacing': {
    component: 'Wizard',
    kind: 'length',
    description: 'Letter spacing of the title of WizardModal',
  },
  'wizard-modal-body-padding-inline': {
    component: 'Wizard',
    kind: 'length',
    description: 'Side padding of the body of WizardModal around the wizard',
  },
  'wizard-modal-body-padding-bottom': {
    component: 'Wizard',
    kind: 'length',
    description: 'Bottom padding of the body of WizardModal under the wizard buttons',
  },
  'wizard-modal-footer-padding': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Padding of the button row of a wizard inside WizardModal, so the last button ends on the right edge of the fields',
  },
  'wizard-modal-scroll-gutter': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Room for the scrollbar of the step content inside WizardModal, taken from the card padding so the fields keep the right edge of the steps',
  },
  'wizard-progress-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Color of the reached part of the step bars of a wizard',
  },
  'wizard-progress-track-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Color of the part of the step bars of a wizard that is not reached yet',
  },
  'wizard-review-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the summary of answers on the review step of a wizard',
  },
  'wizard-review-border': {
    component: 'Wizard',
    kind: 'other',
    description: 'Border of the summary of answers on the review step of a wizard',
  },
  'wizard-review-columns': {
    component: 'Wizard',
    kind: 'other',
    description:
      'Grid columns of a row of the review summary of a wizard: label, value and the Edit button',
  },
  'wizard-review-edit-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Text color of the Edit buttons in the review summary of a wizard',
  },
  'wizard-review-edit-margin-inline': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Inline margin of the Edit buttons in the review summary of a wizard; negative keeps the column as narrow as the label',
  },
  'wizard-review-edit-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of the Edit buttons in the review summary of a wizard',
  },
  'wizard-review-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the columns of a row of the review summary of a wizard',
  },
  'wizard-review-label-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of the labels in the review summary of a wizard',
  },
  'wizard-review-label-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of the labels in the review summary of a wizard',
  },
  'wizard-review-radius': {
    component: 'Wizard',
    kind: 'length',
    description: 'Corner radius of the review summary of a wizard',
  },
  'wizard-review-row-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of a row of the review summary of a wizard',
  },
  'wizard-review-shadow': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Shadow of the review summary of a wizard',
  },
  'wizard-ring-width': {
    component: 'Wizard',
    kind: 'length',
    description: 'Room kept around the step content of a wizard for the focus ring of its fields',
  },
  'wizard-secondary-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the Back, Cancel and Skip buttons of a wizard',
  },
  'wizard-secondary-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Text color of the Back, Cancel and Skip buttons of a wizard',
  },
  'wizard-secondary-hover-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the Back, Cancel and Skip buttons of a wizard on hover',
  },
  'wizard-secondary-shadow': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Shadow of the Back, Cancel and Skip buttons of a wizard',
  },
  'wizard-secondary-shadow-hover': {
    component: 'Wizard',
    kind: 'shadow',
    description: 'Shadow of the Back, Cancel and Skip buttons of a wizard on hover',
  },
  'wizard-step-active-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Text color of the current step in the step list of a wizard',
  },
  'wizard-step-bar-display': {
    component: 'Wizard',
    kind: 'other',
    description: 'CSS display of the progress bar above a step label; none hides the bar',
  },
  'wizard-step-bar-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Height of the progress bar above a step label, in looks that show it',
  },
  'wizard-step-dot-display': {
    component: 'Wizard',
    kind: 'other',
    description: 'CSS display of the dot after a step number; none hides the dot',
  },
  'wizard-step-focus-offset': {
    component: 'Wizard',
    kind: 'length',
    description: 'Distance between a step in the step list of a wizard and its focus outline',
  },
  'wizard-step-font-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of a step in the step list of a wizard',
  },
  'wizard-step-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the progress bar and the label of a step of a wizard',
  },
  'wizard-step-idle-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Text color of a step of a wizard that is not reached yet',
  },
  'wizard-step-justify': {
    component: 'Wizard',
    kind: 'other',
    description:
      'Placement of the marker and the label inside a step of a wizard: center or flex-start',
  },
  'wizard-step-letter-spacing': {
    component: 'Wizard',
    kind: 'length',
    description: 'Letter spacing of a step label in the step list of a wizard',
  },
  'wizard-step-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of a step in the step list of a wizard',
  },
  'wizard-step-marker-active-color': {
    component: 'Wizard',
    kind: 'color',
    description:
      'Color of the number or the check mark of the current and the completed steps of a wizard',
  },
  'wizard-step-marker-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Color of the number of a step of a wizard that is neither current nor completed',
  },
  'wizard-step-marker-width': {
    component: 'Wizard',
    kind: 'length',
    description: 'Minimum width of the number or the check mark of a step of a wizard',
  },
  'wizard-step-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of a step in the step list of a wizard',
  },
  'wizard-step-text-align': {
    component: 'Wizard',
    kind: 'other',
    description: 'Alignment of a step label in the step list of a wizard: center or start',
  },
  'wizard-step-text-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the marker and the label of a step of a wizard',
  },
  'wizard-step-text-transform': {
    component: 'Wizard',
    kind: 'other',
    description: 'Letter case of a step label in the step list of a wizard: none or uppercase',
  },
  'wizard-step-weight': {
    component: 'Wizard',
    kind: 'number',
    description: 'Font weight of a step in the step list of a wizard that is not current',
  },
  'wizard-steps-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the steps in the step list of a wizard',
  },
  'wizard-steps-padding': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of the step list above the card of a wizard',
  },
  'wizard-steps-padding-vertical': {
    component: 'Wizard',
    kind: 'length',
    description: 'Padding of the step list beside the card in the vertical layout of a wizard',
  },
  'wizard-success-icon-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of the check circle on the success view of a wizard',
  },
  'wizard-success-icon-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Color of the check on the success view of a wizard',
  },
  'wizard-success-icon-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Size of the check circle on the success view of a wizard',
  },
  'wizard-success-title-line-height': {
    component: 'Wizard',
    kind: 'length',
    description: 'Line height of the title of the success view of a wizard',
  },
  'wizard-success-title-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Text size of the title of the success view of a wizard',
  },
  'wizard-back-pending-opacity': {
    component: 'Wizard',
    kind: 'number',
    description: 'Opacity of the Back button of a wizard while its step is being submitted',
  },
  'wizard-primary-pending-opacity': {
    component: 'Wizard',
    kind: 'number',
    description: 'Opacity of the main button of a wizard while its step is being submitted',
  },
  'wizard-choice-detail-column': {
    component: 'Wizard',
    kind: 'other',
    description:
      'Grid columns taken by the badge, aside and description of a choice card of a wizard',
  },
  'wizard-choice-radio-bg': {
    component: 'Wizard',
    kind: 'color',
    description: 'Background of an unselected radio circle on a choice card of a wizard',
  },
  'wizard-compact-gap': {
    component: 'Wizard',
    kind: 'length',
    description:
      'Space between the progress bars and the counter in the compact header of a wizard',
  },
  'wizard-field-label-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between a field label and its field inside a wizard step',
  },
  'wizard-header-gap': {
    component: 'Wizard',
    kind: 'length',
    description: 'Space between the heading and the description of a wizard step',
  },
  'wizard-primary-spinner-size': {
    component: 'Wizard',
    kind: 'length',
    description: 'Size of the spinner in the main button of a wizard while it submits',
  },
  'wizard-success-title-color': {
    component: 'Wizard',
    kind: 'color',
    description: 'Text color of the title of the success view of a wizard',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const WIZARD_TOKEN_FILES: AeComponentTokenFiles = {
  Wizard: {
    prefix: 'wizard-',
    files: [
      'primitives/Wizard/Wizard.module.css',
      'primitives/Wizard/Wizard.tsx',
      'primitives/Wizard/WizardFields.tsx',
      'primitives/Wizard/WizardModal.tsx',
    ],
  },
};
