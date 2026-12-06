import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FILE_ATTACHMENT_COMPONENT_TOKENS = {
  'file-attachment-max-width': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Widest a file chip grows before the name is cut',
  },
  'file-attachment-detail-font-size': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Text size of the line under the file name: size, pasted lines or the upload error',
  },
  'file-attachment-detail-line-height': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Line height of the line under the file name, also the height of the upload bar row',
  },
  'file-attachment-icon-stroke': {
    component: 'FileAttachment',
    kind: 'number',
    description: 'Stroke width of the file type icon in a chip',
  },
  'file-attachment-meta-grow': {
    component: 'FileAttachment',
    kind: 'number',
    description:
      'Whether the name column of a file chip stretches to push the buttons to the far edge, 0 or 1',
  },
  'file-attachment-progress-size': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Thickness of the upload bar in a file chip',
  },
  'file-attachment-progress-width': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Width of the upload bar in a file chip',
  },
  'file-attachment-progress-color': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Fill of the upload bar in a file chip',
  },
  'file-attachment-progress-track': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Empty part of the upload bar in a file chip',
  },
  'file-attachment-detail-numeric': {
    component: 'FileAttachment',
    kind: 'other',
    description:
      'Digit style of the line under the file name, tabular-nums keeps sizes from shifting',
  },
  'file-attachment-split-end': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Space after a cut file name, keeps the extension clear of a remove button pinned to the corner',
  },
  'file-attachment-enter-duration': {
    component: 'FileAttachment',
    kind: 'duration',
    description: 'How long a file chip takes to appear, 0s shows it at once',
  },
  'file-attachment-nudge-duration': {
    component: 'FileAttachment',
    kind: 'duration',
    description: 'How long a file chip shakes sideways when its upload fails, 0s keeps it still',
  },
  'file-attachment-action-position': {
    component: 'FileAttachment',
    kind: 'other',
    description:
      'How the remove button of a file chip is placed: absolute pins it to the corner, relative keeps it in the row',
  },
  'file-attachment-action-offset': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Distance of the remove button from the top and right edge of a file chip when it is pinned to the corner',
  },
  'file-attachment-action-size': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Width and height of the remove button of a file chip',
  },
  'file-attachment-action-icon-size': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Size of the cross inside the remove button of a file chip',
  },
  'file-attachment-action-radius': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Corner radius of the remove button of a file chip',
  },
  'file-attachment-action-border': {
    component: 'FileAttachment',
    kind: 'other',
    description: 'Border of the remove button of a file chip, as width, style and color',
  },
  'file-attachment-action-bg': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Background of the remove button of a file chip at rest',
  },
  'file-attachment-action-hover-bg': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Background of the remove button of a file chip under the pointer',
  },
  'file-attachment-action-opacity': {
    component: 'FileAttachment',
    kind: 'number',
    description:
      'Opacity of the remove button of a file chip before the pointer or focus reaches the chip',
  },
  'file-attachment-actions-gap': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Extra space between the retry and the remove button of a file chip, negative pulls them together',
  },
  'file-attachment-retry-size': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Width and height of the retry button of a failed file chip',
  },
  'file-attachment-retry-radius': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Corner radius of the retry button of a failed file chip',
  },
  'file-attachment-retry-hover-bg': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Background of the retry button of a failed file chip under the pointer',
  },
  'file-attachment-bg': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Background of a file chip',
  },
  'file-attachment-ring': {
    component: 'FileAttachment',
    kind: 'shadow',
    description: 'Line around a file chip, as a box shadow',
  },
  'file-attachment-error-ring': {
    component: 'FileAttachment',
    kind: 'shadow',
    description: 'Line around a file chip whose upload failed, as a box shadow',
  },
  'file-attachment-icon-box-size': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Width of the plate behind the file type icon and of the image thumbnail in a chip',
  },
  'file-attachment-icon-box-height': {
    component: 'FileAttachment',
    kind: 'length',
    description:
      'Height of the plate behind the file type icon, auto stretches it to the chip height',
  },
  'file-attachment-icon-box-align': {
    component: 'FileAttachment',
    kind: 'other',
    description:
      'Vertical placement of the icon plate in a chip: stretch fills the height, center keeps its own size',
  },
  'file-attachment-icon-box-radius': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Corner radius of the plate behind the file type icon',
  },
  'file-attachment-icon-box-bg': {
    component: 'FileAttachment',
    kind: 'color',
    description: 'Background of the plate behind the file type icon',
  },
  'file-attachment-icon-box-shadow': {
    component: 'FileAttachment',
    kind: 'shadow',
    description: 'Ring and shadow of the plate behind the file type icon',
  },
  'file-attachment-icon-size': {
    component: 'FileAttachment',
    kind: 'length',
    description: 'Size of the file type icon in a chip',
  },
  'file-attachment-done-duration': {
    component: 'FileAttachment',
    kind: 'duration',
    description:
      'How long the check mark takes to pop in after an upload finishes, 0s shows it at once',
  },
  'file-attachment-action-hit-shift': {
    component: 'FileAttachment',
    kind: 'other',
    description:
      'Shift of the 40px touch area of the remove button from its centre, as two translate values; the default moves it up and keeps its right edge on the button, so it neither covers the retry button nor widens the scrollable area of the container',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FILE_ATTACHMENT_TOKEN_FILES: AeComponentTokenFiles = {
  FileAttachment: {
    prefix: 'file-attachment-',
    files: ['input/FileAttachment.module.css', 'input/FileAttachment.tsx'],
  },
};
