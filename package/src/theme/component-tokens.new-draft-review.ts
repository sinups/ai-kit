import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_DRAFT_REVIEW_COMPONENT_TOKENS = {
  'draft-review-max-width': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Widest a draft card grows; none fills its container',
  },
  'draft-review-header-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding of the header with the title, tag, value and subtitle',
  },
  'draft-review-title-font-size': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Text size of the title and the value in the header',
  },
  'draft-review-title-line-height': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Line height of the title and the value in the header',
  },
  'draft-review-body-bg': {
    component: 'DraftReviewCard',
    kind: 'color',
    description: 'Fill behind the recipient row, the text and the receipt',
  },
  'draft-review-meta-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding of the row with the recipient and the attachment',
  },
  'draft-review-meta-gap': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Gap between the recipient and the attachment in their row',
  },
  'draft-review-recipient-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding of the recipient button',
  },
  'draft-review-recipient-gap': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Gap between the name, the address and the chevron in the recipient button',
  },
  'draft-review-file-gap': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Gap between the clip, the file name and the remove button',
  },
  'draft-review-icon-size': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Size of the chevron, the clip and the plus in the recipient row',
  },
  'draft-review-recipient-shadow': {
    component: 'DraftReviewCard',
    kind: 'shadow',
    description: 'Ring of the recipient button',
  },
  'draft-review-menu-width': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Width of the list of recipients',
  },
  'draft-review-check-color': {
    component: 'DraftReviewCard',
    kind: 'color',
    description: 'Check next to the picked recipient in the list',
  },
  'draft-review-avatar-size': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Size of the photo or initials in the list of recipients',
  },
  'draft-review-avatar-radius': {
    component: 'DraftReviewCard',
    kind: 'length',
    description: 'Corner radius of the photo or initials in the list of recipients',
  },
  'draft-review-avatar-bg': {
    component: 'DraftReviewCard',
    kind: 'color',
    description: 'Fill behind the initials in the list of recipients',
  },
  'draft-review-avatar-color': {
    component: 'DraftReviewCard',
    kind: 'color',
    description: 'Colour of the initials; keep it at 4.5:1 on the avatar fill',
  },
  'draft-review-body-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding around the text of the draft',
  },
  'draft-review-link-color': {
    component: 'DraftReviewCard',
    kind: 'color',
    description: 'Colour of the link after the text; keep it at 4.5:1 on the card',
  },
  'draft-review-link-decoration': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Underline of the link after the text at rest, for example underline or none',
  },
  'draft-review-editor-bg': {
    component: 'DraftReviewCard',
    kind: 'color',
    description: 'Fill of the field the text turns into while it is edited',
  },
  'draft-review-editor-shadow': {
    component: 'DraftReviewCard',
    kind: 'shadow',
    description: 'Ring of the edit field',
  },
  'draft-review-editor-shadow-focus': {
    component: 'DraftReviewCard',
    kind: 'shadow',
    description: 'Ring of the edit field while it has focus',
  },
  'draft-review-tune-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding of the row with the tones, the edit button and the shortcut hint',
  },
  'draft-review-receipt-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding of the one-line receipt after Send or Discard',
  },
  'draft-review-footer-height': {
    component: 'DraftReviewCard',
    kind: 'length',
    description:
      'Least height of the footer, so it keeps its size when the buttons leave after Send or Discard',
  },
  'draft-review-footer-padding': {
    component: 'DraftReviewCard',
    kind: 'other',
    description: 'Padding of the footer with the author, the status and the buttons',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_DRAFT_REVIEW_TOKEN_FILES: AeComponentTokenFiles = {
  DraftReviewCard: {
    prefix: 'draft-review-',
    files: ['DraftReviewCard/DraftReviewCard.module.css', 'DraftReviewCard/DraftReviewCard.tsx'],
  },
};
