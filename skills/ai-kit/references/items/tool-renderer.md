# ToolRenderer

Render one tool part (AI SDK v5 shape: `{ type, toolCallId, state, input, output }`, plus optional timing: `startedAt` and `finishedAt` as ms since epoch or a `Date`, or `durationMs`) with the matching card: `tool-Bash` → BashTool, `tool-Edit` and `tool-Write` → EditTool, `tool-Grep`, `tool-Glob` and `tool-WebSearch` → SearchTool, `tool-TodoWrite` → TodoTool, `tool-PlanWrite` → PlanTool, `tool-Question` → QuestionTool, `tool-Task` and `tool-Agent` → ToolGroup with `nestedTools`, `tool-Thinking` → ThinkingTool, `tool-mcp__<server>__<tool>` → McpTool.

- Page: https://sinups.github.io/ai-kit/docs/tool-renderer
- Group: Tools
- Import: `import { ToolRenderer } from "@sinups/ai-kit";`

### When to use

- Rendering every tool part of an assistant message with one component, without a `switch` over tool names in the app
- Mixing built-in cards (`tool-Bash`, `tool-Edit`, `tool-mcp__…`) with your own renderers for product-specific tools
- Transcripts where calls can be queued, waiting for permission, interrupted or settled by a later message

### When not to use

- You already know the tool and want its props – render `BashTool`, `EditTool`, `McpTool` and the rest directly
- Several nested calls that should read as one step – use `ToolGroup`
- A permission prompt before a call starts – use `ToolApprovalCard`

### Usage

```tsx
import { ToolRenderer, type CustomToolRendererProps, type ToolPart } from "@sinups/ai-kit";

function DeployCard({ input, status, onAction }: CustomToolRendererProps) {
  return (
    <button type="button" onClick={() => onAction?.("approve", input)}>
      Deploy · {status}
    </button>
  );
}

export function Example({ part, chatStatus }: { part: ToolPart; chatStatus: string }) {
  return (
    <ToolRenderer
      part={part}
      chatStatus={chatStatus}
      toolRenderers={{ "tool-Deploy": DeployCard }}
      onToolAction={(toolCallId, action, payload) => console.log(toolCallId, action, payload)}
    />
  );
}
```

### Notes

Render one tool part (AI SDK v5 shape: `{ type, toolCallId, state, input, output }`, plus optional timing: `startedAt` and `finishedAt` as ms since epoch or a `Date`, or `durationMs`) with the matching card: `tool-Bash` → BashTool, `tool-Edit` and `tool-Write` → EditTool, `tool-Grep`, `tool-Glob` and `tool-WebSearch` → SearchTool, `tool-TodoWrite` → TodoTool, `tool-PlanWrite` → PlanTool, `tool-Question` → QuestionTool, `tool-Task` and `tool-Agent` → ToolGroup with `nestedTools`, `tool-Thinking` → ThinkingTool, `tool-mcp__<server>__<tool>` → McpTool. Types listed in `toolRegistry` render as GenericTool with a title, and anything else as a generic row with the tool name. `dynamic-tool` parts are routed by their `toolName`. Entries in `toolRenderers` are keyed by the full part type (`tool-Bash`, `tool-mcp__git__search`) and take precedence over built-in cards; a bare name only matches `mcp__user-tools__<name>`. They receive `name`, `input`, `output` (unwrapped for MCP), `status` (`streaming`, `pending`, `success`, `error`), `part` and `onAction`, which reports to `onToolAction`. Pass `chatStatus` so a tool without output is shown as pending while the chat streams and as finished after it stops. MessageList uses ToolRenderer for every tool part, so in a chat you usually pass `toolRenderers` to AgentChat instead. The card parts are also exported for custom layouts: `BashToolTerminalCard`, `EditToolDiffCard`, `SearchGroupRich`, `ThinkingCollapsed` and `GenericToolRow`.

### Examples

#### Built-in cards

```tsx
{parts.map((part) => (
  <ToolRenderer key={part.toolCallId} part={part} chatStatus="streaming" />
))}
```

#### Finished calls with timing

```tsx
<ToolRenderer
  part={{
    type: "tool-mcp__crm__search_deals",
    toolCallId: "deals-1",
    state: "output-available",
    input: { stage: "open" },
    output: { content: [{ type: "text", text: "12 open deals" }] },
    startedAt: call.startedAt,
    finishedAt: call.finishedAt,
  }}
/>
<ToolRenderer
  part={{
    type: "tool-fetch_page",
    toolCallId: "fetch-1",
    state: "output-available",
    input: { url: "https://example.com/pricing" },
    durationMs: 2_300,
  }}
/>
```

#### Custom renderer

```tsx
<ToolRenderer
  part={deployPart}
  chatStatus="streaming"
  toolRenderers={{ "tool-Deploy": DeployCard }}
  onToolAction={(toolCallId, action, payload) => handle(toolCallId, action, payload)}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| nestedTools | `ToolPart[]` |  | Tool parts nested under this part, passed to `ToolGroup` for `tool-Task` / `tool-Agent` |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| toolRenderers | `Record<string, React.ComponentType<CustomToolRendererProps>>` |  | Custom renderers keyed by part type (`tool-Bash`, `tool-mcp__git__search`), which take precedence over the built-in card, or by `<name>` for `mcp__user-tools__<name>` |
| onToolAction | `ToolActionHandler` |  | Receives actions reported by custom renderers through `onAction` |
| wrapLines | `boolean` |  | Wraps long lines in diffs instead of scrolling them sideways |
| lookups | `ToolCallLookups` |  | Transcript lookups behind the visible state of the call, see `createToolCallLookups` |
| showActivity | `boolean` | `false` | Shows how long a running call has been going and the progress its server reports, `false` by default |
| labels | `Partial<ToolCallStateLabels>` |  | Overrides of the default English labels of the derived states |
| onRenderError | `(error: unknown, part: ToolPart) => void` |  | Called when a card throws and degrades to the generic row |

### Keyboard

- Tab: Moves through the controls of the card it picked – the row toggle, Show all, copy and the approval buttons; a plain one-line row takes no focus
- Enter / Space: Opens or closes an expandable row and presses the focused button

### Accessibility

- Adds no markup of its own – roles, labels and keyboard behavior come from the card it picks
- Queued and waiting calls render as a dimmed row whose text names the state (`labels.queued`, `labels.awaitingPermission`), not only a color
- A card that throws is replaced by a row with `labels.renderError`, so the transcript keeps a readable line instead of a gap

### Motion

- No motion of its own – the shimmer, spinners and disclosures belong to the card it renders

### Responsive behavior

- Fills the chat column; width and truncation follow the chosen card
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass each tool part from `message.parts` as `part` in AI SDK v5 shape; `dynamic-tool` parts are routed as `tool-${toolName}` and string input is parsed as partial JSON
- Pass `chatStatus` from `useChat()` and `lookups` from `createToolCallLookups(messages)` so stopped, queued and settled-elsewhere calls show the right state
- Keys of `toolRenderers` are part types (`tool-Deploy`) or, for `mcp__user-tools__<name>`, the bare `<name>`; a custom renderer gets `input`, `output`, `result` (MCP `CallToolResult`), `status` and `onAction`, which reaches `onToolAction(toolCallId, action, payload)`
- `tool-Task` and `tool-Agent` become a `ToolGroup` – pass their children as `nestedTools`, not as separate parts
- The built-in `tool-Bash` card shows plain output without ANSI colors; for colors and the exit code register `"tool-Bash": ({ part }) => <BashTool part={part} formatOutput withOutputMeta />` in `toolRenderers`
- The `tool-Grep` and `tool-Glob` rows count `output.numFiles`, or the length of `output.filenames` when `numFiles` is missing; with neither they read `No matches` / `No files found`. One file reads `Grepped 1 file` / `Found 1 file` (`labels.toolTitles.greppedOne`, `foundOneFile`); a host that overrides only the plural gets its plural for one file too. The row shows the pattern after the label and opens into the list of `output.filenames`
- Modern turns every one-line call (registry tools, MCP tools, unknown tools) into a 44px card with a 16px icon, 14px inline padding and a status mark at the end of the row, so it lines up with the Bash and Edit cards. Default keeps plain rows. Pass `showActivity` to show the running time
- Put the timing of each call on the part: `startedAt` when the call starts and `finishedAt` when it ends (ms since epoch or a `Date`), or `durationMs` once it is known. Modern shows the time of a finished generic or MCP call after the check (`1.5s`, `700ms`, formatted by `formatToolDuration`: tenths under 10s, `formatDuration` otherwise); Default does not show it. `durationMs` wins over `finishedAt - startedAt`; without either the row falls back to `output.totalDurationMs`, `output.duration`, `output.duration_ms` and `callProviderMetadata.custom`, and `getToolPartDuration(part)` returns the same number for your own layout
- The gap between calls belongs to the list that renders them: `MessageList` sets it in a transcript; in your own list use 8px in Modern to match the tool-call stack
