import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_RECOMMENDATION_COMPONENT_TOKENS = {
  'recommendation-card-max-width': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Widest a recommendation card grows; none fills its container',
  },
  'recommendation-card-header-height': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Height of the header button with the icon, title and chevron',
  },
  'recommendation-card-header-padding': {
    component: 'RecommendationCard',
    kind: 'other',
    description: 'Padding of the header button',
  },
  'recommendation-card-icon-color': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Colour of the icon before the title',
  },
  'recommendation-card-icon-fill': {
    component: 'RecommendationCard',
    kind: 'color',
    description:
      'Fill of the default sparkle: none draws it outlined, currentColor solid; icons passed through `icon` keep their own',
  },
  'recommendation-card-head-rule-display': {
    component: 'RecommendationCard',
    kind: 'other',
    description: 'Display of the line under the header: block draws it, none drops it',
  },
  'recommendation-card-body-bg': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Fill behind the reason between the header and the footer',
  },
  'recommendation-card-body-padding': {
    component: 'RecommendationCard',
    kind: 'other',
    description: 'Padding around the reason',
  },
  'recommendation-card-footer-padding': {
    component: 'RecommendationCard',
    kind: 'other',
    description: 'Padding of the footer with the signal and the actions',
  },
  'recommendation-card-signal-color': {
    component: 'RecommendationCard',
    kind: 'color',
    description:
      'Filled bars of the signal in the footer; the Modern look uses the track, so the word carries the level',
  },
  'recommendation-card-signal-track': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Empty bars of the signal',
  },
  'recommendation-card-accepted-bg': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Fill of the accepted status in the footer; keep the success text at 4.5:1 on it',
  },
  'recommendation-card-accepted-padding': {
    component: 'RecommendationCard',
    kind: 'other',
    description: 'Padding of the accepted status in the footer',
  },
  'recommendation-card-menu-width': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Width of the list of alternatives',
  },
  'recommendation-card-option-selected-bg': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Fill of the picked option in the list of alternatives',
  },
  'recommendation-card-option-selected-shadow': {
    component: 'RecommendationCard',
    kind: 'shadow',
    description: 'Ring of the picked option in the list of alternatives',
  },
  'recommendation-card-check-display': {
    component: 'RecommendationCard',
    kind: 'other',
    description:
      'Display of the check before the picked option: inline-flex shows it, none leaves the fill and ring alone',
  },
  'recommendation-card-tag-bg': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Fill of the Recommended tag in the list of alternatives',
  },
  'recommendation-card-tag-color': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Text of the Recommended tag; keep it at 4.5:1 on the tag fill',
  },
  'recommendation-card-pill-height': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Height of the Alternative tag next to the title',
  },
  'recommendation-card-pill-font-size': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Text size of the Alternative tag next to the title',
  },
  'recommendation-card-pill-bg': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Fill of the Alternative tag next to the title',
  },
  'recommendation-card-pill-color': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Text of the Alternative tag; keep it at 4.5:1 on the tag fill in both schemes',
  },
  'recommendation-card-option-height': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Height of an option in the list of alternatives; touch screens keep 40px',
  },
  'recommendation-card-option-padding': {
    component: 'RecommendationCard',
    kind: 'other',
    description: 'Padding of an option in the list of alternatives',
  },
  'recommendation-card-option-font-size': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Text size of an option in the list of alternatives',
  },
  'recommendation-card-option-line-height': {
    component: 'RecommendationCard',
    kind: 'length',
    description: 'Line height of an option in the list of alternatives',
  },
  'recommendation-card-option-signal-color': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Filled signal bars of an option in the list of alternatives',
  },
  'recommendation-card-option-signal-strong': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Filled signal bars of an option with a strong signal (3)',
  },
  'recommendation-card-option-signal-weak': {
    component: 'RecommendationCard',
    kind: 'color',
    description: 'Filled signal bars of an option with a weak or medium signal (1, 2)',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_RECOMMENDATION_TOKEN_FILES: AeComponentTokenFiles = {
  RecommendationCard: {
    prefix: 'recommendation-card-',
    files: [
      'RecommendationCard/RecommendationCard.module.css',
      'RecommendationCard/RecommendationCard.tsx',
    ],
  },
};
