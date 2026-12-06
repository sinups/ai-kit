import type { RecipeId } from "@/app/components/recipes";

export type Recipe = {
  id: RecipeId;
  title: string;
  summary: string;
  components: string[];
  code: string;
  height: string;
};

export const RECIPES: Recipe[] = [
  {
    id: "full-page",
    title: "Full-page chat",
    summary:
      "One centered column: a header, the feed and the composer pinned to the bottom. Switch Empty to see the welcome state with starter actions.",
    components: ["ChatHeader", "AgentChat", "MessageList", "InputBar", "TranscriptSearch"],
    height: "700px",
    code: `<Box h="100dvh" style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
  <ChatHeader title="Add retry to token refresh" titleOrder={3} collapseSecondary={false} />
  <AgentChat
    {...chat}
    contentWidth={760}
    collapseToolRuns
    alignComposer
    topFade
    withSearch
    wrapLines={compact}
    emptyState={{
      avatar: <IconSparkles size={22} />,
      title: "How can I help you today?",
      actions: [{ id: "explain", label: "Explain this repository", icon: <IconBook2 /> }],
    }}
    style={{ flex: 1, minHeight: 0 }}
  />
</Box>`,
  },
  {
    id: "sidebar",
    title: "Chat with a history sidebar",
    summary: "Session history beside the chat. On a phone the history moves into a drawer opened from the header.",
    components: ["SessionList", "AgentChat"],
    height: "700px",
    code: `<Box style={{ display: "flex", flex: 1, minHeight: 0 }}>
  {!compact && (
    <Box component="nav" w={272} style={{ background: "var(--ae-bg-tertiary)", borderInlineEnd: "var(--ae-divider-width) solid var(--ae-divider, var(--ae-border))" }}>
      <SessionList sessions={sessions} selectedId={selectedId} onSelect={select} withSearch="on-demand" />
    </Box>
  )}
  <AgentChat {...chat} contentWidth={760} alignComposer topFade wrapLines={compact} style={{ flex: 1 }} />
  <Drawer opened={compact && historyOpened} onClose={closeHistory} size="85%" classNames={{ inner: OVERLAY_INNER_CLASS }}>
    <SessionList sessions={sessions} selectedId={selectedId} onSelect={select} />
  </Drawer>
</Box>`,
  },
  {
    id: "inspector",
    title: "Chat with an inspector",
    summary: "A resizable inspector with the diff review and background tasks as tabs. The header button shows and hides it; on a phone it opens as a bottom drawer.",
    components: ["ChatInspectorLayout", "ChatHeader", "DiffReview", "BackgroundTasksPanel", "AgentChat"],
    height: "700px",
    code: `const panels = [
  { id: "changes", label: "Changes", content: <DiffReview changes={changes} decisions={decisions} onAccept={accept} onReject={reject} /> },
  { id: "tasks", label: "Tasks", content: <BackgroundTasksPanel tasks={tasks} /> },
];

<ChatInspectorLayout panels={panels} opened={opened} onOpenedChange={setOpened} defaultSize={45}>
  <ChatHeader
    title="Add retry to token refresh"
    rightSection={
      <ActionIcon variant="subtle" color="gray" aria-label="Show inspector" aria-pressed={opened} onClick={toggle}>
        <IconLayoutSidebarRight size={18} />
      </ActionIcon>
    }
  />
  <AgentChat {...chat} contentWidth={760} alignComposer topFade style={{ flex: 1, minHeight: 0 }} />
</ChatInspectorLayout>`,
  },
  {
    id: "settings",
    title: "Settings screen",
    summary: "Section navigation beside the content when wide, a section picker above it when narrow. MCP servers is a fill section: the panel brings its own list and detail, and below 720px of content width it shows one pane with a back button.",
    components: ["SettingsLayout", "McpSettingsPanel", "UsagePanel"],
    height: "700px",
    code: `<SettingsLayout title="Settings" sections={sections} activeId={activeId} onActiveIdChange={setActiveId}>
  {activeId === "general" && (
    <SettingsSection title="Chat">
      <SettingRow label="Send with Enter" control={<Switch defaultChecked />} />
    </SettingsSection>
  )}
  {activeId === "mcp" && <McpSettingsPanel servers={servers} />}
  {activeId === "usage" && <UsagePanel period={period} onPeriodChange={setPeriod} {...usage} />}
</SettingsLayout>`,
  },
  {
    id: "widget",
    title: "Embedded widget",
    summary:
      "A floating assistant on a host page. Click the button in the corner. To mount it on a page that is not a React app, see Embedding the launcher.",
    components: ["ChatLauncher", "AgentChat"],
    height: "700px",
    code: `<ChatLauncher title="Assistant" unreadCount={unread}>
  <AgentChat {...chat} contentWidth="100%" wrapLines alignComposer emptyState={welcome} />
</ChatLauncher>`,
  },
  {
    id: "onboarding",
    title: "Onboarding wizard",
    summary: "Validated steps, an optional step and a review before an async finish.",
    components: ["Wizard"],
    height: "700px",
    code: `<Wizard
  steps={[
    { id: "workspace", label: "Workspace", validate: requireName, render: WorkspaceStep },
    { id: "model", label: "Model", validate: requireModel, render: ModelStep },
    { id: "tools", label: "Tools", optional: true, render: ToolsStep },
  ]}
  initialValues={{ workspace: "", model: null, servers: ["git"] }}
  review={(values) => <Summary values={values} />}
  labels={{ finish: "Create workspace" }}
  onComplete={createWorkspace}
/>`,
  },
];
