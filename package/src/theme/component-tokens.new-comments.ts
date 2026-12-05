import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const NEW_COMMENTS_COMPONENT_TOKENS = {
  'comment-avatar-shadow': {
    component: 'AgentCommentThread',
    kind: 'shadow',
    description: 'Ring around the 20px avatars of comment threads and comments panels',
  },
  'comment-indent': {
    component: 'AgentCommentThread',
    kind: 'length',
    description:
      'Indent of comment text, details and actions under the author name, zero in narrow containers',
  },
  'comment-text-gap': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Space between the author line and the text of a comment in a thread',
  },
  'comment-mention-color': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Text colour of an @mention inside a comment, the text colour by default',
  },
  'comment-mention-font-weight': {
    component: 'AgentCommentThread',
    kind: 'number',
    description: 'Font weight of an @mention inside a comment, 500 by default',
  },
  'comment-muted-avatar-opacity': {
    component: 'AgentCommentThread',
    kind: 'number',
    description: 'Opacity of the avatar of a resolved comment in a comments panel',
  },
  'comment-send-idle-bg': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Fill of the send button while the field is empty',
  },
  'comment-send-idle-color': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Arrow colour of the send button while the field is empty',
  },
  'comment-report-success-fill': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Disc behind the check of a successful report line, transparent by default',
  },
  'comment-report-mark-size': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Size of the status mark of a report line',
  },
  'comment-caret-color': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Caret colour of the reply and comment fields of threads and panels',
  },
  'comment-send-radius': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Corner radius of the send button of the reply and comment fields',
  },
  'comment-thread-max-width': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Widest a comment thread card grows inside its container',
  },
  'comment-thread-height': {
    component: 'AgentCommentThread',
    kind: 'length',
    description:
      'Fixed height of a thread card with messages; the messages scroll inside and the field stays at the bottom, content height by default',
  },
  'comment-thread-head-height': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Least height of the header with the title, the count and the close button',
  },
  'comment-thread-head-padding': {
    component: 'AgentCommentThread',
    kind: 'other',
    description: 'Padding of the header of a comment thread',
  },
  'comment-thread-title-color': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Text colour of the title of a comment thread',
  },
  'comment-thread-title-font-size': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Text size of the title of a comment thread',
  },
  'comment-thread-title-line-height': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Line height of the title of a comment thread',
  },
  'comment-thread-composer-rule-display': {
    component: 'AgentCommentThread',
    kind: 'other',
    description: 'Whether a line separates the messages from the reply field, block or none',
  },
  'comment-thread-body-bg': {
    component: 'AgentCommentThread',
    kind: 'color',
    description: 'Fill behind the messages of a comment thread',
  },
  'comment-thread-body-max-height': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Height after which the messages of a thread scroll',
  },
  'comment-thread-gap': {
    component: 'AgentCommentThread',
    kind: 'length',
    description: 'Space between two messages of a comment thread',
  },
  'comment-thread-body-padding': {
    component: 'AgentCommentThread',
    kind: 'other',
    description: 'Padding around the messages and the states of a comment thread',
  },
  'comment-thread-footer-padding': {
    component: 'AgentCommentThread',
    kind: 'other',
    description: 'Padding around the reply field of a comment thread',
  },
  'comments-panel-max-width': {
    component: 'CommentsPanel',
    kind: 'length',
    description: 'Widest a comments panel grows inside its container, none by default',
  },
  'comments-panel-head-height': {
    component: 'CommentsPanel',
    kind: 'length',
    description:
      'Least height of the header with the title and the close button of a comments panel',
  },
  'comments-panel-head-padding': {
    component: 'CommentsPanel',
    kind: 'other',
    description: 'Padding of the header of a comments panel',
  },
  'comments-panel-title-color': {
    component: 'CommentsPanel',
    kind: 'color',
    description: 'Text colour of the title of a comments panel',
  },
  'comments-panel-title-font-size': {
    component: 'CommentsPanel',
    kind: 'length',
    description: 'Text size of the title of a comments panel',
  },
  'comments-panel-title-line-height': {
    component: 'CommentsPanel',
    kind: 'length',
    description: 'Line height of the title of a comments panel',
  },
  'comments-panel-bar-padding': {
    component: 'CommentsPanel',
    kind: 'other',
    description: 'Padding of the row with the filters and the sort button',
  },
  'comments-panel-body-bg': {
    component: 'CommentsPanel',
    kind: 'color',
    description: 'Fill behind the list of comments',
  },
  'comments-panel-list-max-height': {
    component: 'CommentsPanel',
    kind: 'length',
    description:
      'Height after which the list of comments scrolls, 360px by default and 260px in Modern',
  },
  'comments-panel-item-padding': {
    component: 'CommentsPanel',
    kind: 'other',
    description: 'Padding of each comment and of the empty, loading and error states',
  },
  'comments-panel-text-gap': {
    component: 'CommentsPanel',
    kind: 'length',
    description: 'Space between the author line and the text of a comment in a panel',
  },
  'comments-panel-resolved-bg': {
    component: 'CommentsPanel',
    kind: 'color',
    description: 'Fill of the resolve button of a resolved comment',
  },
  'comments-panel-actions-gap': {
    component: 'CommentsPanel',
    kind: 'length',
    description: 'Space above the edit actions and between Run edit, Edit applied and Undo',
  },
  'comments-panel-applied-padding': {
    component: 'CommentsPanel',
    kind: 'other',
    description: 'Padding of the Edit applied mark',
  },
  'comments-panel-applied-bg': {
    component: 'CommentsPanel',
    kind: 'color',
    description: 'Fill of the Edit applied mark, transparent by default',
  },
  'comments-panel-count-active-bg': {
    component: 'CommentsPanel',
    kind: 'color',
    description:
      'Fill of the edits count chip inside the selected filter, the chip fill by default',
  },
  'comments-panel-send-idle-bg': {
    component: 'CommentsPanel',
    kind: 'color',
    description:
      'Fill of the send button of a comments panel while its field is empty, the thread value by default',
  },
  'comments-panel-send-idle-color': {
    component: 'CommentsPanel',
    kind: 'color',
    description:
      'Arrow colour of the send button of a comments panel while its field is empty, the thread value by default',
  },
  'comments-panel-run-offset': {
    component: 'CommentsPanel',
    kind: 'length',
    description:
      'Start margin of Run edit; negative by default so its label lines up with the comment text',
  },
  'comments-panel-footer-padding': {
    component: 'CommentsPanel',
    kind: 'other',
    description: 'Padding around the comment field of a comments panel',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const NEW_COMMENTS_TOKEN_FILES: AeComponentTokenFiles = {
  AgentCommentThread: {
    prefix: 'comment-',
    files: [
      'comments/AgentCommentThread.module.css',
      'comments/Comment.module.css',
      'comments/AgentCommentThread.tsx',
      'comments/CommentParts.tsx',
    ],
    shared: ['status-mark-success-fill'],
  },
  CommentsPanel: {
    prefix: 'comments-panel-',
    files: ['comments/CommentsPanel.module.css', 'comments/CommentsPanel.tsx'],
    shared: ['comment-indent', 'comment-send-idle-bg', 'comment-send-idle-color'],
  },
};
