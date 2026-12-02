export type ChangelogTag =
  | "Components"
  | "Theming"
  | "Motion"
  | "Docs"
  | "Quality"
  | "Breaking";

export type ChangelogUpdate = {
  name: string;
  description: string;
};

export type ChangelogRelease = {
  id: string;
  version?: string;
  date: string;
  title?: string;
  tags: ChangelogTag[];
  paragraphs: string[];
  points?: string[];
  components: string[];
  updates?: ChangelogUpdate[];
};

export const CHANGELOG: ChangelogRelease[] = [
  {
    id: "unreleased",
    date: "2026-12-02",
    title: "Clean look, Design System and the MCP server",
    tags: ["Components", "Theming", "Docs"],
    paragraphs: [
      "A second look for the whole kit and new docs around it. The default look is unchanged: the Clean look is opt-in, one prop on AiKitProvider.",
    ],
    points: [
      'look="clean" on AiKitProvider: softer surfaces, layered shadows, a calmer focus ring and slower appearance, in light and dark',
      "Design System pages: colors, typography, radius, shadows, spacing, motion, iconography, focus and layers, with the live value of every token",
      "New tokens: --ae-accent, --ae-ease, --ae-appear-duration, --ae-appear-ease, --ae-card-border, --ae-card-shadow, --ae-input-shadow, --ae-popover-bg, --ae-popover-border, --ae-popover-shadow, --ae-focus and --ae-scrim",
      "Tool rows unfold in 380ms on --ae-ease and their content fades in over 240ms (was 180ms ease-out)",
      "Fields in the Clean style: a hairline shadow instead of a border, darker on hover and focus, a red edge on error; new tokens --ae-field-shadow, --ae-field-shadow-hover, --ae-field-shadow-focus, --ae-field-danger-edge, --ae-chip-bg and --ae-chip-edge",
      "Tags in TagsInput and MultiSelect appear with a short pop, and an error message fades in under its field; reduced motion turns both off",
      "Radio.Card and Checkbox.Card highlight the checked card in --ae-accent, the accent that stays colored in the Clean style",
      "Filled primary buttons write their text in the primary contrast color, so the Clean ink button stays readable in dark mode",
      "On touch screens fields use 16px text, so phones do not zoom in on focus",
      "FloatingIndicator glides in 320ms on --ae-ease (was Mantine's 150ms ease) and stops with reduced motion",
      "Chevrons, press feedback and the theme customizer options stop moving with reduced motion in 15 components that missed it, among them AgentTree, ContextBreakdown, DiffFileList, ImageLightbox and QuestionPrompt",
      "An MCP server, @sinups/ai-kit-mcp, and one JSON address per component for coding assistants",
      "Accessibility and Using with AI pages; every doc page in a single column with breadcrumbs",
    ],
    components: ["SetupGuide", "ProgressTracker"],
    updates: [
      {
        name: "Wizard",
        description:
          "New look: a step row on a gray tray in the default style, thin step bars in the Clean style. Steps slide, the content glides to each step's height, an invalid field shakes and gets the focus, Enter continues. New: step heading, success view, controlled step, submitting label, and WizardTextInput, WizardTagsInput, WizardChoiceCards, WizardReview and WizardSuccess",
      },
      {
        name: "AiKitProvider",
        description:
          "The look prop: default or clean, for every kit component inside, kept with the other saved settings; modals and menus already mounted switch with it",
      },
    ],
  },
  {
    id: "v0.9.0",
    version: "0.9.0",
    date: "2026-10-22",
    title: "Multiline answers and checkbox options for a question",
    tags: ["Components"],
    paragraphs: [
      "A question from the agent can now take a longer answer and more than one option.",
    ],
    components: [],
    updates: [
      {
        name: "QuestionPrompt",
        description:
          "control: checkbox draws squares for a question with several answers and circles for one",
      },
      {
        name: "ElicitationForm",
        description:
          "A string field with multiline becomes a text area that grows from three lines to eight",
      },
    ],
  },
  {
    id: "v0.8.0",
    version: "0.8.0",
    date: "2026-10-09",
    title: "Pictures on both sides and a glow under the composer",
    tags: ["Components", "Motion", "Quality"],
    paragraphs: [
      "A picture that comes with an answer renders the same way as one the user attaches: as a picture that opens fullscreen, or as a file chip with its name and size. While the agent works, colour drifts under the composer.",
      "Paced text survives the switch between streaming phases, and activity rows keep their place. Unresolved approvals and errors stay visible when finished activity folds.",
    ],
    points: [
      'InputBar glow: lights on submitted and streaming, glow="always" keeps it on; the colours are --ae-glow-1 to --ae-glow-4, and reduced motion leaves them still',
      "Nested disclosures open and close in 180ms, by height and opacity",
      "toolRuns.elapsed: running and finished durations as readable sentences",
      "Larger touch targets for the composer controls on mobile",
    ],
    components: [],
    updates: [
      {
        name: "MessageList",
        description:
          "A file part of an answer renders like one in the user's bubble; AnswerFile is exported for custom layouts",
      },
      {
        name: "InputBar",
        description:
          "The glow prop: colour under the composer while the agent works",
      },
      {
        name: "ToolRowBase",
        description:
          "Nested disclosures in 180ms, without frame-delayed measurements",
      },
    ],
  },
  {
    id: "v0.7.0",
    version: "0.7.0",
    date: "2026-10-05",
    tags: ["Components"],
    paragraphs: [
      "Ask before a tool runs, in one card. And a composer that folds to a single line when the conversation needs the room.",
    ],
    components: ["ToolApprovalCard"],
    updates: [
      {
        name: "InputBar",
        description:
          "The collapsible prop: folds to one line and opens again on focus",
      },
    ],
  },
  {
    id: "v0.6.0",
    version: "0.6.0",
    date: "2026-09-28",
    title: "Embeddable widget and live typing",
    tags: ["Components", "Motion"],
    paragraphs: [
      "The chat goes onto any page with one script tag, without React. Answers type in evenly as they stream, new words fade in, and half-written Markdown at the end of a stream is healed before it renders.",
    ],
    components: [],
    updates: [
      {
        name: "Markdown",
        description:
          "Healed tails: unclosed emphasis, code and links at the end of a stream render cleanly",
      },
      {
        name: "MessageList",
        description:
          "Steadier rows while a message streams; retry only on the last error",
      },
      {
        name: "AgentStatus",
        description: "Live typing pace for the working row",
      },
    ],
  },
  {
    id: "v0.5.0",
    version: "0.5.0",
    date: "2026-09-19",
    title: "Steady scroll and quiet tool formatters",
    tags: ["Components", "Quality"],
    paragraphs: [
      "A sent message moves to the top of the view and stays there while the answer grows below it, instead of the view chasing the last line. The quiet presentation reads tool calls with the same catalog, arguments and outputs as the cards.",
    ],
    components: [],
    updates: [
      {
        name: "MessageList",
        description:
          'sendScroll="prompt-top-hold" and a calmer "N new messages" button',
      },
      {
        name: "ThinkingTool",
        description: "Labels and host-reported timings for restored history",
      },
    ],
  },
  {
    id: "v0.4.0",
    version: "0.4.0",
    date: "2026-09-19",
    tags: ["Components"],
    paragraphs: [
      "Pictures, audio and video in the conversation, artifacts beside it, voice input and drop-to-upload. MCP tool results render by their content type, as the protocol defines them.",
    ],
    components: [
      "ArtifactPanel",
      "ChatDropZone",
      "CommandToggles",
      "MediaPart",
      "MicButton",
      "SpeakingIndicator",
      "StarterCategories",
      "VoiceLevel",
    ],
  },
  {
    id: "v0.3.0",
    version: "0.3.0",
    date: "2026-09-18",
    tags: ["Components"],
    paragraphs: [
      "A quieter transcript, readable titles for MCP calls, approvals under any tool call and every word of the interface in one labels prop.",
    ],
    points: [
      "presentation: cards, rows or quiet transcript",
      "toolCatalog, toolArgs and toolOutputs: readable titles, arguments and results of MCP calls",
      "Tool approvals by call id: approvals on AgentChat, or ToolApprovalsProvider around a MessageList",
      "ModeSelector title, badge and shortcuts; a shared header height in ChatInspectorLayout",
      "InputBar context chips: contextItems, onRemoveContext, onRestoreContext",
    ],
    components: [
      "ChatHeader",
      "ChatInspectorLayout",
      "SchemaValues",
      "ToolUnavailableNotice",
    ],
  },
  {
    id: "v0.2.0",
    version: "0.2.0",
    date: "2026-09-17",
    title: "From chat components to a UI kit for agent products",
    tags: ["Components", "Theming", "Breaking"],
    paragraphs: [
      "Everything around the chat: agents, MCP servers, skills, permissions, hooks, memory, sessions, tasks, diff review, settings and wizards – with AiKitProvider and the theme customizer to set accent, radius and density across all of them.",
      "Breaking changes:",
    ],
    points: [
      "@tabler/icons-react is a peer dependency; @mantine/core and @mantine/hooks ^9.4.0, react ^19.2.0",
      "Suggestions render above the composer only; AgentChat emptySuggestionsPosition is deprecated",
      "InputBar questionBar.onSubmit receives { questionIndex }; skipping calls questionBar.onSkip",
    ],
    components: [
      "AddPermissionRuleWizard",
      "AgentAvatar",
      "AgentCreateWizard",
      "AgentDetail",
      "AgentEditor",
      "AgentIdentityFields",
      "AgentList",
      "AgentMessage",
      "AgentStatus",
      "AgentTree",
      "AgentsSettingsPanel",
      "AiKitProvider",
      "AiKitThemeCustomizer",
      "BackgroundTasksPanel",
      "ChatLauncher",
      "CodeBlock",
      "CommandChip",
      "CommandPalette",
      "CommandsHelp",
      "CompactBoundary",
      "ConfirmDialog",
      "ContextBreakdown",
      "ContextEventRow",
      "ContextUsage",
      "DiffFileList",
      "DiffFileView",
      "DiffReview",
      "DiffStats",
      "EditMessageComposer",
      "EffortSelector",
      "ElicitationForm",
      "EntityList",
      "ExportDialog",
      "FeedbackForm",
      "HookActivity",
      "HookWizard",
      "HooksPanel",
      "IdleReturnPrompt",
      "InvalidSettingsNotice",
      "KeyValueEditor",
      "MasterDetail",
      "McpConfigWarnings",
      "McpDiscoveredServers",
      "McpImportDialog",
      "McpServerDetail",
      "McpServerList",
      "McpServerWizard",
      "McpSettingsPanel",
      "McpToolAnnotationBadges",
      "McpToolDetail",
      "McpTransportIcon",
      "MemoryFileDetail",
      "MemoryNotice",
      "MemoryPanel",
      "MessageActions",
      "ModelSettingsPanel",
      "OutputStylePicker",
      "PastedTextAttachment",
      "PermissionModeSelector",
      "PermissionRuleInput",
      "PermissionRulesPanel",
      "PlanApproval",
      "PromptHistorySearch",
      "RewindDialog",
      "SchemaView",
      "SessionList",
      "SessionPreview",
      "SettingsLayout",
      "SettingsModal",
      "ShellOutput",
      "ShortcutHint",
      "SkillCatalog",
      "SkillDetail",
      "SkillEditor",
      "SkillPicker",
      "SkillsSettingsPanel",
      "SpendThresholdNotice",
      "StatusBadge",
      "StatusPanel",
      "TaskDetail",
      "TaskElapsed",
      "TaskList",
      "TaskStatusPill",
      "ToolResultNotice",
      "ToolSelector",
      "TranscriptSearch",
      "TurnSummary",
      "UsagePanel",
      "ValidationErrorsList",
      "Wizard",
    ],
  },
  {
    id: "v0.1.0",
    version: "0.1.0",
    date: "2026-09-16",
    title: "First release",
    tags: ["Components"],
    paragraphs: [
      "Agent Elements rebuilt on Mantine as one npm package: the chat shell, messages, the composer and a card for every kind of tool call.",
    ],
    components: [
      "ActionRow",
      "AgentChat",
      "AttachmentButton",
      "BashTool",
      "DiffView",
      "EditTool",
      "ErrorMessage",
      "FileAttachment",
      "FileExtIcon",
      "GenericTool",
      "ImageLightbox",
      "InputBar",
      "InputPopover",
      "Markdown",
      "McpTool",
      "MessageList",
      "ModeSelector",
      "ModelPicker",
      "PlanTool",
      "QuestionPrompt",
      "QuestionTool",
      "SearchTool",
      "SendButton",
      "SpiralLoader",
      "SubagentTool",
      "Suggestions",
      "TextShimmer",
      "ThinkingTool",
      "TodoTool",
      "ToolApprovalFooter",
      "ToolGroup",
      "ToolRenderer",
      "ToolRowBase",
      "UserMessage",
    ],
  },
];
