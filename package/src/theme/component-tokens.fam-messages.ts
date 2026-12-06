import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_MESSAGES_COMPONENT_TOKENS = {
  'user-message-bubble-padding': {
    component: 'UserMessage',
    kind: 'length',
    description: 'Padding of the bubble of a user message',
  },
  'user-message-bubble-radius': {
    component: 'UserMessage',
    kind: 'length',
    description: 'Corner radius of the bubble of a user message',
  },
  'user-message-bubble-shadow': {
    component: 'UserMessage',
    kind: 'shadow',
    description: 'Ring around the bubble of a user message',
  },
  'user-message-image-padding': {
    component: 'UserMessage',
    kind: 'length',
    description: 'Padding of the frame around an image attached to a user message',
  },
  'user-message-image-bg': {
    component: 'UserMessage',
    kind: 'color',
    description: 'Background of the frame around an image attached to a user message',
  },
  'user-message-image-shadow': {
    component: 'UserMessage',
    kind: 'shadow',
    description: 'Edge of the frame around an image attached to a user message',
  },
  'user-message-image-radius': {
    component: 'UserMessage',
    kind: 'length',
    description: 'Corner radius of the frame around an image attached to a user message',
  },
  'user-message-image-inner-radius': {
    component: 'UserMessage',
    kind: 'length',
    description: 'Corner radius of an image inside its frame in a user message',
  },
  'command-chip-height': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Height of the badge of a slash command, sizes xs and sm',
  },
  'command-chip-padding': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Padding of the badge of a slash command',
  },
  'command-chip-radius': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Corner radius of the badge of a slash command',
  },
  'command-chip-bg': {
    component: 'CommandChip',
    kind: 'color',
    description: 'Background of the badge of a slash command',
  },
  'command-chip-color': {
    component: 'CommandChip',
    kind: 'color',
    description: 'Text color of the badge of a slash command',
  },
  'command-chip-font': {
    component: 'CommandChip',
    kind: 'font',
    description: 'Font family of the command name in its badge',
  },
  'command-chip-font-size': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Font size of the command name in its badge, sizes xs and sm',
  },
  'command-chip-line-height': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Line height of the command name in its badge, sizes xs and sm',
  },
  'command-chip-md-height': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Height of the badge of a slash command, size md',
  },
  'command-chip-md-padding': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Padding of the badge of a slash command, size md',
  },
  'command-chip-md-font-size': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Font size of the command name in its badge, size md',
  },
  'command-chip-md-args-font-size': {
    component: 'CommandChip',
    kind: 'length',
    description: 'Font size of the arguments next to a command chip of size md',
  },
  'command-chip-icon-display': {
    component: 'CommandChip',
    kind: 'other',
    description: 'Display of the slash icon of a command badge without its own icon',
  },
  'command-chip-slash-display': {
    component: 'CommandChip',
    kind: 'other',
    description: 'Display of the slash character drawn before the command name',
  },
  'error-message-card-border-width': {
    component: 'ErrorMessage',
    kind: 'length',
    description: 'Border width of the error card',
  },
  'error-message-card-edge-width': {
    component: 'ErrorMessage',
    kind: 'length',
    description: 'Width of the inset edge drawn by a shadow around the error card',
  },
  'error-message-card-edge-color': {
    component: 'ErrorMessage',
    kind: 'color',
    description: 'Color of the inset edge around the error card',
  },
  'error-message-card-bg': {
    component: 'ErrorMessage',
    kind: 'color',
    description: 'Background of the error card in its error tone',
  },
  'error-message-card-padding': {
    component: 'ErrorMessage',
    kind: 'length',
    description: 'Padding of the error card',
  },
  'error-message-card-control-height': {
    component: 'ErrorMessage',
    kind: 'length',
    description: 'Minimum height of the Retry button of the error card',
  },
  'edit-message-composer-padding': {
    component: 'EditMessageComposer',
    kind: 'length',
    description: 'Padding of the inline editor of a sent message',
  },
  'edit-message-composer-radius': {
    component: 'EditMessageComposer',
    kind: 'length',
    description: 'Corner radius of the inline editor of a sent message',
  },
  'edit-message-composer-border-color': {
    component: 'EditMessageComposer',
    kind: 'color',
    description: 'Border color of the inline editor of a sent message',
  },
  'edit-message-composer-bg': {
    component: 'EditMessageComposer',
    kind: 'color',
    description: 'Background of the inline editor of a sent message',
  },
  'edit-message-composer-shadow': {
    component: 'EditMessageComposer',
    kind: 'shadow',
    description: 'Shadow of the inline editor of a sent message',
  },
  'edit-message-composer-action-height': {
    component: 'EditMessageComposer',
    kind: 'length',
    description: 'Height of the Cancel and Save buttons of the inline message editor',
  },
  'edit-message-composer-cancel-border-color': {
    component: 'EditMessageComposer',
    kind: 'color',
    description:
      'Border color of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface',
  },
  'edit-message-composer-cancel-bg': {
    component: 'EditMessageComposer',
    kind: 'color',
    description:
      'Background of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface',
  },
  'edit-message-composer-cancel-shadow': {
    component: 'EditMessageComposer',
    kind: 'shadow',
    description:
      'Ring and lift of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface',
  },
  'edit-message-composer-cancel-color': {
    component: 'EditMessageComposer',
    kind: 'color',
    description:
      'Text color of the Cancel button of the inline message editor; Default keeps the quiet text button, Modern a raised surface',
  },
  'edit-message-composer-cancel-hover-bg': {
    component: 'EditMessageComposer',
    kind: 'color',
    description:
      'Background of the Cancel button under the pointer of the inline message editor; Default keeps the quiet text button, Modern a raised surface',
  },
  'edit-message-composer-cancel-hover-shadow': {
    component: 'EditMessageComposer',
    kind: 'shadow',
    description:
      'Ring and lift of the Cancel button under the pointer of the inline message editor; Default keeps the quiet text button, Modern a raised surface',
  },
  'edit-message-composer-hint-text-display': {
    component: 'EditMessageComposer',
    kind: 'other',
    description:
      'Display of the sentence hint of the edit composer, `block` by default, `none` hides it',
  },
  'edit-message-composer-hint-keys-display': {
    component: 'EditMessageComposer',
    kind: 'other',
    description:
      'Display of the single key hint of the edit composer (Enter key, then `labels.hintSend`), `none` by default, `flex` shows it',
  },
  'feedback-form-reason-height': {
    component: 'FeedbackForm',
    kind: 'length',
    description: 'Height of a reason pill of the feedback form',
  },
  'feedback-form-reason-padding': {
    component: 'FeedbackForm',
    kind: 'length',
    description: 'Inline padding of a reason pill of the feedback form',
  },
  'feedback-form-reason-font-size': {
    component: 'FeedbackForm',
    kind: 'length',
    description: 'Font size of a reason pill of the feedback form',
  },
  'feedback-form-reason-font-weight': {
    component: 'FeedbackForm',
    kind: 'number',
    description: 'Font weight of a reason pill of the feedback form',
  },
  'feedback-form-reason-bg': {
    component: 'FeedbackForm',
    kind: 'color',
    description: 'Background of a reason pill that is not picked',
  },
  'feedback-form-reason-shadow': {
    component: 'FeedbackForm',
    kind: 'shadow',
    description: 'Ring of a reason pill that is not picked',
  },
  'feedback-form-reason-color': {
    component: 'FeedbackForm',
    kind: 'color',
    description: 'Text color of a reason pill that is not picked',
  },
  'feedback-form-reason-hover-bg': {
    component: 'FeedbackForm',
    kind: 'color',
    description: 'Background of a reason pill that is not picked, under the pointer',
  },
  'feedback-form-reason-hover-color': {
    component: 'FeedbackForm',
    kind: 'color',
    description: 'Text color of a reason pill that is not picked, under the pointer',
  },
  'feedback-form-reason-checked-border': {
    component: 'FeedbackForm',
    kind: 'other',
    description: 'Border of a picked reason pill',
  },
  'feedback-form-reason-checked-bg': {
    component: 'FeedbackForm',
    kind: 'color',
    description: 'Background of a picked reason pill',
  },
  'feedback-form-reason-checked-color': {
    component: 'FeedbackForm',
    kind: 'color',
    description: 'Text color of a picked reason pill',
  },
  'feedback-form-reason-icon-display': {
    component: 'FeedbackForm',
    kind: 'other',
    description: 'Display of the check mark inside a picked reason pill',
  },
  'feedback-form-reason-transition': {
    component: 'FeedbackForm',
    kind: 'other',
    description: 'Color transition of a reason pill when it is picked or hovered',
  },
  'feedback-form-action-height': {
    component: 'FeedbackForm',
    kind: 'length',
    description: 'Height of the Skip and Send buttons of the feedback form',
  },
  'feedback-form-skip-border-color': {
    component: 'FeedbackForm',
    kind: 'color',
    description:
      'Border color of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface',
  },
  'feedback-form-skip-bg': {
    component: 'FeedbackForm',
    kind: 'color',
    description:
      'Background of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface',
  },
  'feedback-form-skip-shadow': {
    component: 'FeedbackForm',
    kind: 'shadow',
    description:
      'Ring and lift of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface',
  },
  'feedback-form-skip-color': {
    component: 'FeedbackForm',
    kind: 'color',
    description:
      'Text color of the Skip button of the feedback form; Default keeps the quiet text button, Modern a raised surface',
  },
  'feedback-form-skip-hover-bg': {
    component: 'FeedbackForm',
    kind: 'color',
    description:
      'Background of the Skip button under the pointer of the feedback form; Default keeps the quiet text button, Modern a raised surface',
  },
  'feedback-form-skip-hover-shadow': {
    component: 'FeedbackForm',
    kind: 'shadow',
    description:
      'Ring and lift of the Skip button under the pointer of the feedback form; Default keeps the quiet text button, Modern a raised surface',
  },
  'rewind-dialog-header-min-height': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Minimum height of the header of the rewind dialog',
  },
  'rewind-dialog-header-padding': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Padding of the header of the rewind dialog',
  },
  'rewind-dialog-title-font-size': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Font size of the title of the rewind dialog',
  },
  'rewind-dialog-title-line-height': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Line height of the title of the rewind dialog',
  },
  'rewind-dialog-close-icon-size': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Size of the cross icon of the close button of the rewind dialog',
  },
  'rewind-dialog-close-color': {
    component: 'RewindDialog',
    kind: 'color',
    description: 'Color of the close button of the rewind dialog',
  },
  'rewind-dialog-close-radius': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Corner radius of the close button of the rewind dialog',
  },
  'rewind-dialog-close-hover-bg': {
    component: 'RewindDialog',
    kind: 'color',
    description: 'Background of the close button of the rewind dialog under the pointer',
  },
  'rewind-dialog-close-hover-color': {
    component: 'RewindDialog',
    kind: 'color',
    description: 'Color of the close button of the rewind dialog under the pointer',
  },
  'rewind-dialog-close-transition': {
    component: 'RewindDialog',
    kind: 'other',
    description:
      'Color and background transition of the close button of the rewind dialog, none by default',
  },
  'rewind-dialog-close-display': {
    component: 'RewindDialog',
    kind: 'other',
    description:
      'Display of the close button of the rewind dialog, `inline-flex` by default, `none` hides it and leaves Cancel and Escape',
  },
  'rewind-dialog-body-padding': {
    component: 'RewindDialog',
    kind: 'length',
    description: 'Padding of the body of the rewind dialog',
  },
  'tool-result-notice-note-padding': {
    component: 'ToolResultNotice',
    kind: 'length',
    description: 'Padding of the quoted feedback of a rejected tool call',
  },
  'tool-result-notice-note-edge': {
    component: 'ToolResultNotice',
    kind: 'other',
    description: 'Start border that marks the quoted feedback of a rejected tool call',
  },
  'tool-result-notice-note-radius': {
    component: 'ToolResultNotice',
    kind: 'length',
    description: 'Corner radius of the quoted feedback of a rejected tool call',
  },
  'tool-result-notice-note-bg': {
    component: 'ToolResultNotice',
    kind: 'color',
    description: 'Background of the quoted feedback of a rejected tool call',
  },
  'tool-result-notice-note-shadow': {
    component: 'ToolResultNotice',
    kind: 'shadow',
    description: 'Inset ring of the quoted feedback of a rejected tool call',
  },
  'tool-result-notice-icon-size': {
    component: 'ToolResultNotice',
    kind: 'length',
    description:
      'Size of the variant icon of a tool result notice, 12px by default and 16px in Modern like the other tool rows',
  },
  'tool-result-notice-gap': {
    component: 'ToolResultNotice',
    kind: 'length',
    description:
      'Space between the icon, label and detail of a tool result notice, 8px by default and 10px in Modern',
  },
  'tool-result-notice-min-height': {
    component: 'ToolResultNotice',
    kind: 'length',
    description:
      'Minimum height of the row of a tool result notice, auto by default and 44px in Modern like the other tool cards',
  },
  'tool-result-notice-padding-inline': {
    component: 'ToolResultNotice',
    kind: 'length',
    description:
      'Inline padding of the row of a tool result notice, 0 by default and 14px in Modern',
  },
  'tool-result-notice-row-grow': {
    component: 'ToolResultNotice',
    kind: 'number',
    description:
      'Flex grow of the row of a tool result notice, 1 in Modern so the chevron sits at the end of the card',
  },
  'tool-result-notice-content-grow': {
    component: 'ToolResultNotice',
    kind: 'number',
    description:
      'Flex grow of the label and detail of a tool result notice, 1 in Modern so the chevron is pushed to the end of the card',
  },
  'tool-result-notice-chevron-rotate': {
    component: 'ToolResultNotice',
    kind: 'other',
    description:
      'Base rotation of the chevron of a tool result notice, 90deg in Modern so it points down like the other tool cards',
  },
  'tool-result-notice-chevron-open-rotate': {
    component: 'ToolResultNotice',
    kind: 'other',
    description:
      'Extra rotation of the chevron of an open tool result notice, 180deg in Modern so it points up',
  },
  'tool-result-notice-bg': {
    component: 'ToolResultNotice',
    kind: 'color',
    description:
      'Background of a tool result notice, transparent by default and the tool surface in Modern',
  },
  'tool-result-notice-shadow': {
    component: 'ToolResultNotice',
    kind: 'shadow',
    description: 'Shadow of a tool result notice, none by default and the card shadow in Modern',
  },
  'tool-result-notice-open-padding-bottom': {
    component: 'ToolResultNotice',
    kind: 'length',
    description:
      'Space under the details of an open tool result notice, 0 by default and 12px in Modern',
  },
  'tool-result-notice-details-padding-inline': {
    component: 'ToolResultNotice',
    kind: 'length',
    description:
      'Inline padding of the details of a tool result notice, 20px at the start by default; in Modern it lines them up with the label inside the card',
  },
  'memory-notice-icon-color': {
    component: 'MemoryNotice',
    kind: 'color',
    description: 'Color of the bookmark icon of a memory notice',
  },
  'memory-notice-title-color': {
    component: 'MemoryNotice',
    kind: 'color',
    description: 'Text color of the title of a memory notice',
  },
  'memory-notice-chevron-transition': {
    component: 'MemoryNotice',
    kind: 'other',
    description: 'Turn of the chevron of a memory notice when it opens or closes',
  },
  'memory-notice-unfold-duration': {
    component: 'MemoryNotice',
    kind: 'duration',
    description: 'Time the saved text of a memory notice takes to unfold or fold',
  },
  'memory-notice-fade-duration': {
    component: 'MemoryNotice',
    kind: 'duration',
    description: 'Time the saved text of a memory notice takes to fade in or out',
  },
  'memory-notice-fade-delay': {
    component: 'MemoryNotice',
    kind: 'duration',
    description: 'Pause before the saved text of a memory notice starts to fade in',
  },
  'memory-notice-chevron-size': {
    component: 'MemoryNotice',
    kind: 'length',
    description: 'Size of the chevron that opens a memory notice',
  },
  'memory-notice-unfold-ease': {
    component: 'MemoryNotice',
    kind: 'other',
    description: 'Easing of the unfold and fade of the saved text of a memory notice',
  },
  'media-part-video-border-color': {
    component: 'MediaPart',
    kind: 'color',
    description: 'Border color of a video in an answer',
  },
  'media-part-video-shadow': {
    component: 'MediaPart',
    kind: 'shadow',
    description: 'Edge shadow of a video in an answer',
  },
  'media-part-file-hover-bg': {
    component: 'MediaPart',
    kind: 'color',
    description: 'Hover background of a file chip in an answer',
  },
  'media-part-focus-color': {
    component: 'MediaPart',
    kind: 'color',
    description: 'Focus ring color of a file chip in an answer',
  },
  'artifact-panel-header-rule-width': {
    component: 'ArtifactPanel',
    kind: 'length',
    description: 'Width of the line under the header of the artifact panel',
  },
  'artifact-panel-header-rule-color': {
    component: 'ArtifactPanel',
    kind: 'color',
    description: 'Color of the line under the header of the artifact panel',
  },
  'artifact-panel-focus-color': {
    component: 'ArtifactPanel',
    kind: 'color',
    description: 'Focus ring color of the title of the artifact panel',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_MESSAGES_TOKEN_FILES: AeComponentTokenFiles = {
  UserMessage: {
    prefix: 'user-message-',
    files: ['UserMessage/UserMessage.module.css'],
  },
  CommandChip: {
    prefix: 'command-chip-',
    files: ['message-actions/CommandChip/CommandChip.module.css'],
  },
  EditMessageComposer: {
    prefix: 'edit-message-composer-',
    files: ['message-actions/EditMessageComposer/EditMessageComposer.module.css'],
  },
  FeedbackForm: {
    prefix: 'feedback-form-',
    files: ['message-actions/FeedbackForm/FeedbackForm.module.css'],
  },
  RewindDialog: {
    prefix: 'rewind-dialog-',
    files: ['message-actions/RewindDialog/RewindDialog.module.css'],
  },
  ToolResultNotice: {
    prefix: 'tool-result-notice-',
    files: ['message-actions/ToolResultNotice/ToolResultNotice.module.css'],
    shared: [
      'tool-row-base-icon-size',
      'tool-row-base-gap',
      'tool-row-base-min-height',
      'tool-row-base-padding-inline',
      'tool-row-base-row-grow',
      'tool-row-base-content-grow',
      'tool-row-base-chevron-rotate',
      'tool-row-base-chevron-open-rotate',
    ],
  },
  MemoryNotice: {
    prefix: 'memory-notice-',
    files: ['message-actions/MemoryNotice/MemoryNotice.module.css'],
  },
  MediaPart: {
    prefix: 'media-part-',
    files: ['media/MediaPart/MediaPart.module.css'],
  },
  ArtifactPanel: {
    prefix: 'artifact-panel-',
    files: ['artifacts/ArtifactPanel/ArtifactPanel.module.css'],
    shared: ['panel-inset'],
  },
};
