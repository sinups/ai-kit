# MessageList

MessageList renders the full agent transcript: user and assistant turns, tool calls, thinking, and markdown - with streaming updates and smooth auto-scroll.

- Page: https://sinups.github.io/ai-kit/docs/message-list
- Group: Chat
- Import: `import { MessageList } from "@sinups/ai-kit";`

### When to use

- The transcript alone, when the composer is custom or lives elsewhere
- Read-only views of stored conversations, such as a session preview or a shared link

### When not to use

- A complete chat with a composer – use `AgentChat`
- One user bubble – use `UserMessage`
- One block of answer text – use `Markdown`

### Usage

```tsx
import { MessageList } from "@sinups/ai-kit";
import type { ChatMessage } from "@sinups/ai-kit";

const messages: ChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    parts: [{ type: "text", text: "Share the latest status." }],
    createdAt: new Date(),
  },
  {
    id: "msg-2",
    role: "assistant",
    parts: [{ type: "text", text: "All systems are green." }],
  },
];

export function Example() {
  return <MessageList messages={messages} status="ready" />;
}
```

### Notes

Render the full transcript from ChatMessage[]. Use showCopyToolbar for user/assistant text copy, className for container sizing, and slots/classNames/toolRenderers for custom rendering. contentWidth sets the column width: keep the 420px default in a side widget, pass 720 or "100%" in a full-page chat. collapseToolRuns folds three or more consecutive read and search calls into one summary row, and a compaction part renders a CompactBoundary divider.

### Presentation and tool context

A `file` part renders on both sides without a renderer: a picture from the person as a thumbnail in the bubble, a picture that came with an answer — from the agent or from a person writing beside it — as an image that opens fullscreen, and anything else as a file chip. `labels.answerFile` names the picture of an answer for screen readers, `enableImagePreview={false}` leaves the pictures unclickable, and `partRenderers={{ file: … }}` or `createMediaPartRenderers()` takes the part over entirely. `MessageList` takes the same transcript props as `AgentChat`: `presentation` (`'cards'`, `rowsPresentation` or `quietPresentation`), `toolCatalog`, `toolArgs`, `toolOutputs`, `locale`, `evenSpacing`, `workingRow`, `toolActivity`, `animateAppearance`, `frameBatched` and `withSearch`. The defaults differ: `AgentChat` turns on `frameBatched`, `animateAppearance`, `workingRow` and `toolActivity`, while a standalone `MessageList` keeps all four off until you pass `true`. Its own `labels` cover the list: `working`, `planning`, `search`, `toolRuns`, `editMessage` (the inline composer of `messageActions.onEdit`) and the message toolbar. The rows inside a standalone list read their labels from `ChatLabelsProvider` and their approvals from `ToolApprovalsProvider`; `AgentChat` sets up both from its `labels` and `approvals`.

### Custom parts, scrolling and screen readers

`partRenderers` renders part types the list does not know, keyed by `part.type`; each renderer gets `part`, `messageId`, `index` and `chatStatus`, and a part without one stays hidden. `text` and `reasoning` can be overridden as well: `partRenderers.text` replaces the Markdown of an answer, and `reasoning`, hidden by default, shows through its renderer; planning, the working row and copying still read the `text` parts. Create the object once, outside the component or with `useMemo`: a new object on every render re-renders finished messages, and the list warns about it in development. `sendScroll="prompt-top"` puts a sent question at the top and grows the answer under it; `sendScroll="prompt-top-hold"` also keeps the list still while the answer grows and follows it again only after the user scrolls to the bottom (wheel, touch, keyboard, scrollbar) or presses the new messages button, which shows once the answer reaches below the viewport; `streamingCaret` shows a caret after the growing text, and `lazyTurns` (a turn count, `true` means 50) skips layout and paint of finished turns out of view with `content-visibility`. All three are off by default in `MessageList` and `AgentChat`. The list is a `log` with `aria-busy` while an answer streams; `labels.answerReady`, `labels.answerFailed` or, after `stopped`, `labels.answerStopped` is announced once when it ends; `AgentChat` sets `stopped` from its stop button. `messageActions.actions` adds host buttons to the toolbar of each message, usually `MessageActionButton`.

### Examples

#### Presentations

```tsx
import {
  ChatLabelsProvider,
  MessageList,
  ToolApprovalsProvider,
  quietPresentation,
} from "@sinups/ai-kit";

<ChatLabelsProvider labels={{ durationUnits: { seconds: " s" } }}>
  <ToolApprovalsProvider approvals={approvals}>
    <MessageList
      messages={messages}
      status={status}
      presentation={quietPresentation}
      toolCatalog={catalog}
      evenSpacing
    />
  </ToolApprovalsProvider>
</ChatLabelsProvider>
```

#### Basic transcript

```tsx
const messages: ChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    parts: [{ type: "text", text: "Share the latest status." }],
  },
  {
    id: "msg-2",
    role: "assistant",
    parts: [{ type: "text", text: "All systems are green." }],
  },
  {
    id: "msg-3",
    role: "user",
    parts: [{ type: "text", text: "Any regressions from last deploy?" }],
  },
  {
    id: "msg-4",
    role: "assistant",
    parts: [{ type: "text", text: "No new errors in the last 24 hours." }],
  },
  {
    id: "msg-5",
    role: "user",
    parts: [{ type: "text", text: "Summarize open tickets." }],
  },
  {
    id: "msg-6",
    role: "assistant",
    parts: [
      {
        type: "text",
        text: "3 open: billing follow-up, onboarding issue, and API timeout investigation.",
      },
    ],
  },
];

<MessageList messages={messages} status="ready" />
```

#### With timestamps

```tsx
const messages: ChatMessage[] = [
  {
    id: "msg-1",
    role: "user",
    parts: [{ type: "text", text: "Can you summarize this?" }],
    createdAt: new Date(),
  },
  {
    id: "msg-2",
    role: "assistant",
    parts: [{ type: "text", text: "Here is the summary." }],
  },
];

<MessageList messages={messages} status="ready" />
```

#### Collapsed tool runs

```tsx
<MessageList
  messages={messages}
  status="ready"
  collapseToolRuns
  contentWidth={720}
/>
```

#### Compacted history

```tsx
const messages: ChatMessage[] = [
  {
    id: "cmp-s1",
    role: "system",
    parts: [
      {
        type: "compaction",
        tokensBefore: 182_400,
        tokensAfter: 12_300,
        summary: "- Migrated the upload client\n- Tests for backoff are green",
      },
    ],
  },
  { id: "cmp-u1", role: "user", parts: [{ type: "text", text: "Keep 5 attempts and ship it." }] },
];

<MessageList messages={messages} status="ready" contentWidth={720} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| messages (required) | `ChatMessage[]` |  | Transcript in order, oldest first; ids must be stable across renders |
| status (required) | `ChatStatus` |  | State of the current turn; `submitted` and `streaming` keep the last assistant turn live |
| className | `string` |  | Class name added to the scroll root |
| style | `React.CSSProperties` |  | Inline style of the scroll root |
| contentWidth | `ContentWidth` |  | Max width of the message column: a number in px or any CSS width, `420px` by default. Pass `'100%'` for a full-width chat |
| showCopyToolbar | `boolean` | `true` | Shows the copy toolbar under finished text turns, `true` by default |
| suppressQuestionTool | `boolean` | `false` | Hides every `tool-Question` part. Prefer `suppressQuestionToolCallId`. |
| suppressQuestionToolCallId | `string` |  | Hides only the `tool-Question` part with this `toolCallId` (e.g. the one shown in the input bar) |
| initialScrollBehavior | `'bottom' \| 'top'` | `'bottom'` | Where to position the scroll container on initial mount. - "bottom" (default): classic chat behavior, pinned to the latest message. - "top": start from the top of the conversation, useful for static demos or read-only transcripts where the user should read top-to-bottom. |
| enableImagePreview | `boolean` | `true` | Opens an attached image of a user message in a fullscreen lightbox on click, `true` by default |
| collapseToolRuns | `boolean \| CollapseToolRunsOptions` |  | Collapses runs of consecutive read and search tool calls in an assistant message into one summary row, for example `Read 3 files, searched 2 patterns`, `false` by default. Does not apply to the rows presentation, where every call keeps its own row. |
| messageActions | `MessageListActions` |  | Turns on message actions: edit and rewind for user messages, retry, feedback and branch for assistant turns. Each action appears only when its callback is set; without this prop the plain copy toolbar is rendered. |
| commands | `SlashCommandInfo[]` |  | Known slash commands; a user message that starts with one of them is shown as a command chip |
| slots | `{ UserMessage?: React.ComponentType<{ message: ChatMessage; className?: string; enableImagePreview?: boolean; commands?: SlashCommandInfo[]; longMessageThreshold?: LongTextThreshold \| boolean; }>; ToolRenderer?: React.ComponentType<ToolRendererSlotProps>; }` |  | Replaces the user message or the tool renderer with your component |
| classNames | `{ userMessage?: string; }` |  | Class names added to inner parts |
| toolRenderers | `Record<string, React.ComponentType<CustomToolRendererProps>>` |  | Renderers of tool parts keyed by part type, for example `{ "tool-Deploy": DeployCard }`; see `CustomToolRendererProps` |
| partRenderers | `PartRenderers` |  | Renderers of part types the list does not know, keyed by `part.type`; parts without one stay hidden. `text` replaces the Markdown of an answer, and `reasoning`, hidden by default, shows through its renderer; planning, the working row and copying still read the `text` parts. |
| sendScroll | `SendScroll` | `'bottom'` | Where the list scrolls when the user sends, `bottom` by default; `prompt-top` puts the question at the top and grows the answer under it; `prompt-top-hold` also keeps the list still while the answer grows, until the user scrolls to the bottom or presses the new messages button |
| streamingCaret | `boolean` | `false` | Shows a caret after the growing text while streaming, `false` by default |
| assistantBreathingSpace | `boolean` | `true` | Keeps room under a growing answer so the list does not jitter in the first frames, `true` by default; the room is given while the answer is live and released when the turn is finished |
| stackFromBottom | `boolean` | `false` | Keeps a short transcript at the composer instead of the top of the feed, `false` by default |
| lazyTurns | `boolean \| number` | `false` | Skips layout and paint of finished turns outside the viewport, `false` by default; a number is the turn count it starts from, `true` means 50 |
| stopped | `boolean` | `false` | The user stopped the latest answer, so its end is announced as `labels.answerStopped`; `AgentChat` sets it from its stop button |
| onToolAction | `ToolActionHandler` |  | Receives actions reported by custom tool renderers through `onAction` |
| toolCallLookups | `ToolCallLookups` |  | Transcript lookups behind the visible state of a tool call: queued, waiting for permission, refused, already answered. Built from `messages` when omitted, see `createToolCallLookups`. |
| workingRow | `React.ReactNode \| boolean` | `false` | Quiet line at the end of the transcript while the agent works between tool calls, `false` by default. `true` renders the kit row: `labels.working` with the time since the last event; a node replaces it, for example an `AgentStatus` of the host carrying its own label and token count. |
| toolActivity | `boolean` | `false` | Shows how long a running tool call has been going and the progress its MCP server reports, `false` by default. The time comes from the host when the call carries a start time and from the kit otherwise. |
| presentation | `'cards' \| TranscriptPresentation` | `'cards'` | How the transcript is laid out: `cards` (the default) keeps the tool cards; `rowsPresentation` shows the flat transcript of a terminal client — a marker, the call and its answer under a gutter; `quietPresentation` folds MCP calls into quiet lines that open into their details. Both are passed as values so they only reach the bundle of a host that uses them. |
| toolOutputs | `ToolOutputFormatters` |  | Result formatters by part type, keyed as `toolRenderers`: `tool-Read`, `tool-mcp__tracker__task_list` or a server-wide `tool-mcp__tracker__*`. A formatter that returns `null` leaves the readable summary the kit builds. |
| toolCatalog | `ToolCatalog` |  | Tool definitions of the connected MCP servers keyed by `mcp__<server>__<tool>`: a call then reads by the tool `title` instead of its name, and its arguments and result as a short summary. |
| toolArgs | `ToolArgsFormatters` |  | Argument formatters by part type, keyed as `toolOutputs`; `null` keeps the kit summary |
| evenSpacing | `boolean` | `false` | One vertical gap between every two blocks of the transcript — prompt, answer text, tool call — instead of the tighter gaps around the prompt, `false` by default. Always on in `rows`. |
| locale | `string` |  | Locale of numbers and dates in tool arguments and results, the locale of the runtime by default |
| onRetry | `() => void` |  | Adds a retry button to error parts |
| withSearch | `boolean` | `false` | Adds the conversation search, opened with Mod+F while focus is inside the list, `false` by default |
| searchOpened | `boolean` |  | Controlled open state of the search |
| onSearchOpenedChange | `(opened: boolean) => void` |  | Called when the search opens or closes |
| stickyPrompt | `boolean` | `false` | Pins the prompt of the answer being read to the top while scrolling a long answer |
| longMessageThreshold | `LongTextThreshold \| boolean` |  | Collapses long user messages to head and tail; `true` uses `{ chars: 2000, lines: 30 }`, `false` by default |
| topFade | `boolean` | `false` | Fades the top edge of the list once it is scrolled, so content does not end abruptly under a header |
| wrapLines | `boolean` |  | Wraps long lines in code blocks and diffs instead of scrolling them sideways, for narrow layouts, `false` by default |
| responsiveTables | `boolean` |  | Shows answer tables with too many columns for the width as one card per row, `false` by default |
| frameBatched | `boolean` |  | Commits the streaming answer at most once per animation frame, `false` by default. A finished stream, a hidden tab and `prefers-reduced-motion` commit right away. |
| tailGranularity | `MarkdownTailGranularity` |  | Reveals the growing tail of the streaming answer by character (`'char'`, the default) or by finished line (`'line'`) |
| animateAppearance | `boolean` | `false` | Fades a newly arrived message or part in over 150ms with a few pixels of travel, `false` by default. The transcript already on screen at mount never animates, and `prefers-reduced-motion` turns the animation off. |
| onScrollbarWidthChange | `(width: number) => void` |  | Called with the width in px of the vertical scrollbar whenever it appears, disappears or resizes |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter for code blocks in answers and compaction summaries; plain code blocks when omitted |
| labels | `Partial<MessageListLabels>` |  | Overrides of the default English labels |

### Keyboard

- Mod / F: With `withSearch` and focus inside the list: opens the search bar
- Enter: In the search bar: next match
- Shift / Enter: In the search bar: previous match
- Escape: In the search bar: closes it and returns focus to the list

### Accessibility

- The list is a `log` with `aria-live="off"` and `aria-busy` while streaming, so tokens are not read one by one
- When an answer ends, one polite hidden status reads `labels.answerReady`, `answerFailed` or, after `stopped`, `answerStopped`
- The copy toolbar under a message is a `toolbar` named by `labels.messageActions`
- The copy button is in the Tab order: the toolbar shows while focus is inside it, so a keyboard user can copy an answer without hovering

### Motion

- `animateAppearance` fades new messages and parts in over 150 ms; the transcript present at mount does not animate
- `frameBatched` releases streamed text in whole words once per frame
- Both are off in a standalone `MessageList` until you pass `true`; with `prefers-reduced-motion` the fade is off and text commits at once
- The copy button scales to 0.97 when pressed, over 150 ms on the kit curve; with `prefers-reduced-motion` it only fades

### Responsive behavior

- `contentWidth` sets the column: the 420px default suits a side widget, `720` or `'100%'` a full page
- `lazyTurns` skips layout and paint of finished turns out of view in long transcripts
- The answer starts 36px under its question whether or not the question has a toolbar row (`--ae-message-list-prompt-room`); the last message ends 36px above the composer (`--ae-message-list-end-space`), and while more of the transcript is below, the bottom edge fades out over 24px (`--ae-message-list-end-fade-size`) instead of cutting lines at the composer
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Standalone, wrap it in `ChatLabelsProvider` and `ToolApprovalsProvider` if rows need translated labels or approvals – `AgentChat` does this for you
- Pass `stopped` after the user cancels so the end is announced correctly
- Keep message ids stable across renders; finished messages are memoized by id
- Unknown part types stay hidden until a `partRenderers` entry for that `type` exists
