import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_CHAT_COMPONENT_TOKENS = {
  'message-list-prompt-room': {
    component: 'MessageList',
    kind: 'length',
    description:
      'Space under a question that has no toolbar row, so its answer starts as far from the bubble as under a question with one; follows the toolbar height by default',
  },
  'message-list-toolbar-height': {
    component: 'MessageList',
    kind: 'length',
    description: 'Height of the copy and timestamp row under a question',
  },
  'message-list-end-space': {
    component: 'MessageList',
    kind: 'length',
    description: 'Space after the last message, between the transcript and the composer',
  },
  'message-list-end-fade-size': {
    component: 'MessageList',
    kind: 'length',
    description:
      'Height of the fade at the bottom edge of the transcript while there is more content below it',
  },
  'chat-welcome-action-hover-bg': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Background of a starter action of the chat welcome screen under the pointer',
  },
  'chat-welcome-action-radius': {
    component: 'ChatWelcome',
    kind: 'length',
    description: 'Corner radius of a starter action of the chat welcome screen',
  },
  'chat-welcome-avatar-bg': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Background of the avatar circle of the chat welcome screen',
  },
  'chat-welcome-avatar-border-color': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Color of the outline of the avatar circle of the chat welcome screen',
  },
  'chat-welcome-avatar-radius': {
    component: 'ChatWelcome',
    kind: 'length',
    description: 'Corner radius of the avatar of the chat welcome screen',
  },
  'chat-welcome-avatar-size': {
    component: 'ChatWelcome',
    kind: 'length',
    description: 'Width and height of the avatar of the chat welcome screen',
  },
  'chat-welcome-avatar-tile-bg': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Fill behind the icon or initials inside the avatar of the chat welcome screen',
  },
  'chat-welcome-avatar-shadow': {
    component: 'ChatWelcome',
    kind: 'shadow',
    description: 'Shadow of the avatar circle of the chat welcome screen',
  },
  'chat-welcome-badge-bg': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Background of the text badge after a starter action of the chat welcome screen',
  },
  'chat-welcome-badge-color': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Text color of the badge after a starter action of the chat welcome screen',
  },
  'chat-welcome-ease': {
    component: 'ChatWelcome',
    kind: 'other',
    description: 'Timing function of the hover fade of a starter action of the chat welcome screen',
  },
  'chat-welcome-focus': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Color of the focus outline of a starter action of the chat welcome screen',
  },
  'chat-welcome-icon-color': {
    component: 'ChatWelcome',
    kind: 'color',
    description: 'Color of the icon before a starter action of the chat welcome screen',
  },
  'chat-welcome-icon-size': {
    component: 'ChatWelcome',
    kind: 'length',
    description: 'Size of the icon before a starter action of the chat welcome screen',
  },
  'starter-categories-ease': {
    component: 'StarterCategories',
    kind: 'other',
    description: 'Timing function of the hover and pick fade of a category button',
  },
  'starter-categories-font-size': {
    component: 'StarterCategories',
    kind: 'length',
    description: 'Font size of a category button',
  },
  'starter-categories-height': {
    component: 'StarterCategories',
    kind: 'length',
    description: 'Height of a category button',
  },
  'starter-categories-hover-bg': {
    component: 'StarterCategories',
    kind: 'color',
    description: 'Background of a category button under the pointer',
  },
  'starter-categories-icon-color': {
    component: 'StarterCategories',
    kind: 'color',
    description: 'Color of the icon of a category button that is not picked',
  },
  'starter-categories-line-height': {
    component: 'StarterCategories',
    kind: 'length',
    description: 'Line height of the label of a category button',
  },
  'starter-categories-padding': {
    component: 'StarterCategories',
    kind: 'length',
    description: 'Inner padding of a category button',
  },
  'starter-categories-radius': {
    component: 'StarterCategories',
    kind: 'length',
    description: 'Corner radius of a category button',
  },
  'starter-categories-selected-bg': {
    component: 'StarterCategories',
    kind: 'color',
    description: 'Background of the picked category button',
  },
  'transcript-search-bg': {
    component: 'TranscriptSearch',
    kind: 'color',
    description: 'Background of the transcript find bar',
  },
  'transcript-search-border-color': {
    component: 'TranscriptSearch',
    kind: 'color',
    description: 'Color of the outline of the transcript find bar',
  },
  'transcript-search-caret': {
    component: 'TranscriptSearch',
    kind: 'color',
    description: 'Color of the text caret in the transcript find bar',
  },
  'transcript-search-count-numeric': {
    component: 'TranscriptSearch',
    kind: 'other',
    description: 'Numeric glyph style of the match counter of the transcript find bar',
  },
  'transcript-search-font-size': {
    component: 'TranscriptSearch',
    kind: 'length',
    description: 'Font size of the query typed into the transcript find bar',
  },
  'transcript-search-icon-color': {
    component: 'TranscriptSearch',
    kind: 'color',
    description: 'Color of the magnifier icon of the transcript find bar',
  },
  'transcript-search-padding': {
    component: 'TranscriptSearch',
    kind: 'length',
    description: 'Inner padding of the transcript find bar',
  },
  'transcript-search-radius': {
    component: 'TranscriptSearch',
    kind: 'length',
    description: 'Corner radius of the transcript find bar',
  },
  'transcript-search-shadow': {
    component: 'TranscriptSearch',
    kind: 'shadow',
    description: 'Shadow of the transcript find bar',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_CHAT_TOKEN_FILES: AeComponentTokenFiles = {
  MessageList: {
    prefix: 'message-list-',
    files: ['MessageList/MessageList.module.css', 'MessageList/MessageList.tsx'],
  },
  ChatWelcome: {
    prefix: 'chat-welcome-',
    files: ['AgentChat/ChatWelcome.module.css', 'AgentChat/ChatWelcome.tsx'],
  },
  StarterCategories: {
    prefix: 'starter-categories-',
    files: ['AgentChat/StarterCategories.module.css', 'AgentChat/StarterCategories.tsx'],
  },
  TranscriptSearch: {
    prefix: 'transcript-search-',
    files: ['MessageList/TranscriptSearch.module.css', 'MessageList/TranscriptSearch.tsx'],
  },
};
