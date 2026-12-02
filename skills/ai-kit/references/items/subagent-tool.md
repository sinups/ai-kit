# SubagentTool

SubagentTool renders a nested agent run - its own tool calls, plans, and summary - inline in the parent chat. Built for delegated or parallel agents.

- Page: https://sinups.github.io/ai-kit/docs/subagent-tool
- Group: Tools
- Import: `import { SubagentTool } from "@sinups/ai-kit";`

### When to use

- A sub-agent call rendered on its own, with the tools it ran listed under one expandable row
- Showing what a sub-agent is doing right now – while it runs the row names its latest nested tool

### When not to use

- `tool-Task` and `tool-Agent` parts going through `ToolRenderer` – it renders them with `ToolGroup`
- A tree of agents that start other agents – use `AgentTree`
- A finished sub-agent's answer – use `AgentMessage`

### Usage

```tsx
import { SubagentTool } from "@sinups/ai-kit";

const part = {
  type: "tool-Task",
  toolCallId: "task-1",
  state: "output-available",
  input: { description: "Collect previews", subagent_type: "explore" },
  output: { totalDurationMs: 6200 },
};

const nestedTools = [
  { type: "tool-Bash", state: "output-available", input: { command: "pnpm lint" } },
  { type: "tool-Grep", state: "output-available", input: { pattern: "InputBar" } },
  { type: "tool-Read", state: "output-available", input: { file_path: "/package/src/input/InputBar.tsx" } },
];

export function Example() {
  return <SubagentTool part={part} nestedTools={nestedTools} />;
}
```

### Notes

Render a task with nested tool calls. Shows elapsed time and the last nested tool while running.

### Examples

#### Completed

```tsx
<SubagentTool
  part={taskCompletedPart}
  nestedTools={nestedToolGroupTools}
/>
```

#### Pending

```tsx
<SubagentTool
  part={taskPendingPart}
  nestedTools={nestedToolGroupTools}
  chatStatus="streaming"
/>
```

#### Interrupted

```tsx
<SubagentTool
  part={taskInterruptedPart}
  chatStatus="ready"
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| nestedTools | `ToolPart[]` | `[]` | Tool parts executed by the subagent, rendered as nested rows |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the row when it has nested tools
- Enter / Space: Opens or closes the list of nested tools

### Accessibility

- The row is a real button with `aria-expanded` and `aria-controls` when there are nested tools
- A closed list is `inert` and `aria-hidden`
- State is carried by the label text ("Running Subagent", "Completed Subagent", "Subagent interrupted"); failed nested rows also get a heavier label, not only red

### Motion

- The label shimmers while the sub-agent runs; past five nested tools the list is held at 120px with a fade at the top
- The list unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text

### Responsive behavior

- The description after the label is cut to 60 characters; the elapsed time stays at the end of the row
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the sub-agent's tool part as `part` and its calls as `nestedTools`, both in AI SDK v5 tool-part shape
- The subtitle is `part.input.description`; pass `chatStatus` so a stopped chat shows the interrupted row
- The labels are fixed English strings – for another language use `ToolGroup`, which takes label props
