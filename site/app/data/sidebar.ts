import { COMPONENT_DOCS, componentIdFromName } from "@/app/data/component-docs";

export type SidebarItem = { label: string; href: string; description?: string };

export type SidebarSection = {
  title: string;
  href?: string;
  items: SidebarItem[];
  /** Component sections render their labels split into words and are indexed with their doc blocks */
  components?: boolean;
};

/** Component groups in sidebar order; groups without documented components are hidden */
export const COMPONENT_GROUPS: Array<{ title: string; components: string[] }> = [
  {
    title: "Chat",
    components: [
      "AgentChat",
      "ChatHeader",
      "MessageList",
      "TranscriptSearch",
      "StarterCategories",
      "IdleReturnPrompt",
      "SpendThresholdNotice",
      "ToolUnavailableNotice",
      "AgentCommentThread",
      "CommentsPanel",
    ],
  },
  {
    title: "Messages",
    components: [
      "UserMessage",
      "Markdown",
      "CodeBlock",
      "ImageLightbox",
      "MediaPart",
      "SourceList",
      "CitationChip",
      "CitedText",
      "ArtifactPanel",
      "ErrorMessage",
      "MessageActions",
      "EditMessageComposer",
      "FeedbackForm",
      "RewindDialog",
      "PlanApproval",
      "DraftReviewCard",
      "CommandChip",
      "ToolResultNotice",
      "MemoryNotice",
    ],
  },
  {
    title: "Status",
    components: [
      "AgentStatus",
      "SpiralLoader",
      "Spinner",
      "TextShimmer",
      "TurnSummary",
      "ReasoningSummary",
      "ContextUsage",
      "ContextBreakdown",
      "RerankList",
      "ContextCompaction",
      "CompactBoundary",
      "ContextEventRow",
      "HookActivity",
    ],
  },
  {
    title: "Tools",
    components: [
      "ToolRenderer",
      "BashTool",
      "EditTool",
      "SearchTool",
      "TodoTool",
      "PlanTool",
      "ToolGroup",
      "SubagentTool",
      "QuestionTool",
      "McpTool",
      "ToolCallCard",
      "ToolCallLog",
      "ThinkingTool",
      "GenericTool",
      "ToolApprovalFooter",
      "ToolApprovalCard",
      "ApprovalQueue",
      "DecisionInbox",
      "ReviewQueue",
      "ChangeLedger",
      "FindingsFeed",
      "ElicitationForm",
      "ShellOutput",
      "DiffView",
      "ActionRow",
      "ToolRowBase",
      "FileExtIcon",
    ],
  },
  {
    title: "Input",
    components: [
      "InputBar",
      "Suggestions",
      "RecommendationCard",
      "PromptLibrary",
      "ModelPicker",
      "ModeSelector",
      "SendButton",
      "AttachmentButton",
      "FileAttachment",
      "ChatDropZone",
      "CommandToggles",
      "PastedTextAttachment",
      "PromptHistorySearch",
      "InputPopover",
      "QuestionPrompt",
    ],
  },
  {
    title: "Voice",
    components: ["VoiceSession", "MicButton", "VoiceLevel", "SpeakingIndicator"],
  },
  {
    title: "Primitives",
    components: [
      "Wizard",
      "ConfirmDialog",
      "SettingsLayout",
      "SettingsModal",
      "MasterDetail",
      "ChatInspectorLayout",
      "EntityList",
      "CommandPalette",
      "StatusBadge",
      "StatusMark",
      "Unfold",
      "ShortcutHint",
      "KeyValueEditor",
      "SchemaView",
      "SchemaValues",
      "ExtractionSourceMap",
      "ValidationErrorsList",
      "InvalidSettingsNotice",
    ],
  },
  {
    title: "Onboarding",
    components: ["SetupGuide", "ProgressTracker", "TipsPanel"],
  },
  {
    title: "Agents & skills",
    components: [
      "AgentsSettingsPanel",
      "AgentList",
      "AgentDetail",
      "AgentEditor",
      "AgentCreateWizard",
      "AgentIdentityFields",
      "ToolSelector",
      "AgentAvatar",
      "SkillsSettingsPanel",
      "SkillCatalog",
      "SkillDetail",
      "SkillEditor",
      "SkillPicker",
    ],
  },
  {
    title: "MCP",
    components: [
      "McpSettingsPanel",
      "McpServerList",
      "McpServerDetail",
      "McpToolDetail",
      "McpServerWizard",
      "McpImportDialog",
      "McpDiscoveredServers",
      "McpConfigWarnings",
      "McpToolAnnotationBadges",
      "McpTransportIcon",
    ],
  },
  {
    title: "Permissions & hooks",
    components: [
      "PermissionRulesPanel",
      "AddPermissionRuleWizard",
      "PermissionRuleInput",
      "PermissionModeSelector",
      "HooksPanel",
      "HookWizard",
    ],
  },
  {
    title: "Sessions & tasks",
    components: [
      "SessionList",
      "SessionPreview",
      "ExportDialog",
      "RunRecap",
      "BackgroundTasksPanel",
      "ScheduledRuns",
      "JobQueue",
      "DelegateBoard",
      "TaskList",
      "TaskDetail",
      "AgentTree",
      "AgentFleet",
      "AgentLanes",
      "IssueStack",
      "FanOutGrid",
      "HandoffTrail",
      "AgentLoop",
      "TraceWaterfall",
      "ResearchProgress",
      "ParallelAttempts",
      "CheckpointTrail",
      "TaskStatusPill",
      "TaskElapsed",
      "AgentMessage",
    ],
  },
  { title: "Diff", components: ["DiffReview", "SuggestionDiff", "ConflictMatrix", "DiffTimeline", "CommitTrail", "DiffFileList", "DiffFileView", "DiffStats"] },
  {
    title: "Settings",
    components: [
      "ModelSettingsPanel",
      "EffortSelector",
      "OutputStylePicker",
      "TimeSplit",
      "ToolActivityChart",
      "TokenBudget",
      "UsagePanel",
      "StatusPanel",
      "MemoryPanel",
      "MemoryFileDetail",
      "CommandsHelp",
      "AiKitProvider",
      "AiKitThemeCustomizer",
      "ChatLauncher",
    ],
  },
];

const documented = new Set(COMPONENT_DOCS.map((doc) => doc.name));

const componentSections: SidebarSection[] = COMPONENT_GROUPS.map((group) => ({
  title: group.title,
  components: true,
  items: group.components
    .filter((name) => documented.has(name))
    .map((label) => ({ label, href: `/docs/${componentIdFromName(label)}` })),
})).filter((section) => section.items.length > 0);

const DOCS: SidebarItem[] = [
  {
    label: "Introduction",
    href: "/docs",
    description: "What the kit is, what it covers and how the components fit together.",
  },
  {
    label: "Installation",
    href: "/docs/installation",
    description: "Install the package, import the styles and render the first chat.",
  },
  {
    label: "Theming",
    href: "/docs/theming",
    description: "AiKitProvider, the customizer panel and the --ae-* design tokens, in light and dark.",
  },
  {
    label: "Accessibility",
    href: "/docs/accessibility",
    description: "Keyboard support, focus handling, labels, live regions and reduced motion.",
  },
  {
    label: "Using with AI",
    href: "/docs/ai",
    description: "The MCP server, llms.txt and one address per component for coding assistants.",
  },
  {
    label: "Agent skills",
    href: "/docs/skills",
    description: "Install the agent skill that applies the kit and its style for you.",
  },
  {
    label: "Changelog",
    href: "/changelog",
    description: "Everything new in the kit, release by release.",
  },
];

const GUIDES: SidebarItem[] = [
  {
    label: "Architecture",
    href: "/docs/architecture",
    description: "How the kit is organized and the contract every component follows.",
  },
  {
    label: "Use cases",
    href: "/docs/use-cases",
    description: "Four complete agent chats built from kit components, with their code.",
  },
  {
    label: "What you can build",
    href: "/docs/what-you-can-build",
    description: "Live recipes assembled from kit components.",
  },
  {
    label: "Layouts",
    href: "/docs/layouts",
    description: "Full-page, side panel and embedded chat layouts.",
  },
  {
    label: "Embedding the launcher",
    href: "/docs/launcher",
    description: "A floating chat launcher for React apps and third-party pages.",
  },
  {
    label: "Widget builder",
    href: "/docs/widget",
    description: "One script for any site: a round button, actions, notifications and the chat.",
  },
  {
    label: "Bundle size",
    href: "/docs/bundle-size",
    description: "JavaScript and CSS each component adds to your app.",
  },
  {
    label: "What's new",
    href: "/docs/whats-new",
    description: "The current release in detail: additions, breaking changes and deprecations.",
  },
];

export const DESIGN_SYSTEM: SidebarItem[] = [
  {
    label: "Overview",
    href: "/design-system",
    description: "The tokens and primitives behind every kit component.",
  },
  { label: "Colors", href: "/design-system/colors", description: "Text, surfaces, borders, actions and status colors." },
  { label: "Typography", href: "/design-system/typography", description: "Font families, sizes and line heights." },
  { label: "Radius", href: "/design-system/radius", description: "Corner radii of surfaces, controls and rows." },
  { label: "Shadows", href: "/design-system/shadows", description: "Edges and lift of cards, popovers and the composer." },
  { label: "Spacing", href: "/design-system/spacing", description: "The spacing scale and control heights." },
  { label: "Motion", href: "/design-system/motion", description: "Easing, durations and the motion patterns." },
  { label: "Iconography", href: "/design-system/iconography", description: "The icon set, sizes and colors." },
  { label: "Controls", href: "/design-system/controls", description: "Buttons, fields, badges, switches, key caps and tooltips." },
  { label: "Focus", href: "/design-system/focus", description: "One keyboard focus ring everywhere." },
  { label: "Layers", href: "/design-system/layers", description: "What sits above what: modals, overlays and the launcher." },
  { label: "Component tokens", href: "/design-system/components", description: "Tokens that change one component, by component group." },
];

const UTILITIES: SidebarItem[] = [
  {
    label: "Hooks and utilities",
    href: "/docs/utilities",
    description: "Hooks and pure functions exported by the package, grouped by module.",
  },
];

export const PRIMARY_DOC_HREFS = [...DOCS, ...GUIDES, ...UTILITIES].map((item) => item.href);

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  { title: "Docs", href: "/docs", items: DOCS },
  { title: "Guides", href: "/docs/guides", items: GUIDES },
  { title: "Design System", href: "/design-system", items: DESIGN_SYSTEM },
  ...componentSections,
  { title: "Utilities", href: "/docs/utilities", items: UTILITIES },
];

/** Documented components in sidebar order, used for previous/next links on component pages */
export const COMPONENT_NAV_ITEMS: SidebarItem[] = componentSections.flatMap(
  (section) => section.items,
);

export function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}
