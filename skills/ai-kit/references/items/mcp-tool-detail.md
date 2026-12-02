# McpToolDetail

McpToolDetail documents an MCP tool: description, behavior annotations and input and output JSON Schemas.

- Page: https://sinups.github.io/ai-kit/docs/mcp-tool-detail
- Group: MCP
- Import: `import { McpToolDetail } from "@sinups/ai-kit";`

### When to use

- A reference page for one MCP tool: name, behavior annotations, description, input and output schemas
- The step after picking a tool in `McpServerDetail`

### When not to use

- A call of the tool in the transcript – use `McpTool`
- Arguments of a pending call to approve – use `ToolApprovalCard`

### Usage

```tsx
import { McpToolDetail } from "@sinups/ai-kit";

export function Example() {
  return (
    <McpToolDetail
      tool={tool}
      serverName="git"
      onBack={() => setToolName(null)}
      onTry={(tool) => openToolRunner(tool)}
    />
  );
}
```

### Notes

Document one MCP tool from `tools/list`: title and name, description, behavior annotations with explanations, and `SchemaView` tables for `inputSchema` and `outputSchema`. Add `onTry` to offer running the tool and `onBack` to return to the server.

### Examples

#### With output schema

```tsx
<McpToolDetail tool={searchRepositories} serverName="git" onBack={back} onTry={tryTool} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <McpToolDetail tool={mergePullRequest} serverName="git" onBack={back} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tool (required) | `McpToolDefinition` |  | Tool definition from `tools/list` |
| serverName | `string` |  | Name of the server that provides the tool, shown above the tool name |
| onBack | `() => void` |  | Renders a back button above the header |
| onTry | `(tool: McpToolDefinition) => void` |  | Renders a "Try tool" button |
| labels | `Partial<McpToolDetailLabels>` |  | Heading and button overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On Back or Try tool

### Accessibility

- The tool name is an `h3`; Input and Output are headings
- Annotations are text badges; their descriptions appear in tooltips on hover
- The raw tool name is shown in code when it differs from `title`

### Motion

- No motion of its own

### Responsive behavior

- Fills its container; long descriptions keep their line breaks
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the tool exactly as `tools/list` returns it; `title`, `annotations` and `outputSchema` are optional
- Annotations follow the MCP specification defaults – don't fill missing hints yourself
- A missing `inputSchema` renders as a tool without arguments
