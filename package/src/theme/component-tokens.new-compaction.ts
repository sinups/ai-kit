import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const compaction = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'ContextCompaction', kind, description }) satisfies AeComponentTokenMeta;

export const NEW_COMPACTION_COMPONENT_TOKENS = {
  'context-compaction-padding': compaction(
    'length',
    'Padding inside the card of the context compaction panel'
  ),
  'context-compaction-header-gap': compaction(
    'length',
    'Space between the header and the usage bar of the context compaction panel'
  ),
  'context-compaction-bar-size': compaction(
    'length',
    'Height of the segmented usage bar of the context compaction panel'
  ),
  'context-compaction-meta-gap': compaction(
    'length',
    'Space between the line with the token counts and the list of entries of the context compaction panel'
  ),
  'context-compaction-row-height': compaction(
    'length',
    'Height of an entry row of the context compaction panel'
  ),
  'context-compaction-icon-size': compaction(
    'length',
    'Size of the kind icon in an entry row of the context compaction panel'
  ),
  'context-compaction-footer-padding': compaction(
    'length',
    'Padding of the footer with the colors and the Compact now button of the context compaction panel'
  ),
  'context-compaction-swatch-radius': compaction(
    'length',
    'Corner radius of the color squares in the legend of the context compaction panel'
  ),
  'context-compaction-swatch-size': compaction(
    'length',
    'Size of the color squares in the legend of the context compaction panel'
  ),
  'context-compaction-bar-gap': compaction(
    'length',
    'Gap between the slices of the usage bar of the context compaction panel'
  ),
  'context-compaction-user-icon-color': compaction(
    'color',
    "Color of the icon of the person's messages in the list of the context compaction panel, the color of the person's messages by default"
  ),
  'context-compaction-system-color': compaction(
    'color',
    'Color of system prompt entries in the bar, the icons and the legend of the context compaction panel'
  ),
  'context-compaction-tools-color': compaction(
    'color',
    'Color of tool definition entries in the bar and the icons of the context compaction panel'
  ),
  'context-compaction-user-color': compaction(
    'color',
    "Color of the person's messages in the bar, the icons and the legend of the context compaction panel"
  ),
  'context-compaction-assistant-color': compaction(
    'color',
    "Color of the agent's messages in the bar, the icons and the legend of the context compaction panel"
  ),
  'context-compaction-tool-color': compaction(
    'color',
    'Color of tool results in the bar, the icons and the legend of the context compaction panel'
  ),
  'context-compaction-file-color': compaction(
    'color',
    'Color of files in the bar, the icons and the legend of the context compaction panel'
  ),
  'context-compaction-summary-color': compaction(
    'color',
    'Color of summaries in the bar, the icons and the legend of the context compaction panel'
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_COMPACTION_TOKEN_FILES: AeComponentTokenFiles = {
  ContextCompaction: {
    prefix: 'context-compaction-',
    files: ['ContextCompaction/ContextCompaction.module.css'],
    shared: [],
  },
};
