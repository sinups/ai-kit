# ToolGroup

ToolGroup compacts a sequence of tool calls (reads, edits, bashes) into a single collapsible row so the chat stays scannable during long runs.

- Page: https://sinups.github.io/ai-kit/docs/tool-group
- Group: Tools
- Import: `import { ToolGroup } from "@sinups/ai-kit";`

### When to use

- One agent step that runs several tools – a task, a sub-agent or a plan step – and should read as a single line in the transcript
- Streaming runs where nested tools arrive one by one and the transcript must not jump while they do
- Turns where people care about the outcome first and open the details only when something looks off

### When not to use

- A single tool call – render it with its own tool component (`BashTool`, `EditTool`, `SearchTool`) or `GenericTool`
- Reasoning without tool calls – use `ThinkingTool`
- A tree of agents that start other agents – use `AgentTree`

### Usage

```tsx
import { ToolGroup } from "@sinups/ai-kit";

const part = {
  type: "tool-Task",
  toolCallId: "task-1",
  state: "output-available",
  input: { description: "Collect previews", subagent_type: "explore" },
  output: { totalDurationMs: 6200 },
};

const nestedTools = [
  { type: "tool-Bash", state: "output-available", input: { command: "pnpm lint" } },
  {
    type: "tool-Grep",
    state: "output-available",
    input: { pattern: "InputBar" },
    output: { numFiles: 2, filenames: ["src/input/InputBar.tsx", "src/chat/AgentChat.tsx"] },
  },
  { type: "tool-Read", state: "output-available", input: { file_path: "/package/src/input/InputBar.tsx" } },
];

export function Example() {
  return (
    <ToolGroup
      part={part}
      nestedTools={nestedTools}
      completeLabel="Task completed"
      shimmerLabel="Running task"
      interruptedLabel="Task interrupted"
    />
  );
}
```

### Notes

Summarize a task or sub-agent run as one row: the label, a count of what ran (`1 file, 1 search, and 1 command`; MCP and custom calls add `2 other tools`, or `2 tools` when they are the only kind) and the elapsed time. The row opens into the nested calls. While the group runs it opens by itself after 60ms (unless `defaultOpen={false}` or the person toggled it), reveals one nested row every 450ms, counts files, searches, commands and other calls as they appear, and past four rows holds the list at `maxVisibleTools` rows with a fade at the top; when the run ends it closes. A nested call without a registry entry (an MCP tool, your own tool) is listed by its readable name (`List Issues`, `Deploy`) with a generic tool icon instead of being dropped. In Modern every nested call is its own card – 44px, 16px icon as in `ToolCallCard`, hairline shadow, 8px apart – the same stack as `ToolCallGroup`; in Default they are plain rows.

### Examples

#### Completed with tools

```tsx
<ToolGroup
  part={taskCompletedPart}
  nestedTools={nestedToolGroupTools}
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
/>
```

#### Streaming demo

```tsx
<ToolGroup
  part={taskPendingPart}
  nestedTools={nestedToolGroupTools}
  chatStatus="streaming"
  completeLabel="Explored"
  shimmerLabel="Exploring"
  interruptedLabel="Exploration interrupted"
/>
```

#### Interrupted

```tsx
<ToolGroup
  part={taskInterruptedPart}
  chatStatus="ready"
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
/>
```

#### Opened

```tsx
<ToolGroup
  part={taskCompletedPart}
  nestedTools={nestedToolGroupTools}
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
  defaultOpen
/>
```

#### MCP, custom and failed calls

```tsx
<ToolGroup
  part={taskCompletedPart}
  nestedTools={[
    { type: "tool-Read", state: "output-available", input: { file_path: "/package/src/tools/ToolGroup.tsx" } },
    { type: "tool-mcp__github__list_issues", state: "output-available", input: { repo: "acme/web" } },
    { type: "tool-Deploy", state: "output-available", input: { target: "staging" } },
    { type: "tool-Bash", state: "output-error", input: { command: "pnpm test" }, errorText: "2 tests failed" },
  ]}
  completeLabel="Task completed"
  shimmerLabel="Running task"
  interruptedLabel="Task interrupted"
  defaultOpen
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| nestedTools | `ToolPart[]` | `[]` | Tool parts executed inside this group, rendered as nested rows |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| completeLabel (required) | `string` |  | Row label once the group has finished |
| shimmerLabel | `string` |  | Shimmer label while the group is running |
| interruptedLabel (required) | `string` |  | Row label when the chat stopped before the group finished |
| maxVisibleTools | `number` | `5` | Rows visible in the streaming viewport, `5` by default |
| defaultOpen | `boolean` |  | Auto-expand the group when it starts running, `false` disables it |
| showElapsed | `boolean` | `true` | Show elapsed time at the end of the row, `true` by default |
| labels | `Partial<ToolGroupLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the group header; nested rows of a closed group are skipped
- Enter / Space: On the header: expands or collapses the nested tools

### Accessibility

- The header is a real button with `aria-expanded` and `aria-controls` pointing at the nested list
- A closed list is `inert` and `aria-hidden`, so it can't be focused or read until it opens
- Status is carried by the label text (`completeLabel`, `shimmerLabel`, `interruptedLabel`), not by color alone

### Motion

- While the group runs, nested tools appear one at a time, 450 ms apart, and the list keeps the newest row in view
- Past four rows the streaming list is held at `maxVisibleTools` rows high with a fade at the top, so the transcript below doesn't move
- The group opens on its own when it starts running, unless `defaultOpen` is `false` or someone toggled it, and folds back to one line when it finishes
- The list unfolds in 380 ms and the chevron turns in 360 ms on the kit easing – in Default from right to down, in Modern from down to up, like `SearchTool`, `McpTool` and `ToolCallCard`; with `prefers-reduced-motion` both switch instantly and the label shimmer becomes plain text

### Responsive behavior

- Fills the chat column; the summary after the label is cut to 60 characters
- The elapsed time stays at the end of the row and can be hidden with `showElapsed={false}` in narrow layouts
- Modern: each nested call is a 44px card with a 16px icon, 8px apart, and the streaming list counts 44px per row; Default keeps plain 28px rows
- On touch screens the header grows to a 40px target
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the group's own tool part as `part` and the tools it ran as `nestedTools`, both in AI SDK v5 tool-part shape, each with its own `toolCallId`
- Pass `chatStatus` from `useChat()` so a stopped chat shows `interruptedLabel` instead of a group that runs forever
- Write `completeLabel` in past tense ("Task completed") and `shimmerLabel` in present progressive ("Running task")
- Nested parts without a registry entry (`tool-mcp__server__tool`, your own `tool-Deploy`) are listed by their readable name with a generic tool icon and counted in the summary as other tools
- Translate the counts with `labels.files`, `labels.searches`, `labels.commands`, `labels.others(count, alone)`, `labels.summary` and `labels.streamSummary`
