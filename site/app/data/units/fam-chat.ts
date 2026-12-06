import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'AgentChat',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { useState } from "react";
import { Box, Paper, Stack } from "@mantine/core";
import { IconSparkles } from "@tabler/icons-react";
import {
  AgentChat,
  ChatHeader,
  MicButton,
  Suggestions,
  type ChatMessage,
  type ChatStatus,
  type MicState,
} from "@sinups/ai-kit";

const starters = [
  { id: "polish", label: "Polish my email", value: "Polish this email: " },
  { id: "shorter", label: "Make it shorter", value: "Make this shorter: " },
  { id: "tone", label: "Fix the tone", value: "Fix the tone of: " },
  { id: "reply", label: "Draft a reply", value: "Draft a reply to: " },
];

export function WritingAssistant({
  messages,
  status,
  send,
  stop,
}: {
  messages: ChatMessage[];
  status: ChatStatus;
  send: (message: { role: "user"; content: string }) => void;
  stop: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [mic, setMic] = useState<MicState>("idle");
  return (
    <Paper withBorder radius="lg" w={380} maw="100%" h={420} className="overflow-hidden">
      <Stack gap={0} h="100%">
        <ChatHeader
          title="Quill"
          subtitle="Your writing companion."
          titleOrder={3}
          collapseSecondary={false}
          leftSection={<IconSparkles size={16} aria-hidden />}
        />
        <Box flex={1} mih={0}>
          <AgentChat
            messages={messages}
            status={status}
            onSend={send}
            onStop={stop}
            draft={draft}
            onDraftChange={setDraft}
            contentWidth="100%"
            emptyState={{
              layout: "welcome",
              title: "What should we write?",
              content: (
                <Suggestions items={starters} onSelect={(item) => setDraft(item.value ?? item.label)} />
              ),
            }}
            inputBarProps={{
              placeholder: "Ask anything...",
              collapsible: true,
              collapsedAction: (
                <MicButton
                  state={mic}
                  onToggle={() => setMic((state) => (state === "listening" ? "idle" : "listening"))}
                />
              ),
            }}
          />
        </Box>
      </Stack>
    </Paper>
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          "Create a full chat surface with messages, status, and send/stop handlers. Add `attachments` to wire file/image context, `questionTool` to handle Question tool answers, and `showCopyToolbar` for text copy actions. The same component works as a narrow side widget and as a full-page chat: set `contentWidth` (for example `760` or `'100%'`) so the transcript and composer use the available width, and `collapseToolRuns` to keep long tool sequences compact. Use `emptyState` with `layout: 'welcome'` for an empty chat: avatar, greeting and starter actions placed in the free space above the composer, a little below the middle, and close to the composer in containers narrower than 600px. Suggestions always sit above the composer (`emptySuggestionsPosition='bottom'` is deprecated and behaves as `'top'`). For an assistant panel inside a page, as in the preview above, put `ChatHeader` and `AgentChat` in a `Paper` of a fixed height and give `AgentChat` the rest of the height: `emptyState.layout: 'welcome'` with `Suggestions` in `emptyState.content` shows the greeting and starter chips above the composer, `draft` and `onDraftChange` let a chip fill the composer, and `inputBarProps.collapsible` with a `MicButton` in `collapsedAction` keeps the composer one line until it is focused. `ChatHeader` hides its subtitle below 30rem, so pass `collapseSecondary={false}` in a narrow card.",
      },
      {
        type: 'example',
        title: 'Writing assistant card',
        previewId: 'AgentChat/writing-assistant',
        code: `<Paper withBorder radius="lg" w={380} maw="100%" h={420} className="overflow-hidden">
  <Stack gap={0} h="100%">
    <ChatHeader
      title="Quill"
      subtitle="Your writing companion."
      titleOrder={3}
      collapseSecondary={false}
      leftSection={<IconSparkles size={16} aria-hidden />}
    />
    <Box flex={1} mih={0}>
      <AgentChat
        messages={messages}
        status={status}
        onSend={send}
        onStop={stop}
        draft={draft}
        onDraftChange={setDraft}
        contentWidth="100%"
        emptyState={{
          layout: "welcome",
          title: "What should we write?",
          content: <Suggestions items={starters} onSelect={(item) => setDraft(item.value ?? item.label)} />,
        }}
        inputBarProps={{
          placeholder: "Ask anything...",
          collapsible: true,
          collapsedAction: <MicButton state={mic} onToggle={toggleMic} />,
        }}
      />
    </Box>
  </Stack>
</Paper>`,
      },
      {
        type: 'example',
        title: 'Basic',
        previewId: 'AgentChat/basic',
        code: `<AgentChat
  messages={messages}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
/>`,
      },
      {
        type: 'example',
        title: 'Empty centered',
        previewId: 'AgentChat/empty-centered',
        code: `<AgentChat
  messages={[]}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
  emptyStatePosition="center"
/>`,
      },
      {
        type: 'example',
        title: 'Welcome empty state',
        previewId: 'AgentChat/welcome',
        code: `const actions = [
  { id: "review", label: "Review my pull request", value: "Review the changes in my current branch.", icon: <IconGitPullRequest />, badge: "New" },
  { id: "bug", label: "Find the cause of a bug", value: "Help me find why ", icon: <IconBug /> },
  { id: "tests", label: "Write tests for a file", value: "Write tests for ", icon: <IconTestPipe /> },
];

<AgentChat
  messages={messages}
  status={status}
  onSend={send}
  onStop={stop}
  contentWidth="100%"
  alignComposer
  hideSuggestionsWhenNotEmpty
  emptyState={{
    layout: "welcome",
    avatar: <IconSparkles size={22} />,
    title: "How can I help you today?",
    description: "Ask about the code, fix a bug or plan a change.",
    actions,
  }}
/>`,
      },
      {
        type: 'example',
        title: 'With attachments',
        previewId: 'AgentChat/attachments',
        code: `<AgentChat
  messages={messages}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
  attachments={{
    onAttach: () => {},
    images: [{ id: "img-1", filename: "preview.png", url: imageUrl }],
    files: [{ id: "file-1", filename: "spec.md", size: 3200 }],
    onRemoveImage: () => {},
    onRemoveFile: () => {},
  }}
/>`,
      },
      {
        type: 'example',
        title: 'Copy toolbar',
        previewId: 'AgentChat/copy-toolbar',
        code: `<AgentChat
  messages={messages}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
  showCopyToolbar
/>`,
      },
      {
        type: 'usage',
        title: 'Tool approvals',
        content:
          "`approvals` attaches a confirmation to a tool call by its `toolCallId` without replacing the card that renders it, so an MCP call gets Allow/Deny with the same renderer. Each entry takes what `ToolApprovalFooter` understands — `reason`, `approveOptions`, `ruleSuggestion`, `matchedRule`, `requestedBy`, `onExplain`, `onApprove`, `onReject`, `onRejectWithFeedback`, `labels` — plus `isPending` while the call is still running. Once the host settles the request, replace the entry with `{ outcome: { decision: 'approved' | 'rejected', scope } }` and the footer gives way to a quiet settled line. An id with no call in the transcript is ignored, and dropping the entry removes the footer. `MessageList` rendered on its own takes the same map through `ToolApprovalsProvider`. The settled line names the scope the call was approved with: set `labels.toolApproval.scopes`, for example `{ session: 'for this session' }`, or it falls back to the label of the matching approve option and then to the scope itself.",
      },
      {
        type: 'example',
        title: 'Approving an MCP call',
        previewId: 'AgentChat/approvals',
        code: `const messages: ChatMessage[] = [
  {
    id: "a1",
    role: "assistant",
    parts: [
      {
        type: "tool-mcp__tracker__create_issue",
        toolCallId: "call-create-issue",
        state: "input-available",
        input: { title: "Double charge on April renewal" },
      },
    ],
  },
];

const [approvals, setApprovals] = useState<ToolApprovals>({
  "call-create-issue": {
    isPending: true,
    reason: "Creates an issue in the tracker workspace",
    requestedBy: { name: "triage agent", color: "blue" },
    labels: { approve: "Allow", reject: "Deny" },
    approveOptions: [
      { value: "once", label: "Allow once" },
      { value: "session", label: "Allow for this session" },
    ],
    onApprove: (scope) =>
      setApprovals({ "call-create-issue": { outcome: { decision: "approved", scope } } }),
    onReject: () =>
      setApprovals({ "call-create-issue": { outcome: { decision: "rejected" } } }),
  },
});

<AgentChat
  messages={messages}
  status="ready"
  onSend={send}
  onStop={stop}
  approvals={approvals}
/>`,
      },
      {
        type: 'usage',
        title: 'Presentation',
        content:
          "`presentation` sets how the transcript lays out tool calls. `'cards'`, the default, keeps a card per call. `rowsPresentation` shows the flat transcript of a terminal client: a marker, the call and its answer under a gutter, with even spacing. `quietPresentation` turns MCP calls, thinking and any call `toolCatalog` describes (a local tool of the host included) into muted lines that open into their arguments and result; the line reads its outcome through `toolOutputs` and its opened arguments through `toolArgs` when a formatter returns a string, a failure included, and falls back to the kit summary on `null`; the thinking and the finished or running calls a turn makes before its answer fold into one line such as `Thought · used 2 tools · 26s`, and a call that waits for a decision in `approvals` stays outside that line with a frame and its buttons. Other tool parts keep their cards. Both presentations are values imported from the package root, so a host that does not import them does not ship their code.",
      },
      {
        type: 'example',
        title: 'Cards rows and quiet lines',
        previewId: 'AgentChat/presentation',
        code: `import { AgentChat, quietPresentation, rowsPresentation } from "@sinups/ai-kit";

<>
  <AgentChat
    messages={messages}
    status={status}
    onSend={send}
    onStop={stop}
    presentation={quietPresentation}
    toolCatalog={catalog}
  />
  <AgentChat {...chat} presentation={rowsPresentation} />
</>`,
      },
      {
        type: 'usage',
        title: 'Tool catalog and formatters',
        content:
          "`toolCatalog` takes the tool definitions of the connected MCP servers keyed by `mcp__<server>__<tool>`; the full part type and the bare tool name also match. Each entry is the `Tool` of the MCP specification (https://modelcontextprotocol.io/specification): `title`, `description`, `annotations`, `inputSchema` and `outputSchema`. A call then reads by the tool title instead of its name, its arguments by the order, titles and formats of `inputSchema` (a string argument stays a string), and its result strictly by the `CallToolResult`: `structuredContent` by `outputSchema` (an array is counted only when the schema declares one, dates are dates only by `format`), else no inline summary: a result of text alone shows only when the call is opened, as it is, never parsed as JSON (give it a summary with `toolOutputs`); image and audio blocks show as a preview and a player, `resource_link` and `resource` as file chips, `isError` as a failure. The result may arrive as the `CallToolResult` object or as its bare array of content blocks. `toolArgs` and `toolOutputs` format the arguments line and the result of a call. They are keyed like `toolRenderers`, by the full part type or a server-wide `tool-mcp__<server>__*`, and return `null` to keep the summary the kit builds. A formatter receives the part and a context with `state`, `summary` and `locale`, plus `args` and `schema` for arguments, or `output`, `result`, `schema` and `labels` for results. `result` is the `CallToolResult` and the recommended input; `output` keeps the value 0.3 gave: the text of the content, parsed when it holds JSON. `locale` formats numbers and dates; the runtime locale is the default.",
      },
      {
        type: 'example',
        title: 'Catalog formatters and locale',
        previewId: 'AgentChat/tool-catalog',
        code: `const catalog = {
  mcp__issues__list_issues: {
    title: "Find issues",
    description: "Lists issues that match a filter",
    annotations: { readOnlyHint: true },
  },
  mcp__git__log: { title: "Read the commit log" },
};

<AgentChat
  {...chat}
  presentation={quietPresentation}
  toolCatalog={catalog}
  toolArgs={{
    "tool-mcp__issues__list_issues": (part, { args }) =>
      args.assignee === "__me__" ? "Open issues assigned to me" : null,
  }}
  toolOutputs={{
    "tool-mcp__issues__*": (part, { state, summary }) =>
      state === "done" ? summary + " in the tracker" : null,
  }}
  locale="de-DE"
/>`,
      },
      {
        type: 'usage',
        title: 'Labels',
        content:
          "`labels` translates the whole chat. Its sections merge key by key with the English defaults: `messageList` (including `search`, `toolRuns`, `editMessage` and `planning`), `inputBar`, `welcome`, `errorMessage`, `turnSummary`, `toolApproval`, the tool sections `toolTitles`, `toolCall`, `toolCard`, `toolRow`, `mcpTool`, `bashTool`, `editTool`, `searchTool`, `todoTool`, `planTool`, `toolGroup`, `subagentTool` and `thinkingTool`, plus `durationUnits`, `errorTitle` and `placeholder`. `durationUnits` (`hours`, `minutes`, `seconds`, `milliseconds`) applies to every duration in the transcript: the turn summary, the working line, running calls and thinking. `messageList.toolRuns` holds the phrases of folded runs, such as `otherTools` and `thought`; `messageList.planning` is the row shown before the first token when `workingRow` is off. `inputBarProps.labels`, `emptyState.labels` and the `labels` of an approval request win over the matching section. A `MessageList` rendered on its own reads the same sections from `ChatLabelsProvider`.",
      },
      {
        type: 'example',
        title: 'Translated chat',
        previewId: 'AgentChat/labels',
        code: `const labels: Partial<AgentChatLabels> = {
  placeholder: "Nachricht schreiben…",
  thinkingTool: {
    thinking: "Denkt nach",
    thought: (duration) => (duration ? duration + " nachgedacht" : "Nachgedacht"),
  },
  durationUnits: { hours: " Std.", minutes: " Min.", seconds: " s", milliseconds: " ms" },
  messageList: {
    planning: "Wird vorbereitet…",
    toolRuns: { thought: "nachgedacht", otherTools: (count) => count + " Werkzeuge genutzt" },
  },
  toolApproval: {
    approve: "Erlauben",
    reject: "Ablehnen",
    approved: "Erlaubt",
    scopes: { once: "einmal", session: "für diese Sitzung" },
  },
};

<AgentChat {...chat} labels={labels} locale="de-DE" approvals={approvals} />`,
      },
      {
        type: 'usage',
        title: 'Working row and motion',
        content:
          "`workingRow` shows a quiet line at the end of the transcript while the agent works between tool calls, `true` by default; pass a node, for example an `AgentStatus` with your own label and token count, to replace it. `toolActivity` shows how long a running call has been going and the progress its MCP server reports, `true` by default. `evenSpacing` puts one gap between every two blocks (prompt, answer text, tool call) instead of the tighter gaps around the prompt, `false` by default and always on with `rowsPresentation`. `animateAppearance` fades a newly arrived message or part in over 150ms, `true` by default; the transcript already on screen at mount never animates, and `prefers-reduced-motion` turns it off. `frameBatched` types the streaming answer out evenly — whole words, once per animation frame, about 140 characters a second and faster while the buffer is full, so a provider that sends large bursts still reads as a steady stream — `true` by default; a finished stream, a hidden tab and reduced motion commit the rest right away. Words released in the last moments fade in over 100ms, which is why the growing tail is split into a few `<span>` elements while it streams; `prefers-reduced-motion` turns the fade off. `tailGranularity` reveals the streaming tail by character (`'char'`, the default) or by finished line (`'line'`).",
      },
      {
        type: 'example',
        title: 'Working row and tool activity',
        previewId: 'AgentChat/working-row',
        code: `<AgentChat
  {...chat}
  status="streaming"
  toolActivity
  workingRow={<AgentStatus label="Querying postgres" startedAt={turnStartedAt} tokens={usage.tokens} />}
/>`,
      },
      {
        type: 'example',
        title: 'Full-page chat',
        previewId: 'AgentChat/full-page',
        code: `<AgentChat
  messages={messages}
  status={status}
  onSend={handleSend}
  onStop={handleStop}
  contentWidth={760}
  collapseToolRuns
  alignComposer
  topFade
/>`,
      },
      {
        type: 'example',
        title: 'Failed answer and retry',
        previewId: 'AgentChat/error',
        code: `const [error, setError] = useState<Error>();

<AgentChat
  messages={messages}
  status={status}
  onSend={send}
  onStop={stop}
  error={error}
  onRetry={() => {
    setError(undefined);
    regenerate();
  }}
  contentWidth={720}
  alignComposer
/>`,
      },
    ],
  },
  {
    name: 'ChatHeader',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { ChatHeader, ContextUsage } from "@sinups/ai-kit";
import { ActionIcon, Badge, Group } from "@mantine/core";
import { IconLayoutSidebar, IconLayoutSidebarRight } from "@tabler/icons-react";

export function Example({ toggleSidebar, toggleInspector }: { toggleSidebar: () => void; toggleInspector: () => void }) {
  return (
    <ChatHeader
      title="Flaky upload test in the release pipeline"
      subtitle="claude-opus-5 · acme workspace"
      leftSection={
        <ActionIcon variant="subtle" color="gray" aria-label="Toggle the sidebar" onClick={toggleSidebar}>
          <IconLayoutSidebar size={18} />
        </ActionIcon>
      }
      secondarySection={<Badge size="sm">3 servers</Badge>}
      rightSection={
        <Group gap="sm" wrap="nowrap">
          <ContextUsage used={128_000} total={200_000} />
          <ActionIcon variant="subtle" color="gray" aria-label="Toggle the inspector" onClick={toggleInspector}>
            <IconLayoutSidebarRight size={18} />
          </ActionIcon>
        </Group>
      }
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          "Top bar of a chat surface, above `AgentChat`. `title` is the conversation name and truncates instead of wrapping; `subtitle` is the quiet second line, for example the model and the workspace. `leftSection` holds the leading controls (a sidebar toggle, a back button), `secondarySection` a quiet count or the connection state, `rightSection` the panel buttons, menus and a `ContextUsage`. Use the kit's neutral `Badge` for a count; keep colored badges for a state that needs attention. In a container narrower than 30rem the subtitle and the secondary section are hidden so the title and the right section keep their room; pass `collapseSecondary={false}` to keep them. The header takes its height from `--ae-panel-header-height`, so it lines up with the other panel headers of a layout. The line under it is the kit divider: 1px in the Default look, a 0.5px hairline in the Modern look; `withBorder={false}` removes it. `titleOrder` sets the heading level (`2` by default). Not for the header of a card or a settings section inside the chat: that is a heading in the block itself.",
      },
      {
        type: 'example',
        title: 'Wide',
        previewId: 'ChatHeader/wide',
        code: `<ChatHeader
  title="Flaky upload test in the release pipeline"
  subtitle="claude-opus-5 · acme workspace"
  leftSection={sidebarToggle}
  secondarySection={<Badge size="sm">3 servers</Badge>}
  rightSection={<Group gap="sm" wrap="nowrap"><ContextUsage used={128_000} total={200_000} />{inspectorToggle}</Group>}
/>`,
      },
      {
        type: 'example',
        title: 'Narrow',
        previewId: 'ChatHeader/narrow',
        code: `<div style={{ width: 360 }}>
  <ChatHeader
    title="Flaky upload test in the release pipeline"
    subtitle="claude-opus-5 · acme workspace"
    leftSection={sidebarToggle}
    secondarySection={<Badge size="sm">3 servers</Badge>}
    rightSection={inspectorToggle}
  />
</div>`,
      },
    ],
  },
  {
    name: 'TranscriptSearch',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

import { useState } from "react";
import { TranscriptSearch, stepMatchIndex } from "@sinups/ai-kit";

export function Example({ total, onClose }: { total: number; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  return (
    <TranscriptSearch
      value={query}
      onChange={(value) => {
        setQuery(value);
        setActiveIndex(0);
      }}
      activeIndex={total === 0 ? -1 : activeIndex}
      total={total}
      onNext={() => setActiveIndex((index) => stepMatchIndex(index, total, 1))}
      onPrevious={() => setActiveIndex((index) => stepMatchIndex(index, total, -1))}
      onClose={onClose}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'A find bar for a conversation: query input, a `3/12` counter, previous and next buttons and close. Enter goes to the next match, Shift+Enter to the previous one, Escape closes; while an input method is composing text (Chinese, Japanese, Korean) Enter and Escape stay with the input method. The counter appears once the query is not empty and shows `labels.noResults` (`0/0`) when nothing matches; the arrows are disabled without matches. The component is controlled and does not search by itself. In most apps you do not render it: set `withSearch` on AgentChat or MessageList and Mod+F opens this bar, highlights matches in the transcript and scrolls to the active one. Render it yourself for a custom transcript, using the exported helpers: `findTextMatches` (case-insensitive matches in a string), `findDomMatches` (DOM ranges inside an element, skipping `[data-search-ignore]`) and `stepMatchIndex` (wrap-around navigation). In the Default look the bar has a 1px border and the medium radius; in the Modern look it floats like a popover: no border, the popover shadow, the tool radius, an accent caret, a muted magnifier and tabular digits in the counter. It fits a 360px widget.',
      },
      {
        type: 'example',
        title: 'Custom transcript',
        previewId: 'TranscriptSearch/basic',
        code: `const perMessage = messages.map((text) => findTextMatches(text, query));
const total = perMessage.reduce((sum, ranges) => sum + ranges.length, 0);

<TranscriptSearch
  value={query}
  onChange={setQuery}
  activeIndex={activeIndex}
  total={total}
  onNext={() => setActiveIndex(stepMatchIndex(activeIndex, total, 1))}
  onPrevious={() => setActiveIndex(stepMatchIndex(activeIndex, total, -1))}
  onClose={close}
/>`,
      },
      {
        type: 'example',
        title: 'States: matches, no matches, empty query',
        previewId: 'TranscriptSearch/states',
        code: `<TranscriptSearch value="retry" activeIndex={0} total={6} {...handlers} />
<TranscriptSearch value="timeout" activeIndex={-1} total={0} {...handlers} />
<TranscriptSearch value="" activeIndex={-1} total={0} {...handlers} />`,
      },
    ],
  },
  {
    name: 'StarterCategories',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { useState } from "react";
import { AgentChat, StarterCategories } from "@sinups/ai-kit";

const categories = [
  { id: "code", label: "Code", starters: [{ id: "tests", label: "Write tests for a file", value: "Write tests for " }] },
  { id: "docs", label: "Docs", starters: [{ id: "readme", label: "Draft a README" }] },
];

export function Example({
  send,
  stop,
}: {
  send: (message: { role: "user"; content: string }) => void;
  stop: () => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <AgentChat
      messages={[]}
      status="ready"
      onSend={send}
      onStop={stop}
      draft={draft}
      onDraftChange={setDraft}
      emptyState={{
        title: "What are we working on?",
        content: (
          <StarterCategories categories={categories} onSelect={(item) => setDraft(item.value ?? item.label)} />
        ),
      }}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Starter questions grouped by category for an empty chat. The category row is a group of buttons with `aria-pressed` that control the list under it; the starters are `Suggestions` chips. The first category is picked by default, also when `categories` arrive after the first render (an empty list or a placeholder first, the loaded list later) and when a new list no longer has the picked id; `defaultValue={null}` starts with none, and a category the person cleared stays cleared. When the component picks the first category itself in these cases, an uncontrolled `onChange` hears about it too. Pass `value` and `onChange` to control it; a second click on the picked category calls `onChange(null)`. Put it in `emptyState.content` of `AgentChat`, which renders host content under the greeting in both the `welcome` and `center` layouts, and fill the composer with the picked starter through `draft`. In the Modern look the categories are quiet 28px pills without a ring, 13px labels and muted icons, a level above the outlined starter chips; the picked one is a flat 6% tint, hover a lighter 3% tint. In Windows high contrast the picked category gets a highlight outline. On touch screens every category button is 40px tall.',
      },
      {
        type: 'example',
        title: 'Empty chat with categories',
        previewId: 'StarterCategories/basic',
        code: `<AgentChat
  emptyState={{
    title: "What are we working on?",
    content: <StarterCategories categories={categories} onSelect={(item) => setDraft(item.value ?? item.label)} />,
  }}
  draft={draft}
  onDraftChange={setDraft}
  {...chat}
/>`,
      },
      {
        type: 'example',
        title: 'None picked, centered',
        previewId: 'StarterCategories/none',
        code: `<StarterCategories
  categories={categories}
  defaultValue={null}
  align="center"
  onSelect={(item) => setPicked(item)}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  MessageList: {
    accessibility: [
      'The list is a `log` with `aria-live="off"` and `aria-busy` while streaming, so tokens are not read one by one',
      'When an answer ends, one polite hidden status reads `labels.answerReady`, `answerFailed` or, after `stopped`, `answerStopped`',
      'The copy toolbar under a message is a `toolbar` named by `labels.messageActions`',
      'The copy button is in the Tab order: the toolbar shows while focus is inside it, so a keyboard user can copy an answer without hovering',
    ],
    motion: [
      '`animateAppearance` fades new messages and parts in over 150 ms; the transcript present at mount does not animate',
      '`frameBatched` releases streamed text in whole words once per frame',
      'Both are off in a standalone `MessageList` until you pass `true`; with `prefers-reduced-motion` the fade is off and text commits at once',
      'The copy button scales to 0.97 when pressed, over 150 ms on the kit curve; with `prefers-reduced-motion` it only fades',
    ],
  },
  AgentChat: {
    motion: [
      '`animateAppearance` fades a newly arrived message or part in over 150 ms; the transcript on screen at mount never animates',
      '`frameBatched` types the streaming answer out in whole words once per frame, and the newest words fade in over 100 ms',
      'Welcome actions fade their background over 120 ms, on the kit curve in the Modern look',
      'With `prefers-reduced-motion` the fade-ins are off and buffered text is committed at once',
    ],
    responsive: [
      "Fills its container; `contentWidth` sets the transcript and composer column, for example `760` or `'100%'`",
      'The welcome layout lifts the greeting less in containers narrower than 600px, keeping it close to the composer',
      '`alignComposer` puts the composer edges on the text edges of the transcript at any width and follows its scrollbar; without it the composer keeps its own 12px inset, 4px off the messages in a narrow container. Full-page chats, side panels and widgets set it',
      '`error` renders an error card with `labels.errorTitle` under the last message; with `onRetry` the card gets a retry button, and the composer stays usable',
      'Welcome starter actions are 36px tall, 40px on touch screens in both looks',
      'In the Modern look the welcome avatar is one flat 42px rounded tile with a 4% fill, as in the empty state; starter actions use the control radius, a 3% hover and 16px muted icons, the focus ring takes the kit focus color and a text badge is an accent tint',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
  },
  ChatHeader: {
    accessibility: [
      'Renders a `header` element named by `labels.header` (`Chat header` by default)',
      'The title is a real heading, `h2` by default; set `titleOrder` to fit the page outline',
      'Truncation is visual only – screen readers still get the full title and subtitle; a string title or subtitle also gets its full text as a `title` tooltip for pointer users',
    ],
    responsive: [
      'In a container narrower than 30rem the subtitle and `secondarySection` are hidden; `collapseSecondary={false}` keeps them',
      'The title truncates instead of wrapping; `rightSection` always stays at the end',
      'Height comes from `--ae-panel-header-height`; `withBorder` draws the kit divider under the header: 1px in the Default look, a 0.5px hairline in the Modern look',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
  },
  TranscriptSearch: {
    keyboard: [
      { keys: ['Enter'], action: 'Calls `onNext`, unless an input method is composing text' },
      { keys: ['Shift', 'Enter'], action: 'Calls `onPrevious`' },
      { keys: ['Escape'], action: 'Calls `onClose`, unless an input method is composing text' },
    ],
    accessibility: [
      'The bar has `role="search"` and the input is named by `labels.input`',
      'The `3/12` counter is a polite live region: moving between matches and later changes of the count are announced. The counter mounts together with its first value, so the very first count after typing into an empty bar may not be read out',
      'Previous, next and close are icon buttons with `aria-label`s; previous and next are disabled without matches',
      'Enter and Escape are left to an input method while it composes text, so CJK input is not cut off',
      'The bar carries `data-search-ignore`, so its own text is never counted as a match',
    ],
    responsive: [
      'One row that never wraps; the input shrinks first, so the bar fits a 360px widget',
      'Previous, next and close have a 40px touch zone on touch screens, in both looks; the visible buttons keep their size',
      'On touch screens the query is 16px in both looks, so mobile browsers do not zoom in on focus',
      'In the Modern look the bar floats like a popover: no border, the popover shadow and the tool radius; the query is 13px; close is the same subtle icon button as the arrows, in both looks',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
  },
  StarterCategories: {
    motion: [
      'Category buttons fade their background and text color over 150 ms; nothing moves, so reduced motion needs no change',
    ],
    responsive: [
      'Takes the full width; the category row and the starter chips wrap onto more lines',
      '`align="center"` centers both rows for the centered empty-state layout',
      'Category buttons are 40px tall on touch screens',
      'In the Modern look categories are quiet 28px pills without a ring, 13px labels and muted icons; the picked one is a flat 6% tint, hover 3%, fades on the kit curve',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'Fill the composer from `onSelect` through the `draft` prop of `AgentChat`',
      '`value` and `onChange` control the picked category; `null` means none is picked',
      'The first category is picked by default, also when the list loads after the first render; pass `defaultValue={null}` to start with none',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'AgentChat',
      description:
        'Docs: the "Approving an MCP call" example shows the tool part whose `toolCallId` the approval is keyed by; `suggestions`, `emptyStatePosition`, `emptySuggestionsPlacement`, `questionTool`, `className` and `style` have prop descriptions (they had none in the props table and the MCP answer)',
    },
    {
      name: 'AgentChat',
      description:
        'Docs: the approval buttons in the "Approving an MCP call" and "Translated chat" (English) examples say Allow / Deny instead of the generic Next / Skip, like the other permission examples',
    },
    {
      name: 'MessageList',
      description:
        'Fix: In both looks the copy button under a message is reachable with Tab (it had `tabIndex={-1}`), the toolbar shows while focus is inside it, the press scale runs on the kit curve instead of `ease-out`, and with `prefers-reduced-motion` the button and its icons no longer scale',
    },
    {
      name: 'MessageList',
      description:
        'Fix, in both looks: the feed keeps one rhythm from the first question to the composer. A question without a toolbar under it (`showCopyToolbar={false}` and no timestamp) keeps the room the toolbar takes, so its answer starts 36px under the bubble instead of 8px, as in a chat with the toolbar; a question nobody answered still keeps none. The last message ends 36px above the composer instead of 24px, and while more of the transcript is below, its bottom edge fades out over 24px instead of cutting lines at the composer. New tokens: `--ae-message-list-toolbar-height`, `--ae-message-list-prompt-room` (follows the toolbar height), `--ae-message-list-end-space`, `--ae-message-list-end-fade-size`',
    },
    {
      name: 'StarterCategories',
      description:
        'Modern look: In the Modern look categories are quiet 28px pills without a ring, 13px labels, muted icons, a flat 6% tint when picked, a 3% hover on the kit curve. In Windows high contrast the picked category gets a highlight outline. In both looks the first category is picked when `categories` arrive after the first render, or when the list is replaced by one without the picked id, instead of none, and an uncontrolled `onChange` is called with it',
    },
    {
      name: 'TranscriptSearch',
      description:
        'Modern look: In the Modern look the bar floats like a popover with the tool radius, a 13px query, an accent caret, a muted magnifier, tabular digits in the counter. In both looks Enter and Escape no longer jump or close while an input method composes text, and close is now the same subtle 24px icon button with a 14px cross as the arrows (it was a 22px Mantine close button), so it also gets their hover and 40px touch zone; on touch screens the query is 16px instead of 12px',
    },
    {
      name: 'ChatHeader',
      description:
        "Default change: In both looks a string title or subtitle shows its full text as a `title` tooltip when cut. The line under the header is now the kit divider: unchanged 1px in the Default look, a 0.5px hairline in the Modern look. The docs example shows the server count as the kit's neutral badge instead of a teal one",
    },
    {
      name: 'AgentChat',
      description:
        'In the Modern look the welcome avatar becomes one flat 42px rounded tile with a 4% fill, and starter actions get the control radius, a 3% hover on the kit curve, 16px muted icons, the kit focus color and an accent badge. In both looks starter actions are 40px tall on touch screens instead of 36px, so the welcome block sits about 11px higher at 360px',
    },
    {
      name: 'AgentChat',
      description:
        'Docs: the full-page example sets `alignComposer` and `topFade`, so the composer edges meet the message edges; a new example shows a failed answer with `error` and `onRetry`; the responsive notes say what `alignComposer` changes',
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  'agent-chat': '500px',
  'AgentChat/writing-assistant': '500px',
  'TranscriptSearch/states': 'clamp(300px, calc(420px - 10vw), 340px)',
  'StarterCategories/none': 'clamp(220px, calc(360px - 15vw), 300px)',
  'StarterCategories/basic': '520px',
  'starter-categories': '520px',
};
