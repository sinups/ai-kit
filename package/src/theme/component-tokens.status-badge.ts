import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const STATUS_BADGE_COMPONENT_TOKENS = {
  'status-badge-dot-label-color': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the label next to the status dot',
  },
  'status-badge-dot-label-warning': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the label next to the dot of a warning status',
  },
  'status-badge-dot-label-danger': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the label next to the dot of a failed status',
  },
  'status-badge-sign-padding': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Padding of the badge on the side where the sign of the status stands',
  },
  'status-badge-gap': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Space between the sign of the status and the label inside the badge',
  },
  'status-badge-badge-dot-display': {
    component: 'StatusBadge',
    kind: 'other',
    description:
      'Display of the dot of the badge variant, falls back to status-badge-dot-display; Modern hides it and draws the status mark instead',
  },
  'status-badge-badge-glyph-display': {
    component: 'StatusBadge',
    kind: 'other',
    description:
      'Display of the icon or loader of the badge variant, falls back to status-badge-glyph-display; Modern hides it and draws the status mark instead',
  },
  'status-badge-mark-display': {
    component: 'StatusBadge',
    kind: 'other',
    description:
      'Display of the status mark (ring while running, check when done, clock while waiting) in the badge variant, none by default and inline-flex in Modern like the pills of AgentTree',
  },
  'status-badge-unsigned-padding': {
    component: 'StatusBadge',
    kind: 'length',
    description:
      'Start padding of a badge whose status has no sign in the look, such as success and error in Modern before the mark; the badge padding by default',
  },
  'status-badge-glyph-display': {
    component: 'StatusBadge',
    kind: 'other',
    description:
      'Display of the icon or loader of a status that a look shows as a dot or a bare word',
  },
  'status-badge-dot-display': {
    component: 'StatusBadge',
    kind: 'other',
    description: 'Display of the dot that replaces the icon or loader of a status',
  },
  'status-badge-dot-size': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Diameter of the status dot at sizes xs and sm',
  },
  'status-badge-icon-size-xs': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Size of the status icon inside a badge of size xs',
  },
  'status-badge-success-bg': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Background of the badge of a successful status',
  },
  'status-badge-success-color': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Text color of the badge of a successful status',
  },
  'status-badge-info-bg': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Background of the badge of a running status',
  },
  'status-badge-info-color': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Text color of the badge of a running status',
  },
  'status-badge-danger-bg': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Background of the badge of a failed status',
  },
  'status-badge-dot-neutral': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the still dot of a pending status inside the badge',
  },
  'status-badge-warning-color': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Text color of the badge of a status that waits for a person',
  },
  'status-badge-text-font-size': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Font size of the label of the dot variant at size sm',
  },
  'status-badge-text-font-size-xs': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Font size of the label of the dot variant at size xs',
  },
  'status-badge-text-line-height': {
    component: 'StatusBadge',
    kind: 'length',
    description: 'Line height of the label of the dot variant at sizes xs and sm',
  },
  'status-badge-sign-neutral': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the dot of an idle, pending or disabled status in the dot variant',
  },
  'status-badge-sign-info': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the dot or loader of a running status in the dot variant',
  },
  'status-badge-sign-success': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the dot of a successful status in the dot variant',
  },
  'status-badge-sign-warning': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the dot of a warning or needs-auth status in the dot variant',
  },
  'status-badge-sign-danger': {
    component: 'StatusBadge',
    kind: 'color',
    description: 'Color of the dot of a failed status in the dot variant',
  },
  'status-mark-gap': {
    component: 'StatusMark',
    kind: 'length',
    description: 'Space between the mark and the word after it',
  },
  'status-mark-running-color': {
    component: 'StatusMark',
    kind: 'color',
    description: 'Color of the ring of a running mark',
  },
  'status-mark-success-fill': {
    component: 'StatusMark',
    kind: 'color',
    description: 'Fill of the disc under the check of a done mark',
  },
  'status-mark-success-color': {
    component: 'StatusMark',
    kind: 'color',
    description: 'Color of the check of a done mark',
  },
  'status-mark-success-check-scale': {
    component: 'StatusMark',
    kind: 'number',
    description: 'Scale of the check inside the done mark, below 1 when it sits on a disc',
  },
  'status-mark-success-check-width': {
    component: 'StatusMark',
    kind: 'number',
    description: 'Stroke width of the check of a done mark',
  },
  'status-mark-success-pop-duration': {
    component: 'StatusMark',
    kind: 'duration',
    description: 'Duration of the pop of a mark that has just become done',
  },
  'status-mark-error-fill': {
    component: 'StatusMark',
    kind: 'color',
    description: 'Fill of the disc of a failed mark',
  },
  'status-mark-error-sign-color': {
    component: 'StatusMark',
    kind: 'color',
    description: 'Color of the exclamation sign inside a failed mark',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const STATUS_BADGE_TOKEN_FILES: AeComponentTokenFiles = {
  StatusBadge: {
    prefix: 'status-badge-',
    files: ['primitives/StatusBadge/StatusBadge.module.css'],
    shared: [
      'status-mark-gap',
      'status-mark-running-color',
      'status-mark-success-fill',
      'status-mark-success-color',
      'status-mark-success-check-scale',
      'status-mark-success-check-width',
      'status-mark-success-pop-duration',
      'status-mark-error-fill',
      'status-mark-error-sign-color',
    ],
  },
  StatusMark: {
    prefix: 'status-mark-',
    files: ['primitives/StatusMark/StatusMark.module.css'],
  },
};
