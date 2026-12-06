# McpTool

McpTool is the generic MCP (Model Context Protocol) tool renderer - recognizes mcp__server__tool naming and shows structured input/output with a tool icon.

- Page: https://sinups.github.io/ai-kit/docs/mcp-tool
- Group: Tools
- Import: `import { McpTool } from "@sinups/ai-kit";`

### When to use

- `tool-mcp__<server>__<tool>` parts – one row with a conjugated verb title ("Listed issues") and the main arguments
- MCP results with text, JSON, images or structured content that people open only when needed
- Hosts that know the server's tool list – wrap the chat in `ToolPresentationProvider` with a `catalog` for real titles and argument names

### When not to use

- Built-in tools such as Bash or Edit – `ToolRenderer` picks `BashTool` or `EditTool`
- A tool's definition and schema in settings – use `McpToolDetail`
- Asking whether an MCP tool may run – use `ToolApprovalCard`

### Usage

```tsx
import { McpTool } from "@sinups/ai-kit";
import { parseMcpToolType } from "@sinups/ai-kit";

const mcpInfo = parseMcpToolType("tool-ListMcpResources");
const part = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-1",
  state: "output-available",
  input: { query: "resources" },
  output: [
    { type: "text", text: "[{\"id\":\"res_1\",\"name\":\"Billing\"},{\"id\":\"res_2\",\"name\":\"Support\"}]" },
  ],
};

export function Example() {
  return <McpTool part={part} mcpInfo={mcpInfo} />;
}
```

### Notes

Render MCP tool calls with expandable output. Provide part + mcpInfo from parseMcpToolType, use chatStatus to reflect streaming/interrupted state, and defaultOpen to keep output expanded.

### Examples

#### Completed output

```tsx
<McpTool
  part={part}
  mcpInfo={mcpInfo}
/>
```

#### Pending

```tsx
const pendingPart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-2",
  state: "input-streaming",
  input: { query: "resources" },
};

<McpTool part={pendingPart} mcpInfo={mcpInfo} chatStatus="streaming" />
```

#### Interrupted

```tsx
const interruptedPart = {
  type: "tool-ListMcpResources",
  toolCallId: "mcp-3",
  state: "input-streaming",
  input: { query: "resources" },
};

<McpTool part={interruptedPart} mcpInfo={mcpInfo} chatStatus="ready" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| mcpInfo (required) | `McpToolInfo` |  | Parsed server/tool names, see `parseMcpToolType` |
| trailingContent | `React.ReactNode` |  | Content rendered at the end of the row, for example `ToolActivity` with elapsed time |
| chatStatus | `string` |  | Chat status from `useChat()`, used to tell a pending tool from an interrupted one |
| defaultOpen | `boolean` |  | Initial expanded state of the output panel |
| labels | `Partial<McpToolLabels>` |  | Overrides of the default English labels; verb dictionaries are merged with the defaults |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the row when it has arguments or output to show
- Enter / Space: Opens or closes the arguments and the result

### Accessibility

- The row is a real button with `aria-expanded` and `aria-controls` when it can open
- A closed panel is `inert` and `aria-hidden`
- State is in the title text ("Preparing …", "Listing …", "Listed …", "… interrupted")

### Motion

- The title shimmers while the call runs and stays at least 600 ms before changing
- The panel unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text

### Responsive behavior

- With a catalog entry the argument summary wraps to two lines, otherwise one; result lines are cut with an ellipsis
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `part.output` should be an MCP `CallToolResult` – `content` blocks, optional `structuredContent` and `isError`; `isError: true` renders as a failed call
- Pass `mcpInfo` from `parseMcpToolType(part.type)`; `ToolRenderer` does this for you
- Add verbs your tools use to `labels.activeVerbs` / `labels.completedVerbs` – they are merged with the defaults, not replaced
- Set `startedAt` and `finishedAt` (ms since epoch or a `Date`) or `durationMs` on the part; Modern shows the time of a finished call after the check, Default does not
