import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AE_COMPONENT_TOKENS,
  type AeComponentToken,
  type AeComponentTokenFiles,
} from './component-tokens';
import { ENTITY_LIST_TOKEN_FILES } from './component-tokens.entity-list';
import { STATUS_BADGE_TOKEN_FILES } from './component-tokens.status-badge';
import { SHORTCUT_HINT_TOKEN_FILES } from './component-tokens.shortcut-hint';
import { SPINNER_TOKEN_FILES } from './component-tokens.spinner';
import { TASKS_LIST_TOKEN_FILES } from './component-tokens.tasks-list';
import { TASK_DETAIL_TOKEN_FILES } from './component-tokens.task-detail';
import { TASK_STATUS_PILL_TOKEN_FILES } from './component-tokens.task-status-pill';
import { AGENT_TREE_TOKEN_FILES } from './component-tokens.agent-tree';
import { AGENT_MESSAGE_TOKEN_FILES } from './component-tokens.agent-message';
import { MCP_SERVER_LIST_TOKEN_FILES } from './component-tokens.mcp-server-list';
import { USAGE_PANEL_TOKEN_FILES } from './component-tokens.usage-panel';
import { TOOL_APPROVAL_TOKEN_FILES } from './component-tokens.tool-approval';
import { QUESTION_TOKEN_FILES } from './component-tokens.question';
import { TODO_TOOL_TOKEN_FILES } from './component-tokens.todo-tool';
import { INPUT_BAR_TOKEN_FILES } from './component-tokens.input-bar';
import { EFFORT_SELECTOR_TOKEN_FILES } from './component-tokens.effort-selector';
import { PLAN_TOKEN_FILES } from './component-tokens.plan';
import { THINKING_TOKEN_FILES } from './component-tokens.thinking';
import { MODEL_PICKER_TOKEN_FILES } from './component-tokens.model-picker';
import { MARKDOWN_TOKEN_FILES } from './component-tokens.markdown';
import { WIZARD_TOKEN_FILES } from './component-tokens.wizard';
import { NEW_SUGGESTION_DIFF_TOKEN_FILES } from './component-tokens.new-suggestion-diff';
import { NEW_DELEGATE_TOKEN_FILES } from './component-tokens.new-delegate';
import { NEW_COMMENTS_TOKEN_FILES } from './component-tokens.new-comments';
import { NEW_SCHEDULE_TOKEN_FILES } from './component-tokens.new-schedule';
import { NEW_JOB_QUEUE_TOKEN_FILES } from './component-tokens.new-job-queue';
import { NEW_LANES_TOKEN_FILES } from './component-tokens.new-lanes';
import { NEW_SOURCE_MAP_TOKEN_FILES } from './component-tokens.new-source-map';
import { NEW_CONFLICTS_TOKEN_FILES } from './component-tokens.new-conflicts';
import { NEW_ISSUES_TOKEN_FILES } from './component-tokens.new-issues';
import { NEW_DRAFT_REVIEW_TOKEN_FILES } from './component-tokens.new-draft-review';
import { NEW_TIPS_TOKEN_FILES } from './component-tokens.new-tips';
import { NEW_RECOMMENDATION_TOKEN_FILES } from './component-tokens.new-recommendation';
import { NEW_RERANK_TOKEN_FILES } from './component-tokens.new-rerank';
import { NEW_FAN_OUT_TOKEN_FILES } from './component-tokens.new-fan-out';
import { NEW_LOOP_TOKEN_FILES } from './component-tokens.new-loop';
import { NEW_HANDOFF_TOKEN_FILES } from './component-tokens.new-handoff';
import { NEW_FLEET_TOKEN_FILES } from './component-tokens.new-fleet';
import { NEW_TOOL_ACTIVITY_TOKEN_FILES } from './component-tokens.new-tool-activity';
import { NEW_TOKEN_BUDGET_TOKEN_FILES } from './component-tokens.new-token-budget';
import { NEW_TIME_SPLIT_TOKEN_FILES } from './component-tokens.new-time-split';
import { NEW_RECAP_TOKEN_FILES } from './component-tokens.new-recap';
import { NEW_CHECKPOINTS_TOKEN_FILES } from './component-tokens.new-checkpoints';
import { NEW_COMMITS_TOKEN_FILES } from './component-tokens.new-commits';
import { NEW_DECISIONS_TOKEN_FILES } from './component-tokens.new-decisions';
import { NEW_PROMPTS_TOKEN_FILES } from './component-tokens.new-prompts';
import { NEW_VOICE_SESSION_TOKEN_FILES } from './component-tokens.new-voice-session';
import { NEW_ATTEMPTS_TOKEN_FILES } from './component-tokens.new-attempts';
import { NEW_FINDINGS_TOKEN_FILES } from './component-tokens.new-findings';
import { NEW_TOOL_LOG_TOKEN_FILES } from './component-tokens.new-tool-log';
import { NEW_TRACE_TOKEN_FILES } from './component-tokens.new-trace';
import { NEW_REVIEW_QUEUE_TOKEN_FILES } from './component-tokens.new-review-queue';
import { NEW_LEDGER_TOKEN_FILES } from './component-tokens.new-ledger';
import { NEW_APPROVAL_QUEUE_TOKEN_FILES } from './component-tokens.new-approval-queue';
import { NEW_RESEARCH_TOKEN_FILES } from './component-tokens.new-research';
import { NEW_SOURCES_TOKEN_FILES } from './component-tokens.new-sources';
import { NEW_COMPACTION_TOKEN_FILES } from './component-tokens.new-compaction';
import { NEW_REASONING_TOKEN_FILES } from './component-tokens.new-reasoning';
import { FAM_SETTINGS_TOKEN_FILES } from './component-tokens.fam-settings';
import { FAM_DIFF_TOKEN_FILES } from './component-tokens.fam-diff';
import { FAM_SESSIONS_TOKEN_FILES } from './component-tokens.fam-sessions';
import { FAM_PERMISSIONS_TOKEN_FILES } from './component-tokens.fam-permissions';
import { FAM_MCP_TOKEN_FILES } from './component-tokens.fam-mcp';
import { FAM_AGENTS_TOKEN_FILES } from './component-tokens.fam-agents';
import { FAM_PRIMITIVES_TOKEN_FILES } from './component-tokens.fam-primitives';
import { FAM_VOICE_TOKEN_FILES } from './component-tokens.fam-voice';
import { FAM_INPUT_TOKEN_FILES } from './component-tokens.fam-input';
import { FAM_TOOLS_TOKEN_FILES } from './component-tokens.fam-tools';
import { FAM_STATUS_TOKEN_FILES } from './component-tokens.fam-status';
import { FAM_MESSAGES_TOKEN_FILES } from './component-tokens.fam-messages';
import { FAM_CHAT_TOKEN_FILES } from './component-tokens.fam-chat';
import { MODEL_SETTINGS_TOKEN_FILES } from './component-tokens.model-settings';
import { MESSAGE_ACTIONS_TOKEN_FILES } from './component-tokens.message-actions';
import { SETUP_GUIDE_TOKEN_FILES } from './component-tokens.setup-guide';
import { CONTEXT_TOKEN_FILES } from './component-tokens.context';
import { COMMAND_PALETTE_TOKEN_FILES } from './component-tokens.command-palette';
import { CODE_BLOCK_TOKEN_FILES } from './component-tokens.code-block';
import { AGENT_STATUS_TOKEN_FILES } from './component-tokens.agent-status';
import { PROGRESS_TRACKER_TOKEN_FILES } from './component-tokens.progress-tracker';
import { DIFF_TIMELINE_TOKEN_FILES } from './component-tokens.diff-timeline';
import { TURN_SUMMARY_TOKEN_FILES } from './component-tokens.turn-summary';
import { DIFF_VIEW_TOKEN_FILES } from './component-tokens.diff-view';
import { FILE_ATTACHMENT_TOKEN_FILES } from './component-tokens.file-attachment';
import { CONFIRM_DIALOG_TOKEN_FILES } from './component-tokens.confirm-dialog';
import { DIFF_FILE_LIST_TOKEN_FILES } from './component-tokens.diff-file-list';
import { COMPACT_BOUNDARY_TOKEN_FILES } from './component-tokens.compact-boundary';
import { IDLE_RETURN_TOKEN_FILES } from './component-tokens.idle-return';
import { TOOL_CALL_HEADER_TOKENS as TOOL_CALL_HEADER } from './component-tokens.tools';
import { AE_TOKENS } from './tokens';

const SOURCE = join(__dirname, '..');

const TOOL_CALL_CODE_PANEL = [
  'code-block-margin',
  'code-block-border',
  'code-block-shadow',
  'code-block-radius',
  'code-block-overflow',
  'code-block-surface',
  'code-block-header-height',
  'code-block-header-padding',
  'code-block-header-shadow',
  'code-block-label-font-size',
  'code-block-label-letter-spacing',
  'code-block-label-transform',
  'code-block-label-color',
  'code-block-copy-size',
  'code-block-copy-radius',
  'code-block-copy-bg',
  'code-block-copy-shadow',
  'code-block-body-padding',
  'code-block-body-radius',
  'code-block-body-bg',
  'code-block-body-shadow',
  'code-block-color',
  'code-block-toggle-shadow',
];

const BASE_FILES: AeComponentTokenFiles = {
  ToolCallCard: {
    prefix: 'tool-call-',
    files: ['tools/ToolCallCard.module.css', 'tools/ToolCallCard.tsx'],
    shared: TOOL_CALL_CODE_PANEL,
  },
  ErrorMessage: {
    prefix: 'error-message-',
    files: ['ErrorMessage/ErrorMessage.module.css'],
  },
  DiffFileView: {
    prefix: 'diff-file-view-',
    files: ['diff/DiffFileView/DiffFileView.module.css'],
    shared: ['diff-digits'],
  },
  DiffStats: {
    prefix: 'diff-stats-',
    files: ['diff/DiffMeta.module.css'],
  },
};

const FILES: AeComponentTokenFiles = {
  ...BASE_FILES,
  ...ENTITY_LIST_TOKEN_FILES,
  ...STATUS_BADGE_TOKEN_FILES,
  ...SHORTCUT_HINT_TOKEN_FILES,
  ...SPINNER_TOKEN_FILES,
  ...TASKS_LIST_TOKEN_FILES,
  ...TASK_DETAIL_TOKEN_FILES,
  ...TASK_STATUS_PILL_TOKEN_FILES,
  ...AGENT_TREE_TOKEN_FILES,
  ...AGENT_MESSAGE_TOKEN_FILES,
  ...MCP_SERVER_LIST_TOKEN_FILES,
  ...USAGE_PANEL_TOKEN_FILES,
  ...TOOL_APPROVAL_TOKEN_FILES,
  ...QUESTION_TOKEN_FILES,
  ...TODO_TOOL_TOKEN_FILES,
  ...INPUT_BAR_TOKEN_FILES,
  ...EFFORT_SELECTOR_TOKEN_FILES,
  ...PLAN_TOKEN_FILES,
  ...THINKING_TOKEN_FILES,
  ...MODEL_PICKER_TOKEN_FILES,
  ...MARKDOWN_TOKEN_FILES,
  ...WIZARD_TOKEN_FILES,
  ...NEW_SUGGESTION_DIFF_TOKEN_FILES,
  ...NEW_DELEGATE_TOKEN_FILES,
  ...NEW_COMMENTS_TOKEN_FILES,
  ...NEW_SCHEDULE_TOKEN_FILES,
  ...NEW_JOB_QUEUE_TOKEN_FILES,
  ...NEW_LANES_TOKEN_FILES,
  ...NEW_SOURCE_MAP_TOKEN_FILES,
  ...NEW_CONFLICTS_TOKEN_FILES,
  ...NEW_ISSUES_TOKEN_FILES,
  ...NEW_DRAFT_REVIEW_TOKEN_FILES,
  ...NEW_TIPS_TOKEN_FILES,
  ...NEW_RECOMMENDATION_TOKEN_FILES,
  ...NEW_RERANK_TOKEN_FILES,
  ...NEW_FAN_OUT_TOKEN_FILES,
  ...NEW_LOOP_TOKEN_FILES,
  ...NEW_HANDOFF_TOKEN_FILES,
  ...NEW_FLEET_TOKEN_FILES,
  ...NEW_TOOL_ACTIVITY_TOKEN_FILES,
  ...NEW_TOKEN_BUDGET_TOKEN_FILES,
  ...NEW_TIME_SPLIT_TOKEN_FILES,
  ...NEW_RECAP_TOKEN_FILES,
  ...NEW_CHECKPOINTS_TOKEN_FILES,
  ...NEW_COMMITS_TOKEN_FILES,
  ...NEW_DECISIONS_TOKEN_FILES,
  ...NEW_PROMPTS_TOKEN_FILES,
  ...NEW_VOICE_SESSION_TOKEN_FILES,
  ...NEW_ATTEMPTS_TOKEN_FILES,
  ...NEW_FINDINGS_TOKEN_FILES,
  ...NEW_TOOL_LOG_TOKEN_FILES,
  ...NEW_TRACE_TOKEN_FILES,
  ...NEW_REVIEW_QUEUE_TOKEN_FILES,
  ...NEW_LEDGER_TOKEN_FILES,
  ...NEW_APPROVAL_QUEUE_TOKEN_FILES,
  ...NEW_RESEARCH_TOKEN_FILES,
  ...NEW_SOURCES_TOKEN_FILES,
  ...NEW_COMPACTION_TOKEN_FILES,
  ...NEW_REASONING_TOKEN_FILES,
  ...FAM_SETTINGS_TOKEN_FILES,
  ...FAM_DIFF_TOKEN_FILES,
  ...FAM_SESSIONS_TOKEN_FILES,
  ...FAM_PERMISSIONS_TOKEN_FILES,
  ...FAM_MCP_TOKEN_FILES,
  ...FAM_AGENTS_TOKEN_FILES,
  ...FAM_PRIMITIVES_TOKEN_FILES,
  ...FAM_VOICE_TOKEN_FILES,
  ...FAM_INPUT_TOKEN_FILES,
  ...FAM_TOOLS_TOKEN_FILES,
  ...FAM_STATUS_TOKEN_FILES,
  ...FAM_MESSAGES_TOKEN_FILES,
  ...FAM_CHAT_TOKEN_FILES,
  ...MODEL_SETTINGS_TOKEN_FILES,
  ...MESSAGE_ACTIONS_TOKEN_FILES,
  ...SETUP_GUIDE_TOKEN_FILES,
  ...CONTEXT_TOKEN_FILES,
  ...COMMAND_PALETTE_TOKEN_FILES,
  ...CODE_BLOCK_TOKEN_FILES,
  ...AGENT_STATUS_TOKEN_FILES,
  ...PROGRESS_TRACKER_TOKEN_FILES,
  ...DIFF_TIMELINE_TOKEN_FILES,
  ...TURN_SUMMARY_TOKEN_FILES,
  ...DIFF_VIEW_TOKEN_FILES,
  ...FILE_ATTACHMENT_TOKEN_FILES,
  ...CONFIRM_DIALOG_TOKEN_FILES,
  ...DIFF_FILE_LIST_TOKEN_FILES,
  ...COMPACT_BOUNDARY_TOKEN_FILES,
  ...IDLE_RETURN_TOKEN_FILES,
};

const KINDS = ['color', 'length', 'shadow', 'duration', 'number', 'font', 'other'];
const GLOBAL = new Set<string>(AE_TOKENS);
const NAMES = Object.keys(AE_COMPONENT_TOKENS) as AeComponentToken[];

function source(component: string): string {
  return FILES[component].files
    .map((file) => readFileSync(join(SOURCE, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))
    .join('\n');
}

function reads(css: string): { name: string; fallback: boolean }[] {
  return [...css.matchAll(/var\(\s*--ae-([a-z0-9-]+)\s*([,)])/g)]
    .filter((match) => !GLOBAL.has(match[1]))
    .map((match) => ({ name: match[1], fallback: match[2] === ',' }));
}

function assignments(css: string): string[] {
  return [...css.matchAll(/(?:^|[\s;{])--ae-([a-z0-9-]+)\s*:/g)].map((match) => match[1]);
}

function listed(component: string): string[] {
  return NAMES.filter((name) => AE_COMPONENT_TOKENS[name].component === component).sort();
}

describe('theme/AE_COMPONENT_TOKENS', () => {
  it('belongs to the components whose files are scanned', () => {
    const components = new Set(NAMES.map((name) => AE_COMPONENT_TOKENS[name].component));
    expect([...components].sort()).toEqual(Object.keys(FILES).sort());
  });

  it('spreads the tokens and the files of every component-tokens.<unit>.ts', () => {
    const units = readdirSync(__dirname)
      .map((file) => file.match(/^component-tokens\.([a-z-]+)\.ts$/)?.[1])
      .filter((unit): unit is string => Boolean(unit) && unit !== 'test');
    const list = readFileSync(join(__dirname, 'component-tokens.ts'), 'utf8');
    const test = readFileSync(__filename, 'utf8');
    const constant = (unit: string) => unit.toUpperCase().replace(/-/g, '_');
    const grouped = ['tools', 'diff', 'onboarding'];
    const registries = units.filter((unit) =>
      readFileSync(join(__dirname, `component-tokens.${unit}.ts`), 'utf8').includes(
        `export const ${constant(unit)}_COMPONENT_TOKENS =`,
      ),
    );
    expect(
      registries.filter((unit) => !list.includes(`...${constant(unit)}_COMPONENT_TOKENS,`)),
    ).toEqual([]);
    expect(
      units.filter(
        (unit) => !grouped.includes(unit) && !test.includes(`...${constant(unit)}_TOKEN_FILES,`),
      ),
    ).toEqual([]);
  });

  it('keeps every component-tokens.<unit> module readable on the server', () => {
    const rollup = readFileSync(join(SOURCE, '..', '..', 'rollup.config.mjs'), 'utf8');
    const pattern = rollup.match(/const SERVER_READABLE =\s*\/(.+)\/;/)?.[1];
    const readable = new RegExp(pattern ?? '$^');
    const modules = readdirSync(__dirname)
      .filter(
        (file) => /^component-tokens(\.[a-z-]+)?\.ts$/.test(file) && !file.endsWith('.test.ts'),
      )
      .map((file) => `theme/${file.replace(/\.ts$/, '.mjs')}`);
    expect(modules.filter((file) => !readable.test(file))).toEqual([]);
  });

  it('never reuses the name of a kit token', () => {
    expect(NAMES.filter((name) => GLOBAL.has(name))).toEqual([]);
  });

  it('gives every token the prefix of its component, a known kind and a one-line description', () => {
    const descriptions = NAMES.map((name) => AE_COMPONENT_TOKENS[name].description);
    for (const name of NAMES) {
      const meta = AE_COMPONENT_TOKENS[name];
      expect(name.startsWith(FILES[meta.component].prefix)).toBe(true);
      expect(KINDS).toContain(meta.kind);
      expect(meta.description).toMatch(/^[A-Z][^\n]{8,}[^.\s]$/);
    }
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  describe.each(Object.keys(FILES))('%s', (component) => {
    const css = source(component);
    const shared = new Set(FILES[component].shared ?? []);

    it('lists every component token it reads and reads every token it lists', () => {
      const read = [...new Set(reads(css).map((entry) => entry.name))]
        .filter((name) => !shared.has(name))
        .sort();
      expect(read).toEqual(listed(component));
    });

    it('reads a component token only with the value of the Default look as a fallback', () => {
      const bare = reads(css)
        .filter((entry) => !entry.fallback && !shared.has(entry.name))
        .map((entry) => entry.name);
      expect(bare).toEqual([]);
    });

    it('assigns only the tokens it lists', () => {
      const unknown = assignments(css).filter(
        (name) => !shared.has(name) && !listed(component).includes(name),
      );
      expect(unknown).toEqual([]);
    });
  });

  it('assigns the shared header tokens of a tool card in vars.module.css only', () => {
    const assigned = Object.keys(FILES).filter((component) =>
      assignments(source(component)).some((name) => TOOL_CALL_HEADER.includes(name)),
    );
    expect(assigned).toEqual([]);
  });

  it('leaves no private --wizard-* variable in Wizard', () => {
    expect(source('Wizard')).not.toMatch(/--wizard-/);
  });
});
