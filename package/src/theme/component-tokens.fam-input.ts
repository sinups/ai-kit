import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

const dropZone = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'ChatDropZone', kind, description }) satisfies AeComponentTokenMeta;

const suggestions = (kind: AeComponentTokenMeta['kind'], description: string) =>
  ({ component: 'Suggestions', kind, description }) satisfies AeComponentTokenMeta;

export const FAM_INPUT_COMPONENT_TOKENS = {
  'suggestions-height': suggestions('length', 'Height of a suggestion chip'),
  'suggestions-padding': suggestions('length', 'Inner padding of a suggestion chip'),
  'suggestions-border': suggestions('other', 'Border of a suggestion chip'),
  'suggestions-radius': suggestions('length', 'Corner radius of a suggestion chip'),
  'suggestions-ring': suggestions('shadow', 'Inset ring that outlines a suggestion chip'),
  'suggestions-hover-bg': suggestions('color', 'Background of a suggestion chip under the pointer'),
  'chat-drop-zone-overlay-inset': dropZone(
    'length',
    'Distance between the edge of the chat and the overlay shown while files are dragged over it'
  ),
  'chat-drop-zone-overlay-border': dropZone(
    'other',
    'Border of the overlay shown while files are dragged over the chat'
  ),
  'chat-drop-zone-overlay-radius': dropZone(
    'length',
    'Corner radius of the overlay shown while files are dragged over the chat'
  ),
  'chat-drop-zone-overlay-bg': dropZone(
    'color',
    'Background of the overlay shown while files are dragged over the chat'
  ),
  'chat-drop-zone-content-opacity': dropZone(
    'number',
    'Opacity of the chat under the drop overlay while files are dragged over it; 0 with a transparent overlay leaves the host surface showing'
  ),
  'chat-drop-zone-overlay-tint': dropZone(
    'color',
    'Tint laid over the overlay background, so a translucent accent still leaves the overlay opaque'
  ),
  'chat-drop-zone-overlay-duration': dropZone(
    'duration',
    'How long the drop overlay takes to fade in; 0ms shows it at once'
  ),
  'chat-drop-zone-gap': dropZone(
    'length',
    'Space between the upload icon and the text of the drop overlay'
  ),
  'chat-drop-zone-text-gap': dropZone(
    'length',
    'Space between the heading and the hint of the drop overlay'
  ),
  'chat-drop-zone-text-align': dropZone(
    'other',
    'Alignment of the lines of the heading and hint of the drop overlay when they wrap'
  ),
  'chat-drop-zone-icon-radius': dropZone(
    'length',
    'Corner radius of the tile behind the upload icon of the drop overlay'
  ),
  'chat-drop-zone-icon-bg': dropZone(
    'color',
    'Background of the tile behind the upload icon of the drop overlay'
  ),
  'chat-drop-zone-icon-shadow': dropZone(
    'shadow',
    'Shadow of the tile behind the upload icon of the drop overlay'
  ),
  'chat-drop-zone-icon-color': dropZone('color', 'Color of the upload icon of the drop overlay'),
  'chat-drop-zone-icon-stroke': dropZone(
    'number',
    'Stroke width of the upload icon of the drop overlay'
  ),
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_INPUT_TOKEN_FILES: AeComponentTokenFiles = {
  Suggestions: {
    prefix: 'suggestions-',
    files: ['input/Suggestions.module.css', 'input/Suggestions.tsx'],
  },
  ChatDropZone: {
    prefix: 'chat-drop-zone-',
    files: ['input/ChatDropZone.module.css'],
  },
};
