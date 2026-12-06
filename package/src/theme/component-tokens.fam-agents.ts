import type { AeComponentTokenFiles, AeComponentTokenMeta } from './component-tokens';

export const FAM_AGENTS_COMPONENT_TOKENS = {
  'agent-avatar-bg': {
    component: 'AgentAvatar',
    kind: 'color',
    description: 'Background of an agent avatar behind its initials or icon',
  },
  'agent-avatar-font-weight': {
    component: 'AgentAvatar',
    kind: 'number',
    description: 'Font weight of the initials of an agent avatar',
  },
  'agent-avatar-min-font-size': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Smallest font size of the initials, they scale with the avatar above it',
  },
  'agent-avatar-radius': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Corner radius of an agent avatar',
  },
  'agent-avatar-radius-lg': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Corner radius of the large (`lg`) agent avatar',
  },
  'agent-avatar-radius-xl': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Corner radius of the extra large (`xl`) agent avatar',
  },
  'agent-avatar-shadow': {
    component: 'AgentAvatar',
    kind: 'shadow',
    description: 'Shadow ring around an agent avatar',
  },
  'agent-avatar-size-lg': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Side of the large (`lg`) agent avatar, used in the agent detail header',
  },
  'agent-avatar-size-md': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Side of the medium (`md`) agent avatar, used in agent list rows',
  },
  'agent-avatar-size-sm': {
    component: 'AgentAvatar',
    kind: 'length',
    description: 'Side of the small (`sm`) agent avatar',
  },
  'agent-detail-rule-display': {
    component: 'AgentDetail',
    kind: 'other',
    description:
      'Display of the hairlines between the detail sections (header, when to use, configuration, system prompt), `none` hides them',
  },
  'agent-detail-title-font-size': {
    component: 'AgentDetail',
    kind: 'length',
    description: 'Font size of the agent name in the detail header',
  },
  'agent-detail-title-line-height': {
    component: 'AgentDetail',
    kind: 'length',
    description: 'Line height of the agent name in the detail header',
  },
  'agent-list-meta-column-display': {
    component: 'AgentList',
    kind: 'other',
    description:
      'Display of the model name in the right column of an agent row, `none` hides it when the model moves into the second line; `inline` by default and `none` on lists up to 24rem wide',
  },
  'agent-list-meta-inline-display': {
    component: 'AgentList',
    kind: 'other',
    description:
      'Display of the model name at the start of the second line of an agent row, before a `·` and the description; `none` by default and `inline-block` on lists up to 24rem wide',
  },
  'agent-list-meta-inline-max-width': {
    component: 'AgentList',
    kind: 'length',
    description:
      'Widest the model name may grow at the start of the second line before it ends with an ellipsis, so the description keeps room on narrow lists; `none` by default and the full line on lists up to 24rem wide, where the description wraps under it',
  },
  'agent-list-model-line-display': {
    component: 'AgentList',
    kind: 'other',
    description:
      'Display of the model name as the whole second line of an agent row without a description; `none` by default, where the model stays in the right column, and `block` on lists up to 24rem wide',
  },
  'agent-list-second-line-display': {
    component: 'AgentList',
    kind: 'other',
    description:
      'Display of the second line of an agent row, `block` lets it end with an ellipsis on one line',
  },
  'agent-list-second-line-white-space': {
    component: 'AgentList',
    kind: 'other',
    description:
      'White space of the second line of an agent row, `nowrap` keeps the row at two lines',
  },
  'agent-list-create-border': {
    component: 'AgentList',
    kind: 'other',
    description:
      'Deprecated alias of `--ae-entity-list-create-border` for the New agent button; set the shared token instead',
  },
  'agent-list-create-bg': {
    component: 'AgentList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-bg` for the New agent button; set the shared token instead',
  },
  'agent-list-create-color': {
    component: 'AgentList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-color` for the New agent button; set the shared token instead',
  },
  'agent-list-create-hover-bg': {
    component: 'AgentList',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-hover-bg` for the New agent button; set the shared token instead',
  },
  'agent-list-create-shadow': {
    component: 'AgentList',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow` for the New agent button; set the shared token instead',
  },
  'agent-list-create-shadow-hover': {
    component: 'AgentList',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow-hover` for the New agent button; set the shared token instead',
  },
  'skill-catalog-create-border': {
    component: 'SkillCatalog',
    kind: 'other',
    description:
      'Deprecated alias of `--ae-entity-list-create-border` for the New skill button; set the shared token instead',
  },
  'skill-catalog-create-bg': {
    component: 'SkillCatalog',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-bg` for the New skill button; set the shared token instead',
  },
  'skill-catalog-create-color': {
    component: 'SkillCatalog',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-color` for the New skill button; set the shared token instead',
  },
  'skill-catalog-create-hover-bg': {
    component: 'SkillCatalog',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-create-hover-bg` for the New skill button; set the shared token instead',
  },
  'skill-catalog-create-shadow': {
    component: 'SkillCatalog',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow` for the New skill button; set the shared token instead',
  },
  'skill-catalog-create-shadow-hover': {
    component: 'SkillCatalog',
    kind: 'shadow',
    description:
      'Deprecated alias of `--ae-entity-list-create-shadow-hover` for the New skill button; set the shared token instead',
  },
  'skill-catalog-icon-color': {
    component: 'SkillCatalog',
    kind: 'color',
    description:
      'Deprecated alias of `--ae-entity-list-icon-tile-color` for the sparkles icon of a skill row; set the shared token instead',
  },
  'skill-card-bg': {
    component: 'SkillCatalog',
    kind: 'color',
    description: 'Background of a skill card in the grid variant',
  },
  'skill-card-border-color': {
    component: 'SkillCatalog',
    kind: 'color',
    description: 'Border color of a skill card in the grid variant',
  },
  'skill-card-description-font-size': {
    component: 'SkillCatalog',
    kind: 'length',
    description: 'Font size of the description on a skill card',
  },
  'skill-card-description-line-height': {
    component: 'SkillCatalog',
    kind: 'length',
    description: 'Line height of the description on a skill card',
  },
  'skill-card-hover-bg': {
    component: 'SkillCatalog',
    kind: 'color',
    description: 'Background of a skill card under the mouse pointer',
  },
  'skill-card-hover-shadow': {
    component: 'SkillCatalog',
    kind: 'shadow',
    description: 'Shadow of a skill card under the mouse pointer',
  },
  'skill-card-radius': {
    component: 'SkillCatalog',
    kind: 'length',
    description: 'Corner radius of a skill card in the grid variant',
  },
  'skill-card-selected-bg': {
    component: 'SkillCatalog',
    kind: 'color',
    description: 'Background of the selected skill card',
  },
  'skill-card-selected-border-color': {
    component: 'SkillCatalog',
    kind: 'color',
    description: 'Border color of the selected skill card',
  },
  'skill-card-selected-shadow': {
    component: 'SkillCatalog',
    kind: 'shadow',
    description: 'Shadow of the selected skill card, the card shadow by default',
  },
  'skill-card-selected-tint': {
    component: 'SkillCatalog',
    kind: 'other',
    description:
      'Background image laid over the selected card surface, for example a `linear-gradient` of the selection tint',
  },
  'skill-card-shadow': {
    component: 'SkillCatalog',
    kind: 'shadow',
    description: 'Shadow of a skill card in the grid variant',
  },
  'skill-list-description-lines': {
    component: 'SkillCatalog',
    kind: 'number',
    description:
      'Number of description lines in a skill row of the list variant, two by default; `1` keeps rows at the height of agent rows',
  },
  'skill-detail-title-font-size': {
    component: 'SkillDetail',
    kind: 'length',
    description: 'Font size of the skill name in the detail and editor headers',
  },
  'skill-detail-title-line-height': {
    component: 'SkillDetail',
    kind: 'length',
    description: 'Line height of the skill name in the detail and editor headers',
  },
} as const satisfies Record<string, AeComponentTokenMeta>;

export const FAM_AGENTS_TOKEN_FILES: AeComponentTokenFiles = {
  AgentAvatar: {
    prefix: 'agent-avatar-',
    files: ['agents/AgentAvatar/AgentAvatar.module.css', 'agents/AgentAvatar/AgentAvatar.tsx'],
  },
  AgentList: {
    prefix: 'agent-list-',
    files: ['agents/AgentList/AgentList.module.css', 'agents/AgentList/AgentList.tsx'],
    shared: [
      'entity-list-create-border',
      'entity-list-create-bg',
      'entity-list-create-color',
      'entity-list-create-hover-bg',
      'entity-list-create-shadow',
      'entity-list-create-shadow-hover',
    ],
  },
  AgentDetail: {
    prefix: 'agent-detail-',
    files: ['agents/AgentDetail/AgentDetail.module.css', 'agents/AgentDetail/AgentDetail.tsx'],
  },
  SkillCatalog: {
    prefix: 'skill-',
    files: ['skills/Skills.module.css', 'skills/SkillCatalog.tsx'],
    shared: [
      'skill-detail-title-font-size',
      'skill-detail-title-line-height',
      'entity-list-description-lines',
      'entity-list-create-border',
      'entity-list-create-bg',
      'entity-list-create-color',
      'entity-list-create-hover-bg',
      'entity-list-create-shadow',
      'entity-list-create-shadow-hover',
    ],
  },
  SkillDetail: {
    prefix: 'skill-detail-',
    files: ['skills/Skills.module.css', 'skills/SkillDetail.tsx', 'skills/SkillEditor.tsx'],
    shared: [
      'skill-card-border-color',
      'skill-card-radius',
      'skill-card-bg',
      'skill-card-shadow',
      'skill-card-hover-bg',
      'skill-card-hover-shadow',
      'skill-card-selected-border-color',
      'skill-card-selected-bg',
      'skill-card-selected-shadow',
      'skill-card-selected-tint',
      'skill-card-description-font-size',
      'skill-card-description-line-height',
      'skill-list-description-lines',
      'skill-catalog-create-border',
      'skill-catalog-create-bg',
      'skill-catalog-create-color',
      'skill-catalog-create-hover-bg',
      'skill-catalog-create-shadow',
      'skill-catalog-create-shadow-hover',
      'skill-catalog-icon-color',
      'entity-list-description-lines',
      'entity-list-create-border',
      'entity-list-create-bg',
      'entity-list-create-color',
      'entity-list-create-hover-bg',
      'entity-list-create-shadow',
      'entity-list-create-shadow-hover',
    ],
  },
};
