# McpToolAnnotationBadges

Show the behavior hints an MCP server declares for a tool: read-only (teal), destructive (red), idempotent (gray) and open world (blue), mapped from `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`.

- Page: https://sinups.github.io/ai-kit/docs/mcp-tool-annotation-badges
- Group: MCP
- Import: `import { McpToolAnnotationBadges } from "@sinups/ai-kit";`

### When to use

- Showing what an MCP tool may do – read-only, destructive, idempotent, open world – next to its name

### When not to use

- Status of a server – use `StatusBadge`
- The full tool reference – use `McpToolDetail`

### Usage

```tsx
import { Group, Text } from "@mantine/core";
import { McpToolAnnotationBadges, McpTransportIcon, type McpToolDefinition } from "@sinups/ai-kit";

export function ToolRow({ tool }: { tool: McpToolDefinition }) {
  return (
    <Group gap="sm" wrap="nowrap">
      <McpTransportIcon transport="stdio" />
      <Text size="sm" ff="monospace">{tool.name}</Text>
      <McpToolAnnotationBadges annotations={tool.annotations} withTooltips />
    </Group>
  );
}
```

### Notes

Show the behavior hints an MCP server declares for a tool: read-only (teal), destructive (red), idempotent (gray) and open world (blue), mapped from `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`. Hints that are false or missing produce no badge; with no hints the component renders nothing. `withTooltips` adds a one-line explanation to each badge; `labels` replaces the label and description of every kind (defaults are in `DEFAULT_MCP_TOOL_ANNOTATION_LABELS`). McpToolDetail and McpServerDetail use it; use it in your own tool lists and approval prompts. `getMcpToolAnnotationKinds` returns the kinds without rendering.

### Examples

#### Annotations and transports

```tsx
<Group gap="sm" wrap="nowrap">
  <McpTransportIcon transport="http" />
  <Text size="sm" ff="monospace">delete_issue</Text>
  <McpToolAnnotationBadges annotations={{ destructiveHint: true, openWorldHint: true }} withTooltips />
</Group>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| annotations | `McpToolAnnotations` |  | Tool annotations from the MCP server; missing hints take the defaults of the MCP specification |
| labels | `McpToolAnnotationLabels` | `DEFAULT_MCP_TOOL_ANNOTATION_LABELS` | Badge labels and tooltip descriptions per annotation kind |
| withTooltips | `boolean` | `false` | Shows the description of each badge in a tooltip, `false` by default |

### Accessibility

- Every badge is a word, not only a color
- With `withTooltips` a description appears on hover

### Motion

- No motion of its own

### Responsive behavior

- Badges wrap onto the next line when there's no room
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Follows the MCP specification defaults: missing `destructiveHint` and `openWorldHint` count as `true`, `readOnlyHint` and `idempotentHint` as `false`
- A read-only tool never shows destructive or idempotent
- Pass `annotations` as the server sent them; renders nothing when no badge applies
