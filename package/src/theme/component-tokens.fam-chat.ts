import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_CHAT_COMPONENT_TOKENS = {
  'chat-header-border-color': {
    component: 'ChatHeader',
    kind: 'color',
    description: 'Color of the line under the chat header',
  },
  'chat-header-border-width': {
    component: 'ChatHeader',
    kind: 'length',
    description: 'Thickness of the line under the chat header',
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
  'message-list-copy-hover-bg': {
    component: 'MessageList',
    kind: 'color',
    description: 'Background of the copy button under a message under the pointer',
  },
  'message-list-copy-icon-color': {
    component: 'MessageList',
    kind: 'color',
    description: 'Color of the copy icon under a message',
  },
  'message-list-copy-opacity': {
    component: 'MessageList',
    kind: 'number',
    description: 'Opacity of the copy button under a message at rest',
  },
  'message-list-copy-radius': {
    component: 'MessageList',
    kind: 'length',
    description: 'Corner radius of the copy button under a message',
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
  'starter-categories-ring': {
    component: 'StarterCategories',
    kind: 'shadow',
    description: 'Inset ring that outlines every category button',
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
  'transcript-search-close-color': {
    component: 'TranscriptSearch',
    kind: 'color',
    description: 'Icon color of the close button of the transcript find bar',
  },
  'transcript-search-close-hover-bg': {
    component: 'TranscriptSearch',
    kind: 'color',
    description: 'Background of the close button of the transcript find bar under the pointer',
  },
  'transcript-search-close-icon-size': {
    component: 'TranscriptSearch',
    kind: 'length',
    description: 'Size of the cross icon of the close button of the transcript find bar',
  },
  'transcript-search-close-radius': {
    component: 'TranscriptSearch',
    kind: 'length',
    description: 'Corner radius of the close button of the transcript find bar',
  },
  'transcript-search-close-size': {
    component: 'TranscriptSearch',
    kind: 'length',
    description: 'Width and height of the close button of the transcript find bar',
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
  ChatHeader: {
    prefix: 'chat-header-',
    files: ['ChatHeader/ChatHeader.module.css', 'ChatHeader/ChatHeader.tsx'],
  },
  ChatWelcome: {
    prefix: 'chat-welcome-',
    files: ['AgentChat/ChatWelcome.module.css', 'AgentChat/ChatWelcome.tsx'],
  },
  MessageList: {
    prefix: 'message-list-',
    files: ['MessageList/MessageList.module.css', 'MessageList/MessageList.tsx'],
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
