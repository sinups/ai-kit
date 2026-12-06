import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_SETTINGS_COMPONENT_TOKENS = {
  'commands-help-body-align': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'Vertical alignment of the command usage and its shortcut in a command row',
  },
  'commands-help-body-column-gap': {
    component: 'CommandsHelp',
    kind: 'length',
    description:
      'Space between the command usage and its shortcut when the shortcut sits on the right',
  },
  'commands-help-body-display': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'Layout of a command row, grid to put the shortcut in its own right column',
  },
  'commands-help-count-color': {
    component: 'CommandsHelp',
    kind: 'color',
    description: 'Color of the counter after a tab label',
  },
  'commands-help-count-font-weight': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'Font weight of the counter after a tab label',
  },
  'commands-help-count-offset': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Gap between a tab label and its counter',
  },
  'commands-help-count-paren-display': {
    component: 'CommandsHelp',
    kind: 'other',
    description:
      'Display of the parentheses around the counter of a tab, none to show a bare number',
  },
  'commands-help-count-variant': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'Numeric glyphs of the counter after a tab label, tabular-nums to align digits',
  },
  'commands-help-description-font-size': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Font size of the description under a command',
  },
  'commands-help-description-line-height': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Line height of the description under a command',
  },
  'commands-help-group-color': {
    component: 'CommandsHelp',
    kind: 'color',
    description: 'Text color of a group title in the commands and shortcuts lists',
  },
  'commands-help-group-font-size': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Font size of a group title in the commands and shortcuts lists',
  },
  'commands-help-group-letter-spacing': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Letter spacing of a group title, widened for an uppercase eyebrow',
  },
  'commands-help-group-line-height': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Line height of a group title in the commands and shortcuts lists',
  },
  'commands-help-group-padding': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Padding around a group title in the commands and shortcuts lists',
  },
  'commands-help-group-transform': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'Text transform of a group title, uppercase for an eyebrow',
  },
  'commands-help-groups-gap': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Space between the groups of the commands and shortcuts lists',
  },
  'commands-help-head-display': {
    component: 'CommandsHelp',
    kind: 'other',
    description:
      'Display of the wrapper around the usage and the shortcut, contents to lay them out in the row grid',
  },
  'commands-help-hint-display': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'Display of the shortcut next to a command, none to hide it on touch screens',
  },
  'commands-help-row-padding': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Padding of a command or shortcut row that is not clickable',
  },
  'commands-help-shortcut-font-size': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Font size of the description of a keyboard shortcut',
  },
  'commands-help-shortcut-line-height': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Line height of the description of a keyboard shortcut',
  },
  'commands-help-usage-bg': {
    component: 'CommandsHelp',
    kind: 'color',
    description: 'Background of the command usage, transparent to drop the code chip',
  },
  'commands-help-usage-color': {
    component: 'CommandsHelp',
    kind: 'color',
    description: 'Text color of the command usage such as /review <path>',
  },
  'commands-help-usage-font-size': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Font size of the command usage such as /review <path>',
  },
  'commands-help-usage-line-height': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Line height of the command usage such as /review <path>',
  },
  'commands-help-usage-padding': {
    component: 'CommandsHelp',
    kind: 'length',
    description: 'Padding of the command usage, zero when it is plain text',
  },
  'commands-help-usage-wrap': {
    component: 'CommandsHelp',
    kind: 'other',
    description: 'How a long command usage breaks, anywhere to wrap inside a narrow row',
  },
  'memory-file-detail-icon-color': {
    component: 'MemoryFileDetail',
    kind: 'color',
    description: 'Color of the file icon next to the memory file name',
  },
  'memory-file-detail-icon-size': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Size of the file icon next to the memory file name',
  },
  'memory-file-detail-padding': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Padding around the memory file view',
  },
  'memory-file-detail-tile-bg': {
    component: 'MemoryFileDetail',
    kind: 'color',
    description: 'Background of the tile behind the memory file icon',
  },
  'memory-file-detail-tile-display': {
    component: 'MemoryFileDetail',
    kind: 'other',
    description: 'Display of the tile behind the memory file icon, contents when there is no tile',
  },
  'memory-file-detail-tile-radius': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Corner radius of the tile behind the memory file icon',
  },
  'memory-file-detail-tile-shadow': {
    component: 'MemoryFileDetail',
    kind: 'shadow',
    description: 'Shadow ring of the tile behind the memory file icon',
  },
  'memory-file-detail-tile-size': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Size of the tile behind the memory file icon',
  },
  'memory-file-detail-title-color': {
    component: 'MemoryFileDetail',
    kind: 'color',
    description: 'Text color of the memory file name',
  },
  'memory-file-detail-title-font-size': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Font size of the memory file name',
  },
  'memory-file-detail-title-font-weight': {
    component: 'MemoryFileDetail',
    kind: 'number',
    description: 'Font weight of the memory file name',
  },
  'memory-file-detail-title-overflow': {
    component: 'MemoryFileDetail',
    kind: 'other',
    description: 'Overflow of the file name, hidden to cut a long name with an ellipsis',
  },
  'memory-file-detail-title-white-space': {
    component: 'MemoryFileDetail',
    kind: 'other',
    description: 'Wrapping of the file name, nowrap to keep it on one line',
  },
  'memory-file-detail-title-line-height': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Line height of the memory file name',
  },
  'memory-panel-fact-font-weight': {
    component: 'MemoryPanel',
    kind: 'number',
    description: 'Font weight of the remembered sentence in facts mode',
  },
  'memory-panel-fact-paused-color': {
    component: 'MemoryPanel',
    kind: 'color',
    description:
      'Text color of the sentence of a paused fact in facts mode; keep it at 4.5:1 or more against the panel',
  },
  'memory-panel-fact-add-height': {
    component: 'MemoryPanel',
    kind: 'length',
    description: 'Minimum height of the New memory row at the bottom of facts mode',
  },
  'memory-panel-fact-add-color': {
    component: 'MemoryPanel',
    kind: 'color',
    description: 'Text color of the New memory row at the bottom of facts mode',
  },
  'memory-panel-create-bg': {
    component: 'MemoryPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-bg` for the New file button; set the shared token instead',
  },
  'memory-panel-create-color': {
    component: 'MemoryPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-color` for the New file button; set the shared token instead',
  },
  'memory-panel-create-hover-bg': {
    component: 'MemoryPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-hover-bg` for the New file button; set the shared token instead',
  },
  'output-style-picker-card-padding': {
    component: 'OutputStylePicker',
    kind: 'length',
    description: 'Padding of an output style card',
  },
  'output-style-picker-example-bg': {
    component: 'OutputStylePicker',
    kind: 'color',
    description: 'Background of the sample answer on an output style card',
  },
  'output-style-picker-example-color': {
    component: 'OutputStylePicker',
    kind: 'color',
    description: 'Text color of the sample answer on an output style card',
  },
  'output-style-picker-example-edge': {
    component: 'OutputStylePicker',
    kind: 'other',
    description: 'Border on the start side of the sample answer, a quote line in Default',
  },
  'output-style-picker-example-font-style': {
    component: 'OutputStylePicker',
    kind: 'other',
    description: 'Font style of the sample answer, italic in Default',
  },
  'output-style-picker-example-gap': {
    component: 'OutputStylePicker',
    kind: 'length',
    description: 'Extra space above the sample answer on an output style card',
  },
  'output-style-picker-example-line-height': {
    component: 'OutputStylePicker',
    kind: 'length',
    description: 'Line height of the sample answer on an output style card',
  },
  'output-style-picker-example-padding-block': {
    component: 'OutputStylePicker',
    kind: 'length',
    description: 'Top and bottom padding of the sample answer on an output style card',
  },
  'output-style-picker-example-padding-inline': {
    component: 'OutputStylePicker',
    kind: 'length',
    description: 'Start and end padding of the sample answer on an output style card',
  },
  'output-style-picker-example-radius': {
    component: 'OutputStylePicker',
    kind: 'length',
    description: 'Corner radius of the sample answer on an output style card',
  },
  'output-style-picker-example-shadow': {
    component: 'OutputStylePicker',
    kind: 'shadow',
    description: 'Inset ring of the sample answer on an output style card',
  },
  'status-panel-code-bg': {
    component: 'StatusPanel',
    kind: 'color',
    description:
      'Background of the version and paths in the status summary, transparent to drop the chip',
  },
  'status-panel-code-font-size': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Font size of the version and paths in the status summary',
  },
  'status-panel-code-padding': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Padding of the version and paths in the status summary',
  },
  'status-panel-number-variant': {
    component: 'StatusPanel',
    kind: 'other',
    description:
      'Numeric glyphs of token counts in the status summary, tabular-nums to align digits',
  },
  'status-panel-title-color': {
    component: 'StatusPanel',
    kind: 'color',
    description: 'Text color of the Status heading',
  },
  'status-panel-title-font-size': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Font size of the Status heading',
  },
  'status-panel-title-line-height': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Line height of the Status heading',
  },
  'theme-customizer-label-font-size': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Font size of a section label such as Color or Radius in the theme customizer',
  },
  'theme-customizer-label-font-weight': {
    component: 'AiKitThemeCustomizer',
    kind: 'number',
    description: 'Font weight of a section label in the theme customizer',
  },
  'theme-customizer-label-line-height': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Line height of a section label in the theme customizer',
  },
  'theme-customizer-option-font-size': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Font size of an option pill in the theme customizer',
  },
  'theme-customizer-option-height': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Height of an option pill in the theme customizer',
  },
  'theme-customizer-option-hover-bg': {
    component: 'AiKitThemeCustomizer',
    kind: 'color',
    description: 'Background of an option pill under the pointer',
  },
  'theme-customizer-option-radius': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Corner radius of an option pill in the theme customizer',
  },
  'theme-customizer-option-selected-bg': {
    component: 'AiKitThemeCustomizer',
    kind: 'color',
    description: 'Background of the selected option pill in the theme customizer',
  },
  'theme-customizer-option-shadow': {
    component: 'AiKitThemeCustomizer',
    kind: 'shadow',
    description: 'Ring around every option pill in the theme customizer',
  },
  'theme-customizer-options-offset': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description:
      'Start margin of a row of option pills, negative to align the labels with the text above',
  },
  'theme-customizer-title-font-size': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Font size of the theme customizer heading',
  },
  'theme-customizer-title-line-height': {
    component: 'AiKitThemeCustomizer',
    kind: 'length',
    description: 'Line height of the theme customizer heading',
  },
  'chat-launcher-control-ease': {
    component: 'ChatLauncher',
    kind: 'other',
    description:
      'Timing function of the launcher button press and of its icon giving way to the close mark',
  },
  'chat-launcher-panel-ease': {
    component: 'ChatLauncher',
    kind: 'other',
    description: 'Timing function of the chat panel opening and closing from its corner',
  },
  'chat-launcher-panel-radius': {
    component: 'ChatLauncher',
    kind: 'length',
    description: 'Corner radius of the floating chat panel',
  },
  'chat-launcher-panel-shadow': {
    component: 'ChatLauncher',
    kind: 'shadow',
    description: 'Shadow of the floating chat panel in light and dark',
  },
  'chat-launcher-title-font-size': {
    component: 'ChatLauncher',
    kind: 'length',
    description: 'Font size of the chat panel title',
  },
  'memory-file-detail-markdown-h1-font-size': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description:
      'Font size of a first-level heading in the file content, kept below the file title',
  },
  'memory-file-detail-markdown-h2-font-size': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Font size of a second-level heading in the file content',
  },
  'memory-file-detail-markdown-h3-font-size': {
    component: 'MemoryFileDetail',
    kind: 'length',
    description: 'Font size of a third-level heading in the file content',
  },
  'memory-file-detail-markdown-heading-font-weight': {
    component: 'MemoryFileDetail',
    kind: 'number',
    description: 'Font weight of first- to third-level headings in the file content',
  },
  'memory-file-detail-repeated-path-display': {
    component: 'MemoryFileDetail',
    kind: 'other',
    description:
      'Display of the path line when the path is just the file name already shown as the title, none to hide it',
  },
  'status-panel-header-rule-display': {
    component: 'StatusPanel',
    kind: 'other',
    description: 'Display of the divider under the panel title, block to show it',
  },
  'status-panel-row-gap': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Space between two summary rows',
  },
  'status-panel-row-padding-block': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Vertical padding of a summary row',
  },
  'status-panel-row-rule-style': {
    component: 'StatusPanel',
    kind: 'other',
    description: 'Style of the DataList line between two summary rows, solid to show it',
  },
  'status-panel-value-line-min-height': {
    component: 'StatusPanel',
    kind: 'length',
    description:
      'Minimum height of one line of a list value, such as a memory file, so its first line sits level with the label',
  },
  'status-panel-context-offset': {
    component: 'StatusPanel',
    kind: 'length',
    description:
      'Block margin of the context usage control, negative to keep its row as tall as the others',
  },
  'status-panel-context-offset-touch': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Block margin of the context usage control on coarse pointers',
  },
  'status-panel-footer-min-height': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Minimum height of the actions footer',
  },
  'status-panel-footer-min-height-touch': {
    component: 'StatusPanel',
    kind: 'length',
    description: 'Minimum height of the actions footer on coarse pointers',
  },
  'status-panel-footer-justify': {
    component: 'StatusPanel',
    kind: 'other',
    description:
      'Horizontal alignment of the actions in the footer, flex-end to put them on the right',
  },
  'status-panel-footer-rule-display': {
    component: 'StatusPanel',
    kind: 'other',
    description: 'Display of the divider above the actions footer, block to show it',
  },
  'output-style-picker-example-checked-bg': {
    component: 'OutputStylePicker',
    kind: 'color',
    description: 'Background of the sample well on the selected card',
  },
  'output-style-picker-disabled-opacity': {
    component: 'OutputStylePicker',
    kind: 'number',
    description: 'Opacity of a card while the picker is disabled',
  },
  'output-style-picker-disabled-cursor': {
    component: 'OutputStylePicker',
    kind: 'other',
    description: 'Pointer over a card while the picker is disabled',
  },
  'chat-launcher-press-overshoot': {
    component: 'ChatLauncher',
    kind: 'number',
    description: 'Scale the button springs to after a press, 1 for a press without overshoot',
  },
  'chat-launcher-press-scale': {
    component: 'ChatLauncher',
    kind: 'number',
    description: 'Deepest scale of the button press that opens or closes the actions',
  },
  'chat-launcher-press-duration': {
    component: 'ChatLauncher',
    kind: 'duration',
    description: 'Duration of the button press that opens or closes the actions',
  },
  'chat-launcher-active-scale': {
    component: 'ChatLauncher',
    kind: 'number',
    description: 'Scale of the launcher button while it is held down',
  },
  'chat-launcher-fade-ease': {
    component: 'ChatLauncher',
    kind: 'other',
    description: 'Timing function of the button background and the icon fade',
  },
  'chat-launcher-title-line-height': {
    component: 'ChatLauncher',
    kind: 'length',
    description: 'Line height of the chat panel title',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_SETTINGS_TOKEN_FILES: AeComponentTokenFiles = {
  CommandsHelp: { prefix: 'commands-help-', files: ['help/CommandsHelp/CommandsHelp.module.css'] },
  MemoryFileDetail: {
    prefix: 'memory-file-detail-',
    files: ['memory/MemoryFileDetail.module.css'],
    shared: [
      'markdown-h1-font-size',
      'markdown-h2-font-size',
      'markdown-h3-font-size',
      'markdown-heading-font-weight',
    ],
  },
  MemoryPanel: {
    prefix: 'memory-panel-',
    files: ['memory/MemoryPanel.module.css'],
    shared: ['entity-list-create-bg', 'entity-list-create-color', 'entity-list-create-hover-bg'],
  },
  OutputStylePicker: {
    prefix: 'output-style-picker-',
    files: ['model-settings/OutputStylePicker/OutputStylePicker.module.css'],
  },
  StatusPanel: {
    prefix: 'status-panel-',
    files: ['model-settings/StatusPanel/StatusPanel.module.css'],
  },
  AiKitThemeCustomizer: {
    prefix: 'theme-customizer-',
    files: ['theme/AiKitThemeCustomizer.module.css', 'theme/AiKitThemeCustomizer.tsx'],
  },
  ChatLauncher: {
    prefix: 'chat-launcher-',
    files: [
      'launcher/ChatLauncher.module.css',
      'launcher/ChatLauncher.tsx',
      'launcher/LauncherActions.module.css',
    ],
  },
};
