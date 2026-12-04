import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_SESSIONS_COMPONENT_TOKENS = {
  'session-list-pin-color': {
    component: 'SessionList',
    kind: 'color',
    description: 'Color of the pin glyph next to the title of a pinned session',
  },
  'session-list-grouped-pin-display': {
    component: 'SessionList',
    kind: 'other',
    description:
      'Display of the pin glyph inside the Pinned date group, none hides the repeat of the group label',
  },
  'session-list-actions-duration': {
    component: 'SessionList',
    kind: 'duration',
    description: 'Fade-in time of the row actions button on hover or focus, 0ms shows it at once',
  },
  'session-preview-padding': {
    component: 'SessionPreview',
    kind: 'length',
    description: 'Padding around the header and the messages of a session preview',
  },
  'session-preview-meta-separator': {
    component: 'SessionPreview',
    kind: 'other',
    description:
      'Content drawn between the stats of a session preview, a quoted string such as a middle dot',
  },
  'session-preview-meta-row-gap': {
    component: 'SessionPreview',
    kind: 'length',
    description: 'Gap between wrapped lines of the stats of a session preview',
  },
  'session-preview-meta-icon-display': {
    component: 'SessionPreview',
    kind: 'other',
    description:
      'Display of the small icons before the message count and the branch of a session preview',
  },
  'session-preview-meta-numeric': {
    component: 'SessionPreview',
    kind: 'other',
    description:
      'Font variant numeric of the stats of a session preview, tabular-nums keeps digits aligned',
  },
  'export-dialog-label-font-size': {
    component: 'ExportDialog',
    kind: 'length',
    description: 'Font size of the Preview label above the export preview',
  },
  'export-dialog-label-line-height': {
    component: 'ExportDialog',
    kind: 'length',
    description: 'Line height of the Preview label above the export preview',
  },
  'export-dialog-preview-radius': {
    component: 'ExportDialog',
    kind: 'length',
    description: 'Corner radius of the scrolling well that holds the export preview',
  },
  'export-dialog-preview-edge': {
    component: 'ExportDialog',
    kind: 'shadow',
    description: 'Inset shadow that draws the edge of the export preview well',
  },
  'export-dialog-narrow-action-flex': {
    component: 'ExportDialog',
    kind: 'other',
    description:
      'Flex of the Copy and Download buttons on a screen narrower than 36em, 1 1 0 splits the row between them',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_SESSIONS_TOKEN_FILES: AeComponentTokenFiles = {
  SessionList: {
    prefix: 'session-list-',
    files: ['sessions/SessionList.module.css', 'sessions/SessionList.tsx'],
  },
  SessionPreview: {
    prefix: 'session-preview-',
    files: ['sessions/SessionPreview.module.css', 'sessions/SessionPreview.tsx'],
  },
  ExportDialog: {
    prefix: 'export-dialog-',
    files: ['sessions/ExportDialog.module.css', 'sessions/ExportDialog.tsx'],
  },
};
