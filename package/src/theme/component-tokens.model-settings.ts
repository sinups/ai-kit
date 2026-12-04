import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const MODEL_SETTINGS_COMPONENT_TOKENS = {
  'model-settings-title-font-size': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Font size of the heading above the navigation of the settings panel',
  },
  'model-settings-title-letter-spacing': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Letter spacing of the heading above the navigation of the settings panel',
  },
  'model-settings-title-transform': {
    component: 'ModelSettingsPanel',
    kind: 'other',
    description: 'Text transform of the heading above the navigation, uppercase for an eyebrow',
  },
  'model-settings-title-color': {
    component: 'ModelSettingsPanel',
    kind: 'color',
    description: 'Color of the heading above the navigation of the settings panel',
  },
  'model-settings-nav-icon-color': {
    component: 'ModelSettingsPanel',
    kind: 'color',
    description: 'Color of the section icons in the navigation and the narrow section picker',
  },
  'model-settings-section-title-font-size': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Font size of the heading of the open settings section',
  },
  'model-settings-section-title-line-height': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Line height of the heading of the open settings section',
  },
  'model-settings-section-title-color': {
    component: 'ModelSettingsPanel',
    kind: 'color',
    description: 'Color of the heading of the open settings section',
  },
  'model-settings-description-line-height': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Line height of the section description and of the explanation under a setting',
  },
  'model-settings-rule-gap': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Extra space above and below the lines that separate the settings',
  },
  'model-settings-rule-width': {
    component: 'ModelSettingsPanel',
    kind: 'length',
    description: 'Thickness of the lines that separate the settings and the section header',
  },
  'model-settings-rule-color': {
    component: 'ModelSettingsPanel',
    kind: 'color',
    description: 'Color of the lines that separate the settings and the section header',
  },
  'model-settings-header-rule-display': {
    component: 'ModelSettingsPanel',
    kind: 'other',
    description: 'Shows the line under the section header, `none` hides it',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const MODEL_SETTINGS_TOKEN_FILES: AeComponentTokenFiles = {
  ModelSettingsPanel: {
    prefix: 'model-settings-',
    files: ['model-settings/ModelSettingsPanel/ModelSettingsPanel.module.css'],
  },
};
