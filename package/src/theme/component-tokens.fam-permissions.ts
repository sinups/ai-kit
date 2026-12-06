import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_PERMISSIONS_COMPONENT_TOKENS = {
  'permission-rules-title-font-size': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Font size of the heading of the permission rules panel',
  },
  'permission-rules-title-line-height': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Line height of the heading of the permission rules panel',
  },
  'permission-rules-title-color': {
    component: 'PermissionRulesPanel',
    kind: 'color',
    description: 'Color of the heading of the permission rules panel',
  },
  'permission-rules-count-display': {
    component: 'PermissionRulesPanel',
    kind: 'other',
    description:
      'CSS display of the rule count next to the heading of the permission rules panel; none hides it',
  },
  'permission-rules-description-font-size': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Font size of the line under the heading of the permission rules panel',
  },
  'permission-rules-description-line-height': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Line height of the line under the heading of the permission rules panel',
  },
  'permission-rules-code-padding': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Padding around a rule pattern and a denied input in the permission rules panel',
  },
  'permission-rules-code-bg': {
    component: 'PermissionRulesPanel',
    kind: 'color',
    description:
      'Background behind a rule pattern and a denied input in the permission rules panel',
  },
  'permission-rules-code-font-size': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Font size of a rule pattern and a denied input in the permission rules panel',
  },
  'permission-rules-code-line-height': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Line height of a rule pattern and a denied input in the permission rules panel',
  },
  'permission-rules-summary-display': {
    component: 'PermissionRulesPanel',
    kind: 'other',
    description:
      'CSS display of the summary line under the lists of the permission rules panel; none hides it',
  },
  'permission-rules-summary-padding': {
    component: 'PermissionRulesPanel',
    kind: 'length',
    description: 'Padding of the summary line under the lists of the permission rules panel',
  },
  'permission-rules-allow-border': {
    component: 'PermissionRulesPanel',
    kind: 'other',
    description:
      'Border of the "Allow this" button on a recent denial in the permission rules panel',
  },
  'permission-rules-allow-bg': {
    component: 'PermissionRulesPanel',
    kind: 'color',
    description:
      'Background of the "Allow this" button on a recent denial in the permission rules panel',
  },
  'permission-rules-allow-color': {
    component: 'PermissionRulesPanel',
    kind: 'color',
    description:
      'Text color of the "Allow this" button on a recent denial in the permission rules panel',
  },
  'permission-rules-allow-hover-bg': {
    component: 'PermissionRulesPanel',
    kind: 'color',
    description:
      'Hover background of the "Allow this" button on a recent denial in the permission rules panel',
  },
  'permission-rule-wizard-example-radius': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Corner radius of the rule example buttons in the add permission rule wizard',
  },
  'permission-rule-input-warning-color': {
    component: 'PermissionRuleInput',
    kind: 'color',
    description:
      'Text color of the unknown tool and broad rule warning under the permission rule field',
  },
  'permission-mode-description-line-height': {
    component: 'PermissionModeSelector',
    kind: 'length',
    description: 'Line height of the description of the selected permission mode',
  },
  'permission-mode-pill-gap': {
    component: 'PermissionModeSelector',
    kind: 'length',
    description: 'Gap between the pills of `variant="pills"`',
  },
  'permission-mode-pill-bg': {
    component: 'PermissionModeSelector',
    kind: 'color',
    description: 'Background of the pills of `variant="pills"` that are not selected',
  },
  'permission-mode-pill-shadow': {
    component: 'PermissionModeSelector',
    kind: 'shadow',
    description: 'Shadow or hairline edge of the pills of `variant="pills"` that are not selected',
  },
  'permission-mode-pill-hover-bg': {
    component: 'PermissionModeSelector',
    kind: 'color',
    description: 'Background of a pill of `variant="pills"` under the mouse pointer',
  },
  'permission-mode-pill-selected-bg': {
    component: 'PermissionModeSelector',
    kind: 'color',
    description: 'Background of the selected pill of `variant="pills"`',
  },
  'permission-mode-pill-selected-shadow': {
    component: 'PermissionModeSelector',
    kind: 'shadow',
    description: 'Shadow and hairline edge of the selected pill of `variant="pills"`',
  },
  'permission-mode-pill-danger-bg': {
    component: 'PermissionModeSelector',
    kind: 'color',
    description:
      'Background of the selected pill of `variant="pills"` when its mode is `dangerous`; the edge and text take the kit error and danger colors',
  },
  'permission-mode-pill-radius': {
    component: 'PermissionModeSelector',
    kind: 'length',
    description: 'Corner radius of the pills of `variant="pills"`',
  },
  'hooks-panel-add-border': {
    component: 'HooksPanel',
    kind: 'other',
    description:
      'Deprecated alias of `--ae-entity-list-create-border` for the Add hook button; set the shared token instead',
  },
  'hooks-panel-add-bg': {
    component: 'HooksPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-bg` for the Add hook button; set the shared token instead',
  },
  'hooks-panel-add-color': {
    component: 'HooksPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-color` for the Add hook button; set the shared token instead',
  },
  'hooks-panel-add-hover-bg': {
    component: 'HooksPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-hover-bg` for the Add hook button; set the shared token instead',
  },
  'hooks-panel-add-shadow': {
    component: 'HooksPanel',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow` for the Add hook button; set the shared token instead',
  },
  'hooks-panel-add-shadow-hover': {
    component: 'HooksPanel',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow-hover` for the Add hook button; set the shared token instead',
  },
  'hooks-panel-icon-color': {
    component: 'HooksPanel',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-icon-tile-color` for the icon of a hook row; set the shared token instead',
  },
  'hooks-panel-title-font-size': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Font size of the heading of the hooks panel',
  },
  'hooks-panel-title-line-height': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Line height of the heading of the hooks panel',
  },
  'hooks-panel-title-color': {
    component: 'HooksPanel',
    kind: 'color',
    description: 'Color of the heading of the hooks panel',
  },
  'hooks-panel-count-display': {
    component: 'HooksPanel',
    kind: 'other',
    description:
      'CSS display of the hook count next to the heading of the hooks panel; none hides it',
  },
  'hooks-panel-description-line-height': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Line height of the line under the heading of the hooks panel',
  },
  'hooks-panel-code-padding': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Padding around the tool matcher of a hook in the hooks panel',
  },
  'hooks-panel-code-bg': {
    component: 'HooksPanel',
    kind: 'color',
    description: 'Background behind the tool matcher of a hook in the hooks panel',
  },
  'hooks-panel-code-font-size': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Font size of the tool matcher of a hook in the hooks panel',
  },
  'hooks-panel-code-line-height': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Line height of the tool matcher of a hook in the hooks panel',
  },
  'hooks-panel-event-count-empty-color': {
    component: 'HooksPanel',
    kind: 'color',
    description: 'Color of the zero count of an event without hooks in the hooks panel',
  },
  'hooks-panel-event-count-empty-bg': {
    component: 'HooksPanel',
    kind: 'color',
    description: 'Background of the zero count of an event without hooks in the hooks panel',
  },
  'hooks-panel-empty-event-padding': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Padding of the "No hooks for this event" line in the hooks panel',
  },
  'hooks-panel-empty-event-font-size': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Font size of the "No hooks for this event" line in the hooks panel',
  },
  'hooks-panel-empty-event-line-height': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Line height of the "No hooks for this event" line in the hooks panel',
  },
  'hooks-panel-empty-event-align': {
    component: 'HooksPanel',
    kind: 'other',
    description:
      'Text alignment of the "No hooks for this event" line in the hooks panel: center or start',
  },
  'hooks-panel-summary-display': {
    component: 'HooksPanel',
    kind: 'other',
    description:
      'CSS display of the summary line under the events of the hooks panel; none hides it',
  },
  'hooks-panel-skeleton-slabs-display': {
    component: 'HooksPanel',
    kind: 'other',
    description: 'CSS display of the full-width loading bars of the hooks panel; none hides them',
  },
  'hooks-panel-skeleton-rows-display': {
    component: 'HooksPanel',
    kind: 'other',
    description:
      'CSS display of the loading rows with a circle and two lines in the hooks panel; none hides them',
  },
  'hooks-panel-summary-padding': {
    component: 'HooksPanel',
    kind: 'length',
    description: 'Padding of the summary line under the events of the hooks panel',
  },
  'hooks-panel-event-add-color': {
    component: 'HooksPanel',
    kind: 'color',
    description: 'Text color of the Add hook button inside an event of the hooks panel',
  },
  'permission-rule-wizard-review-border-style': {
    component: 'AddPermissionRuleWizard',
    kind: 'other',
    description:
      'Border style around the review table of the add permission rule wizard: solid or none',
  },
  'permission-rule-wizard-review-label-bg': {
    component: 'AddPermissionRuleWizard',
    kind: 'color',
    description:
      'Background of the label column of the review table of the add permission rule wizard',
  },
  'permission-rule-wizard-review-label-weight': {
    component: 'AddPermissionRuleWizard',
    kind: 'number',
    description:
      'Font weight of the label column of the review table of the add permission rule wizard',
  },
  'hook-wizard-review-label-bg': {
    component: 'HookWizard',
    kind: 'color',
    description: 'Background of the label column of the review table of the hook wizard',
  },
  'hook-wizard-review-label-weight': {
    component: 'HookWizard',
    kind: 'number',
    description: 'Font weight of the label column of the review table of the hook wizard',
  },
  'permission-rule-wizard-indicator-color': {
    component: 'AddPermissionRuleWizard',
    kind: 'color',
    description:
      'Color of the selected radio in the behavior step of the add permission rule wizard; the behavior color when unset',
  },
  'permission-rule-wizard-indicator-icon-color': {
    component: 'AddPermissionRuleWizard',
    kind: 'color',
    description:
      'Color of the dot inside the selected radio in the behavior step of the add permission rule wizard',
  },
  'permission-rule-wizard-intro-display': {
    component: 'AddPermissionRuleWizard',
    kind: 'other',
    description:
      'CSS display of the heading and description at the top of each step of the add permission rule wizard; none hides them',
  },
  'permission-rule-wizard-review-radius': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Corner radius of the review card of the add permission rule wizard',
  },
  'permission-rule-wizard-review-shadow': {
    component: 'AddPermissionRuleWizard',
    kind: 'shadow',
    description: 'Shadow of the review card of the add permission rule wizard',
  },
  'permission-rule-wizard-review-label-width': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Width of the label column of the review of the add permission rule wizard',
  },
  'permission-rule-wizard-review-cell-padding': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Padding of the cells of the review of the add permission rule wizard',
  },
  'permission-rule-wizard-code-padding': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Padding around the rule pattern in the review of the add permission rule wizard',
  },
  'permission-rule-wizard-code-bg': {
    component: 'AddPermissionRuleWizard',
    kind: 'color',
    description:
      'Background behind the rule pattern in the review of the add permission rule wizard',
  },
  'permission-rule-wizard-code-font-size': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Font size of the rule pattern in the review of the add permission rule wizard',
  },
  'permission-rule-wizard-code-line-height': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Line height of the rule pattern in the review of the add permission rule wizard',
  },
  'hook-wizard-intro-display': {
    component: 'HookWizard',
    kind: 'other',
    description:
      'CSS display of the heading and description at the top of each step of the hook wizard; none hides them',
  },
  'hook-wizard-review-radius': {
    component: 'HookWizard',
    kind: 'length',
    description: 'Corner radius of the review card of the hook wizard',
  },
  'hook-wizard-review-shadow': {
    component: 'HookWizard',
    kind: 'shadow',
    description: 'Shadow of the review card of the hook wizard',
  },
  'hook-wizard-review-label-width': {
    component: 'HookWizard',
    kind: 'length',
    description: 'Width of the label column of the review of the hook wizard',
  },
  'hook-wizard-review-cell-padding': {
    component: 'HookWizard',
    kind: 'length',
    description: 'Padding of the cells of the review of the hook wizard',
  },
  'hook-wizard-code-padding': {
    component: 'HookWizard',
    kind: 'length',
    description: 'Padding around the command or prompt in the review of the hook wizard',
  },
  'hook-wizard-code-bg': {
    component: 'HookWizard',
    kind: 'color',
    description: 'Background behind the command or prompt in the review of the hook wizard',
  },
  'hooks-panel-disabled-opacity': {
    component: 'HooksPanel',
    kind: 'number',
    description: 'Opacity of the icon of a switched-off hook row in the hooks panel',
  },
  'hooks-panel-disabled-color': {
    component: 'HooksPanel',
    kind: 'color',
    description:
      'Text colour of the matcher or title of a switched-off hook row in the hooks panel',
  },
  'permission-rule-wizard-field-gap': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Gap between the fields of a step of the add permission rule wizard',
  },
  'permission-rule-wizard-choice-radius': {
    component: 'AddPermissionRuleWizard',
    kind: 'length',
    description: 'Corner radius of the choice cards in the steps of the add permission rule wizard',
  },
  'permission-rule-wizard-review-edit-display': {
    component: 'AddPermissionRuleWizard',
    kind: 'other',
    description:
      'CSS display of the Edit column of the review table of the add permission rule wizard: none hides it, table-cell shows it',
  },
  'hook-wizard-field-gap': {
    component: 'HookWizard',
    kind: 'length',
    description: 'Gap between the fields of a step of the hook wizard',
  },
  'hook-wizard-choice-radius': {
    component: 'HookWizard',
    kind: 'length',
    description: 'Corner radius of the choice cards in the steps of the hook wizard',
  },
  'hook-wizard-review-edit-display': {
    component: 'HookWizard',
    kind: 'other',
    description:
      'CSS display of the Edit column of the review table of the hook wizard: none hides it, table-cell shows it',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_PERMISSIONS_TOKEN_FILES: AeComponentTokenFiles = {
  PermissionRulesPanel: {
    prefix: 'permission-rules-',
    files: ['permissions/PermissionRulesPanel.module.css', 'permissions/PermissionRulesPanel.tsx'],
  },
  AddPermissionRuleWizard: {
    prefix: 'permission-rule-wizard-',
    files: [
      'permissions/AddPermissionRuleWizard.module.css',
      'permissions/AddPermissionRuleWizard.tsx',
    ],
    shared: ['wizard-review-edit-color', 'wizard-review-edit-size'],
  },
  PermissionRuleInput: {
    prefix: 'permission-rule-input-',
    files: ['permissions/PermissionRuleInput.module.css'],
  },
  PermissionModeSelector: {
    prefix: 'permission-mode-',
    files: ['permissions/PermissionModeSelector.module.css'],
  },
  HookWizard: {
    prefix: 'hook-wizard-',
    files: ['hooks-config/HookWizard.module.css'],
    shared: ['wizard-review-edit-color', 'wizard-review-edit-size'],
  },
  HooksPanel: {
    prefix: 'hooks-panel-',
    files: ['hooks-config/HooksPanel.module.css'],
    shared: [
      'entity-list-create-border',
      'entity-list-create-bg',
      'entity-list-create-color',
      'entity-list-create-hover-bg',
      'entity-list-create-shadow',
      'entity-list-create-shadow-hover',
    ],
  },
};
