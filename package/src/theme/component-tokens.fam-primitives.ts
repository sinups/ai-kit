import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_PRIMITIVES_COMPONENT_TOKENS = {
  'settings-layout-eyebrow-font-size': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Font size of the settings title and of the navigation group labels',
  },
  'settings-layout-eyebrow-line-height': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Line height of the settings title and of the navigation group labels',
  },
  'settings-layout-eyebrow-letter-spacing': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Letter spacing of the settings title and of the navigation group labels',
  },
  'settings-layout-eyebrow-transform': {
    component: 'SettingsLayout',
    kind: 'other',
    description: 'Text transform of the settings title and of the navigation group labels',
  },
  'settings-layout-eyebrow-color': {
    component: 'SettingsLayout',
    kind: 'color',
    description: 'Text color of the settings title and of the navigation group labels',
  },
  'settings-layout-section-title-font-size': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Font size of the heading of a settings section',
  },
  'settings-layout-section-title-line-height': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Line height of the heading of a settings section',
  },
  'settings-layout-section-title-color': {
    component: 'SettingsLayout',
    kind: 'color',
    description: 'Text color of the heading of a settings section that is not marked as danger',
  },
  'settings-layout-section-title-font-weight': {
    component: 'SettingsLayout',
    kind: 'number',
    description: 'Font weight of the heading of a settings section',
  },
  'settings-layout-lone-section-title-font-size': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Font size of the heading of a settings section with no other section beside it',
  },
  'settings-layout-lone-section-title-line-height': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Line height of the heading of a settings section with no other section beside it',
  },
  'settings-layout-section-description-line-height': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Line height of the description under the heading of a settings section',
  },
  'settings-layout-section-row-gap': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Space between the rows of a settings section and the dividers between them',
  },
  'settings-layout-row-label-gap': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Space between the label of a settings row and its description',
  },
  'settings-layout-section-gap': {
    component: 'SettingsLayout',
    kind: 'length',
    description:
      'Extra space above a settings section that follows another section, so its heading starts a new group',
  },
  'settings-layout-modal-title-font-size': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Font size of the settings modal title',
  },
  'settings-layout-modal-title-line-height': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Line height of the settings modal title',
  },
  'settings-layout-narrow-fill-inset-x': {
    component: 'SettingsLayout',
    kind: 'length',
    description:
      'Inline inset of a fill section in the narrow layout, so a panel list with its own padding starts on the edge of the title and the section picker',
  },
  'settings-layout-modal-header-padding-x': {
    component: 'SettingsLayout',
    kind: 'length',
    description:
      'Space before the settings modal title, so the title lines up with the navigation and the content below',
  },
  'settings-layout-modal-rule-width': {
    component: 'SettingsLayout',
    kind: 'length',
    description: 'Width of the line between the settings modal header and the layout',
  },
  'settings-layout-modal-rule-color': {
    component: 'SettingsLayout',
    kind: 'color',
    description: 'Color of the line between the settings modal header and the layout',
  },
  'chat-inspector-layout-rule-width': {
    component: 'ChatInspectorLayout',
    kind: 'length',
    description: 'Width of the line under the inspector tabs',
  },
  'chat-inspector-layout-rule-color': {
    component: 'ChatInspectorLayout',
    kind: 'color',
    description:
      'Color of the line under the inspector tabs and of the splitter between chat and inspector',
  },
  'chat-inspector-layout-splitter-width': {
    component: 'ChatInspectorLayout',
    kind: 'length',
    description: 'Width of the splitter line between chat and inspector',
  },
  'key-value-editor-padding': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Padding of the area that holds the key and value rows',
  },
  'key-value-editor-row-gap': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Space between key and value rows and before the add button',
  },
  'key-value-editor-radius': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Corner radius of the area that holds the key and value rows',
  },
  'key-value-editor-bg': {
    component: 'KeyValueEditor',
    kind: 'color',
    description: 'Background of the area that holds the key and value rows',
  },
  'key-value-editor-shadow': {
    component: 'KeyValueEditor',
    kind: 'shadow',
    description: 'Inset edge of the area that holds the key and value rows',
  },
  'key-value-editor-add-width': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Width of the button that adds a key and value row',
  },
  'key-value-editor-add-height': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Height of the button that adds a key and value row',
  },
  'key-value-editor-add-padding-x': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Horizontal padding of the button that adds a key and value row',
  },
  'key-value-editor-add-bg': {
    component: 'KeyValueEditor',
    kind: 'color',
    description: 'Background of the button that adds a key and value row',
  },
  'key-value-editor-add-hover-bg': {
    component: 'KeyValueEditor',
    kind: 'color',
    description: 'Background of the add row button under the pointer',
  },
  'key-value-editor-add-font-size': {
    component: 'KeyValueEditor',
    kind: 'length',
    description: 'Font size of the button that adds a key and value row',
  },
  'key-value-editor-add-color': {
    component: 'KeyValueEditor',
    kind: 'color',
    description: 'Text and icon color of the button that adds a key and value row',
  },
  'key-value-editor-add-hover-color': {
    component: 'KeyValueEditor',
    kind: 'color',
    description: 'Text and icon color of the add row button under the pointer',
  },
  'key-value-editor-add-justify': {
    component: 'KeyValueEditor',
    kind: 'other',
    description: 'Alignment of the icon and label inside the add row button',
  },
  'validation-errors-list-group-border': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Border color of the box that groups the problems of one settings file',
  },
  'validation-errors-list-group-radius': {
    component: 'ValidationErrorsList',
    kind: 'length',
    description: 'Corner radius of the box that groups the problems of one settings file',
  },
  'validation-errors-list-group-bg': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Background of the box that groups the problems of one settings file',
  },
  'validation-errors-list-group-shadow': {
    component: 'ValidationErrorsList',
    kind: 'shadow',
    description: 'Shadow of the box that groups the problems of one settings file',
  },
  'validation-errors-list-notice-padding': {
    component: 'ValidationErrorsList',
    kind: 'length',
    description: 'Padding of an invalid settings notice',
  },
  'validation-errors-list-notice-stripe': {
    component: 'ValidationErrorsList',
    kind: 'other',
    description: 'Border on the start side of an invalid settings notice',
  },
  'validation-errors-list-notice-radius': {
    component: 'ValidationErrorsList',
    kind: 'length',
    description: 'Corner radius of an invalid settings notice',
  },
  'validation-errors-list-notice-bg': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Background of an invalid settings notice',
  },
  'validation-errors-list-notice-shadow': {
    component: 'ValidationErrorsList',
    kind: 'shadow',
    description: 'Shadow of an invalid settings notice',
  },
  'validation-errors-list-notice-title-color': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Title color of an invalid settings notice',
  },
  'validation-errors-list-notice-close-color': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Icon color of the close button of an invalid settings notice',
  },
  'validation-errors-list-count-bg': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Background of the problem counter next to a settings file name',
  },
  'validation-errors-list-count-color': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Text color of the problem counter next to a settings file name',
  },
  'validation-errors-list-action-bg': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Background of the Open file button of an invalid settings notice',
  },
  'validation-errors-list-action-color': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description: 'Text color of the Open file button of an invalid settings notice',
  },
  'validation-errors-list-action-hover-bg': {
    component: 'ValidationErrorsList',
    kind: 'color',
    description:
      'Background of the Open file button of an invalid settings notice under the pointer',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_PRIMITIVES_TOKEN_FILES: AeComponentTokenFiles = {
  SettingsLayout: {
    prefix: 'settings-layout-',
    files: [
      'primitives/SettingsLayout/SettingsLayout.module.css',
      'primitives/SettingsLayout/SettingsLayout.tsx',
      'primitives/SettingsLayout/SettingsModal.tsx',
      'primitives/SettingsLayout/SettingsSection.tsx',
      'primitives/SettingsLayout/SettingRow.tsx',
    ],
  },
  ChatInspectorLayout: {
    prefix: 'chat-inspector-layout-',
    files: [
      'primitives/ChatInspectorLayout/ChatInspectorLayout.module.css',
      'primitives/ChatInspectorLayout/ChatInspectorLayout.tsx',
    ],
    shared: ['panel-header-height', 'panel-inset'],
  },
  KeyValueEditor: {
    prefix: 'key-value-editor-',
    files: [
      'primitives/KeyValueEditor/KeyValueEditor.module.css',
      'primitives/KeyValueEditor/KeyValueEditor.tsx',
    ],
  },
  ValidationErrorsList: {
    prefix: 'validation-errors-list-',
    files: [
      'primitives/ValidationErrorsList/ValidationErrorsList.module.css',
      'primitives/ValidationErrorsList/ValidationErrorsList.tsx',
      'primitives/ValidationErrorsList/InvalidSettingsNotice.tsx',
    ],
  },
};
