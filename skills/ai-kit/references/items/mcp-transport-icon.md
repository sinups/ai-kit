# McpTransportIcon

Icon for an MCP transport: a terminal for `stdio`, a globe for `http` and a broadcast icon for `sse`.

- Page: https://sinups.github.io/ai-kit/docs/mcp-transport-icon
- Group: MCP
- Import: `import { McpTransportIcon } from "@sinups/ai-kit";`

### When to use

- Marking a server row or badge with its transport: stdio, Streamable HTTP or SSE

### When not to use

- Connection status – use `StatusBadge`

### Usage

```tsx
import { Group, Text } from "@mantine/core";
import { McpTransportIcon, type McpTransport } from "@sinups/ai-kit";

const TRANSPORT_NAMES: Record<McpTransport, string> = { stdio: "stdio", http: "HTTP", sse: "SSE" };

export function TransportLabel({ transport }: { transport: McpTransport }) {
  return (
    <Group gap={6} wrap="nowrap">
      <McpTransportIcon transport={transport} size={14} />
      <Text size="xs">{TRANSPORT_NAMES[transport]}</Text>
    </Group>
  );
}
```

### Notes

Icon for an MCP transport: a terminal for `stdio`, a globe for `http` and a broadcast icon for `sse`. `size` is in px, 16 by default; it takes the current text color, and in the Modern look the theme draws it with the thinner kit stroke. The icon is decorative (`aria-hidden`), so put the transport name next to it. The MCP list, detail, wizard, import and discovery components use it; `McpServerDetail` puts it on a tile next to the server name in Modern.

### Examples

#### Transports

```tsx
<>
  <McpTransportIcon transport="stdio" />
  <McpTransportIcon transport="http" />
  <McpTransportIcon transport="sse" />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| transport (required) | `McpTransport` |  | Server transport: `stdio` shows a terminal, `sse` a broadcast icon, `http` a globe |
| size | `number` | `16` | Icon size in px, `16` by default |
| className | `string` |  | Class name added to the icon |
| style | `React.CSSProperties` |  | Inline styles added to the icon |

### Accessibility

- Rendered with `aria-hidden` – put the transport name in text next to it

### Motion

- No motion of its own

### Responsive behavior

- Fixed size from `size`, 16 px by default; takes the current text color

### Notes for AI

- `stdio` shows a terminal, `sse` a broadcast icon and `http` a globe
