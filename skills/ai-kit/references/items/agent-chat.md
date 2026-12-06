# AgentChat

AgentChat is a drop-in React chat shell for LLM agents: streaming messages, tool cards, plans, approvals, and an input bar. Works with ChatMessage from the Vercel AI SDK.

- Page: https://sinups.github.io/ai-kit/docs/agent-chat
- Group: Chat
- Import: `import { AgentChat } from "@sinups/ai-kit";`

### When to use

- A complete chat surface – transcript, composer, suggestions and the question bar – driven by `useChat()` state
- The same chat as a narrow side widget and as a full page, switched with `contentWidth`
- An empty chat that should greet people with an avatar, a greeting and starter actions through `emptyState`

### When not to use

- A layout where the composer lives apart from the transcript – combine `MessageList` and `InputBar`
- One rendered answer outside a conversation – use `Markdown`
- A floating button that opens the chat – use `ChatLauncher` around this component

### Usage

```tsx
import { useState } from "react";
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
}
```

### Notes

Create a full chat surface with messages, status, and send/stop handlers. Add `attachments` to wire file/image context, `questionTool` to handle Question tool answers, and `showCopyToolbar` for text copy actions. The same component works as a narrow side widget and as a full-page chat: set `contentWidth` (for example `760` or `'100%'`) so the transcript and composer use the available width, and `collapseToolRuns` to keep long tool sequences compact. Use `emptyState` with `layout: 'welcome'` for an empty chat: avatar, greeting and starter actions placed in the free space above the composer, a little below the middle, and close to the composer in containers narrower than 600px. Suggestions always sit above the composer (`emptySuggestionsPosition='bottom'` is deprecated and behaves as `'top'`). For an assistant panel inside a page, as in the preview above, put `ChatHeader` and `AgentChat` in a `Paper` of a fixed height and give `AgentChat` the rest of the height: `emptyState.layout: 'welcome'` with `Suggestions` in `emptyState.content` shows the greeting and starter chips above the composer, `draft` and `onDraftChange` let a chip fill the composer, and `inputBarProps.collapsible` with a `MicButton` in `collapsedAction` keeps the composer one line until it is focused. `ChatHeader` hides its subtitle below 30rem, so pass `collapseSecondary={false}` in a narrow card.

### Tool approvals

`approvals` attaches a confirmation to a tool call by its `toolCallId` without replacing the card that renders it, so an MCP call gets Allow/Deny with the same renderer. Each entry takes what `ToolApprovalFooter` understands — `reason`, `approveOptions`, `ruleSuggestion`, `matchedRule`, `requestedBy`, `onExplain`, `onApprove`, `onReject`, `onRejectWithFeedback`, `labels` — plus `isPending` while the call is still running. Once the host settles the request, replace the entry with `{ outcome: { decision: 'approved' | 'rejected', scope } }` and the footer gives way to a quiet settled line. An id with no call in the transcript is ignored, and dropping the entry removes the footer. `MessageList` rendered on its own takes the same map through `ToolApprovalsProvider`. The settled line names the scope the call was approved with: set `labels.toolApproval.scopes`, for example `{ session: 'for this session' }`, or it falls back to the label of the matching approve option and then to the scope itself.

### Presentation

`presentation` sets how the transcript lays out tool calls. `'cards'`, the default, keeps a card per call. `rowsPresentation` shows the flat transcript of a terminal client: a marker, the call and its answer under a gutter, with even spacing. `quietPresentation` turns MCP calls, thinking and any call `toolCatalog` describes (a local tool of the host included) into muted lines that open into their arguments and result; the line reads its outcome through `toolOutputs` and its opened arguments through `toolArgs` when a formatter returns a string, a failure included, and falls back to the kit summary on `null`; the thinking and the finished or running calls a turn makes before its answer fold into one line such as `Thought · used 2 tools · 26s`, and a call that waits for a decision in `approvals` stays outside that line with a frame and its buttons. Other tool parts keep their cards. Both presentations are values imported from the package root, so a host that does not import them does not ship their code.

### Tool catalog and formatters

`toolCatalog` takes the tool definitions of the connected MCP servers keyed by `mcp__<server>__<tool>`; the full part type and the bare tool name also match. Each entry is the `Tool` of the MCP specification (https://modelcontextprotocol.io/specification): `title`, `description`, `annotations`, `inputSchema` and `outputSchema`. A call then reads by the tool title instead of its name, its arguments by the order, titles and formats of `inputSchema` (a string argument stays a string), and its result strictly by the `CallToolResult`: `structuredContent` by `outputSchema` (an array is counted only when the schema declares one, dates are dates only by `format`), else no inline summary: a result of text alone shows only when the call is opened, as it is, never parsed as JSON (give it a summary with `toolOutputs`); image and audio blocks show as a preview and a player, `resource_link` and `resource` as file chips, `isError` as a failure. The result may arrive as the `CallToolResult` object or as its bare array of content blocks. `toolArgs` and `toolOutputs` format the arguments line and the result of a call. They are keyed like `toolRenderers`, by the full part type or a server-wide `tool-mcp__<server>__*`, and return `null` to keep the summary the kit builds. A formatter receives the part and a context with `state`, `summary` and `locale`, plus `args` and `schema` for arguments, or `output`, `result`, `schema` and `labels` for results. `result` is the `CallToolResult` and the recommended input; `output` keeps the value 0.3 gave: the text of the content, parsed when it holds JSON. `locale` formats numbers and dates; the runtime locale is the default.

### Labels

`labels` translates the whole chat. Its sections merge key by key with the English defaults: `messageList` (including `search`, `toolRuns`, `editMessage` and `planning`), `inputBar`, `welcome`, `errorMessage`, `turnSummary`, `toolApproval`, the tool sections `toolTitles`, `toolCall`, `toolCard`, `toolRow`, `mcpTool`, `bashTool`, `editTool`, `searchTool`, `todoTool`, `planTool`, `toolGroup`, `subagentTool` and `thinkingTool`, plus `durationUnits`, `errorTitle` and `placeholder`. `durationUnits` (`hours`, `minutes`, `seconds`, `milliseconds`) applies to every duration in the transcript: the turn summary, the working line, running calls and thinking. `messageList.toolRuns` holds the phrases of folded runs, such as `otherTools` and `thought`; `messageList.planning` is the row shown before the first token when `workingRow` is off. `inputBarProps.labels`, `emptyState.labels` and the `labels` of an approval request win over the matching section. A `MessageList` rendered on its own reads the same sections from `ChatLabelsProvider`.

### Working row and motion

`workingRow` shows a quiet line at the end of the transcript while the agent works between tool calls, `true` by default; pass a node, for example an `AgentStatus` with your own label and token count, to replace it. `toolActivity` shows how long a running call has been going and the progress its MCP server reports, `true` by default. `evenSpacing` puts one gap between every two blocks (prompt, answer text, tool call) instead of the tighter gaps around the prompt, `false` by default and always on with `rowsPresentation`. `animateAppearance` fades a newly arrived message or part in over 150ms, `true` by default; the transcript already on screen at mount never animates, and `prefers-reduced-motion` turns it off. `frameBatched` types the streaming answer out evenly — whole words, once per animation frame, about 140 characters a second and faster while the buffer is full, so a provider that sends large bursts still reads as a steady stream — `true` by default; a finished stream, a hidden tab and reduced motion commit the rest right away. Words released in the last moments fade in over 100ms, which is why the growing tail is split into a few `<span>` elements while it streams; `prefers-reduced-motion` turns the fade off. `tailGranularity` reveals the streaming tail by character (`'char'`, the default) or by finished line (`'line'`).

### Examples

#### Writing assistant card

```tsx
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
</Paper>
```

#### Basic

```tsx
<AgentChat
  messages={messages}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
/>
```

#### Empty centered

```tsx
<AgentChat
  messages={[]}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
  emptyStatePosition="center"
/>
```

#### Welcome empty state

```tsx
const actions = [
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
/>
```

#### With attachments

```tsx
<AgentChat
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
/>
```

#### Copy toolbar

```tsx
<AgentChat
  messages={messages}
  status="ready"
  onSend={() => {}}
  onStop={() => {}}
  showCopyToolbar
/>
```

#### Approving an MCP call

```tsx
const messages: ChatMessage[] = [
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
/>
```

#### Cards rows and quiet lines

```tsx
import { AgentChat, quietPresentation, rowsPresentation } from "@sinups/ai-kit";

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
</>
```

#### Catalog formatters and locale

```tsx
const catalog = {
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
/>
```

#### Translated chat

```tsx
const labels: Partial<AgentChatLabels> = {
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

<AgentChat {...chat} labels={labels} locale="de-DE" approvals={approvals} />
```

#### Working row and tool activity

```tsx
<AgentChat
  {...chat}
  status="streaming"
  toolActivity
  workingRow={<AgentStatus label="Querying postgres" startedAt={turnStartedAt} tokens={usage.tokens} />}
/>
```

#### Full-page chat

```tsx
<AgentChat
  messages={messages}
  status={status}
  onSend={handleSend}
  onStop={handleStop}
  contentWidth={760}
  collapseToolRuns
  alignComposer
  topFade
/>
```

#### Failed answer and retry

```tsx
const [error, setError] = useState<Error>();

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
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| messages (required) | `ChatMessage[]` |  | Transcript in order, oldest first; ids must be stable across renders |
| onSend (required) | `(message: { role: 'user'; content: string }) => void` |  | Called with the composer text when the user sends |
| status (required) | `ChatStatus` |  | State of the current turn; `submitted` and `streaming` keep the last assistant turn live |
| onStop (required) | `() => void` |  | Called by the Stop button while a turn runs |
| error | `Error` |  | Shown as an error card under the transcript |
| classNames | `Partial<ChatClassNames>` |  | Class names of the chat parts; see `ChatClassNames` |
| slots | `Partial<ChatSlots>` |  | Components that replace parts of the chat; see `ChatSlots` |
| toolRenderers | `Record<string, React.ComponentType<CustomToolRendererProps>>` |  | Renderers of tool parts keyed by part type, for example `{ "tool-Deploy": DeployCard }` |
| partRenderers | `PartRenderers` |  | Renderers of parts keyed by `part.type`, `text` and `reasoning` included; see `PartRenderers` |
| draft | `string` |  | Controlled composer text; the chat keeps its own draft when omitted |
| onDraftChange | `(draft: string) => void` |  | Called on every composer change, including clearing after send |
| sendScroll | `SendScroll` |  | Where the list scrolls when the user sends, `bottom` by default; see `SendScroll` |
| streamingCaret | `boolean` |  | Shows a caret after the growing text while streaming, `false` by default |
| assistantBreathingSpace | `boolean` |  | Keeps room under a growing answer so the list does not jitter in the first frames, `true` by default; the room is given while the answer is live and released when the turn is finished |
| stackFromBottom | `boolean` |  | Keeps a short transcript at the composer instead of the top of the feed, `false` by default |
| lazyTurns | `boolean \| number` |  | Skips layout and paint of finished turns outside the viewport, `false` by default; a number is the turn count it starts from, `true` means 50 |
| attachments | `{ onAttach?: () => void; images?: AttachedImage[]; files?: AttachedFile[]; onRemoveImage?: (id: string) => void; onRemoveFile?: (id: string) => void; onCancelFile?: (id: string) => void; onRetryFile?: (id: string) => void; blockSendWhileUploading?: boolean; onPaste?: (e: React.ClipboardEvent) => void; isDragOver?: boolean; }` |  | Attachment configuration |
| showCopyToolbar | `boolean` |  | Show copy toolbar on text turns, `true` by default |
| collapseToolRuns | `boolean \| CollapseToolRunsOptions` |  | Collapse runs of consecutive read and search tool calls into one summary row, `false` by default |
| messageActions | `MessageListActions` |  | Message actions under messages: edit, retry, rewind, branch and feedback; plain copy toolbar when omitted |
| onRetry | `() => void` |  | Adds a retry button to error cards, including the card rendered for `error` |
| onToolAction | `ToolActionHandler` |  | Receives actions reported by custom tool renderers through `onAction` |
| approvals | `ToolApprovals` |  | Approval requests keyed by `toolCallId`. The approve/reject footer is rendered under the card of that call whatever renders it, so an MCP call can ask for confirmation without replacing its renderer. An entry with an `outcome` shows a quiet settled line instead; an id with no call in the transcript is ignored. |
| labels | `Partial<AgentChatLabels>` |  | Every label of the chat, grouped by the component that shows it: `messageList` (with `search` and `toolRuns`), `inputBar`, `errorMessage`, `turnSummary`, `toolApproval`, `welcome`, the tool sections `toolTitles`, `toolCall`, `toolCard`, `toolRow`, `mcpTool`, `bashTool`, `editTool`, `diffView`, `searchTool`, `todoTool`, `planTool`, `toolGroup`, `subagentTool`, `thinkingTool`, `durationUnits`, plus `errorTitle` and `placeholder`. Sections are partial and merge key by key with the English defaults; `inputBarProps.labels`, `emptyState.labels` and the `labels` of an approval request win over the matching section. |
| inputBarProps | `Omit< Partial<InputBarProps>, 'onSend' \| 'status' \| 'onStop' \| 'value' \| 'onChange' >` |  | Extra props for the composer: `completions`, `leftActions`, `rightActions`, `placeholder`, `onQueue`, `queuedMessages`, `onRemoveQueued`, `labels` and the rest of `InputBarProps`. `AgentChat` owns `onSend`, `status`, `onStop`, the draft value and the question bar; `attachments` and `suggestions` take precedence over the same fields here. |
| statusBar | `React.ReactNode` |  | Content above the composer aligned with the message column, for example `AgentStatus` |
| withSearch | `boolean` | `false` | Adds the conversation search, opened with Mod+F anywhere inside the chat, including the composer, `false` by default |
| stickyPrompt | `boolean` |  | Pins the prompt of the answer being read to the top while scrolling a long answer |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter for code blocks in answers; plain code blocks when omitted |
| longMessageThreshold | `LongTextThreshold \| boolean` |  | Collapses long user messages to head and tail; `true` uses `{ chars: 2000, lines: 30 }`, `false` by default |
| contentWidth | `number \| string` |  | Max width of the message column and composer: a number in px or any CSS width, `420px` by default. Pass `'100%'` or `960` for a full-page chat |
| initialScrollBehavior | `'bottom' \| 'top'` |  | Where to position the scroll container on initial mount, `'bottom'` by default |
| enableImagePreview | `boolean` |  | Opens an attached image in a fullscreen lightbox on click, `true` by default |
| suggestions | `InputSuggestions` |  | Suggestion pills above the composer; an array of items, or `{ items, className, itemClassName }` |
| emptyStatePosition | `'default' \| 'center'` | `'default'` | `center` puts an empty chat and its composer in the middle of the surface when `emptyState` is omitted, `'default'` by default |
| emptyState | `AgentChatEmptyState` |  | Greeting of an empty chat; `layout` is `welcome` by default, `center` needs `layout: 'center'` or `emptyStatePosition="center"` |
| emptyStateWidth | `number \| string` |  | Width of the centered empty state and its composer: a number in px or any CSS width; `600px` with `emptyState`, the message column width otherwise |
| hideSuggestionsWhenNotEmpty | `boolean` | `false` | Shows composer suggestions only while the chat has no messages |
| alignComposer | `boolean` | `false` | Lines the composer and status bar up with the text edge of the message column, `false` by default |
| topFade | `boolean` |  | Fades the top edge of the message list once it is scrolled, `false` by default |
| wrapLines | `boolean` |  | Wraps long lines in code blocks and diffs instead of scrolling them sideways, for narrow layouts, `false` by default |
| responsiveTables | `boolean` |  | Shows answer tables with too many columns for the width as one card per row, `false` by default |
| frameBatched | `boolean` | `true` | Commits the streaming answer at most once per animation frame, `true` by default. A finished stream, a hidden tab and `prefers-reduced-motion` commit right away. |
| tailGranularity | `MarkdownTailGranularity` |  | Reveals the growing tail of the streaming answer by character (`'char'`, the default) or by finished line (`'line'`) |
| animateAppearance | `boolean` | `true` | Fades a newly arrived message or part in over 150ms with a few pixels of travel, `true` by default. The transcript already on screen at mount never animates, and `prefers-reduced-motion` turns the animation off. |
| toolCallLookups | `ToolCallLookups` |  | Transcript lookups behind the visible state of a tool call: queued, waiting for permission, refused, already answered. Built from `messages` when omitted, see `createToolCallLookups`. |
| workingRow | `React.ReactNode \| boolean` | `true` | Quiet line at the end of the transcript while the agent works between tool calls, `true` by default. A node replaces the kit row, for example an `AgentStatus` of the host carrying its own label and token count. |
| toolActivity | `boolean` | `true` | Shows how long a running tool call has been going and the progress its MCP server reports, `true` by default. |
| presentation | `'cards' \| TranscriptPresentation` |  | How the transcript is laid out: `cards` (the default) keeps the tool cards; `rowsPresentation` shows the flat transcript of a terminal client — a marker, the call and its answer under a gutter; `quietPresentation` folds MCP calls into quiet lines that open into their details. Both are passed as values so they only reach the bundle of a host that uses them. |
| toolOutputs | `ToolOutputFormatters` |  | Result formatters by part type, keyed as `toolRenderers`: `tool-Read`, `tool-mcp__tracker__task_list` or a server-wide `tool-mcp__tracker__*`. A formatter that returns `null` leaves the readable summary the kit builds. |
| toolCatalog | `ToolCatalog` |  | Tool definitions of the connected MCP servers keyed by `mcp__<server>__<tool>`: a call then reads by the tool `title` instead of its name, and its arguments and result as a short summary. |
| toolArgs | `ToolArgsFormatters` |  | Argument formatters by part type, keyed as `toolOutputs`; `null` keeps the kit summary |
| evenSpacing | `boolean` |  | One vertical gap between every two blocks of the transcript — prompt, answer text, tool call — instead of the tighter gaps around the prompt, `false` by default. Always on in `rows`. |
| locale | `string` |  | Locale of numbers and dates in tool arguments and results, the locale of the runtime by default |
| emptySuggestionsPlacement | `'input' \| 'empty' \| 'both'` | `'input'` | Where `suggestions` show while the chat is empty: above the composer (`input`), inside a centered empty state (`empty`) or both, `'input'` by default |
| emptySuggestionsPosition | `'top' \| 'bottom'` |  | Deprecated. Suggestions are always rendered above the composer; `bottom` is treated as `top`. |
| questionTool | `{ submitLabel?: string; skipLabel?: string; allowSkip?: boolean; onAnswer?: (payload: { toolCallId?: string; question: QuestionConfig; answer: QuestionAnswer; }) => void; }` |  | Question bar above the composer for the last unanswered `tool-Question` part: button labels, `allowSkip`, and `onAnswer` with the call id, the question and the answer (`{ kind: 'skip' }` when skipped) |
| className | `string` |  | Class name of the root element |
| style | `React.CSSProperties` |  | Inline style of the root element |

### Keyboard

- Mod / F: With `withSearch`: opens the transcript search bar and focuses its input
- ArrowDown / ArrowUp: In the welcome screen: moves between the starter actions, wrapping at the ends
- Home / End: In the welcome screen: jumps to the first or the last starter action
- Enter / Space: On a starter action: puts its text in the composer and focuses it

### Accessibility

- The transcript is a `log` with `aria-busy` while an answer streams; the end of an answer is announced once through a polite hidden status (`answerReady`, `answerFailed`, `answerStopped`)
- The stop button marks the turn as stopped, so a cancelled answer is announced as stopped instead of finished
- Welcome actions sit in a `role="group"` named by `labels.welcome.actions`; the empty-state title is an `h2`
- `error` is rendered as an error card titled `labels.errorTitle`, so the failure is stated in text, not only by color

### Motion

- `animateAppearance` fades a newly arrived message or part in over 150 ms; the transcript on screen at mount never animates
- `frameBatched` types the streaming answer out in whole words once per frame, and the newest words fade in over 100 ms
- Welcome actions fade their background over 120 ms, on the kit curve in the Modern look
- With `prefers-reduced-motion` the fade-ins are off and buffered text is committed at once

### Responsive behavior

- Fills its container; `contentWidth` sets the transcript and composer column, for example `760` or `'100%'`
- The welcome layout lifts the greeting less in containers narrower than 600px, keeping it close to the composer
- `alignComposer` puts the composer edges on the text edges of the transcript at any width and follows its scrollbar; without it the composer keeps its own 12px inset, 4px off the messages in a narrow container. Full-page chats, side panels and widgets set it
- `error` renders an error card with `labels.errorTitle` under the last message; with `onRetry` the card gets a retry button, and the composer stays usable
- Welcome starter actions are 36px tall, 40px on touch screens in both looks
- In the Modern look the welcome avatar is one flat 42px rounded tile with a 4% fill, as in the empty state; starter actions use the control radius, a 3% hover and 16px muted icons, the focus ring takes the kit focus color and a text badge is an accent tint
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `messages`, `status`, `onSend` and `onStop` straight from `useChat()`; messages use the AI SDK v5 `UIMessage` shape
- Pass request failures through `error` – the chat appends the error card itself, so don't push an error message into `messages` as well
- An unanswered `tool-Question` part after the last user message docks in the composer; answers arrive in `questionTool.onAnswer` with its `toolCallId`
- Create `toolRenderers` and `partRenderers` once (module scope or `useMemo`); a new object on every render re-renders finished messages
