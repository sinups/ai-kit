# McpServerDetail

McpServerDetail shows an MCP server's status and actions, its tools with annotations, resources, prompts and configuration with masked secrets.

- Page: https://sinups.github.io/ai-kit/docs/mcp-server-detail
- Group: MCP
- Import: `import { McpServerDetail } from "@sinups/ai-kit";`

### When to use

- Everything about one MCP server: status, actions, tools, resources, prompts and configuration
- Checking what a server exposes before an agent uses it

### When not to use

- One tool's description and schemas – use `McpToolDetail`
- Editing the server – use `McpServerWizard`

### Usage

```tsx
import { McpServerDetail } from "@sinups/ai-kit";

export function Example() {
  return (
    <McpServerDetail
      server={server}
      onSelectTool={(tool) => setToolName(tool.name)}
      onReconnect={reconnect}
      onAuthenticate={authenticate}
      onDisable={disable}
      onEnable={enable}
      onEdit={openEditWizard}
      onRemove={remove}
    />
  );
}
```

### Notes

Show one MCP server: name, transport, scope, version and status with Authenticate, Reconnect and Enable/Disable buttons that show pending state. A failed connection is shown in an alert. Tabs list tools with behavior annotations (read-only, destructive, idempotent, open world), resources, prompts with their arguments, and the configuration with command, arguments or URL and masked secrets that can be revealed. Edit and Remove live in the configuration tab. `expandableTools` adds a button to every tool row that opens its `inputSchema` below the row, so the panel documents the tools without a second screen.

### Examples

#### Connected server

```tsx
<McpServerDetail server={git} onSelectTool={openTool} onReconnect={reconnect} onDisable={disable} onEdit={edit} onRemove={remove} />
```

#### Needs authentication

```tsx
<McpServerDetail server={{ ...issues, status: "needs-auth" }} onAuthenticate={authenticate} />
```

#### Connection error

```tsx
<McpServerDetail server={{ ...errors, status: "error", error: "Connection closed: 502 Bad Gateway" }} onReconnect={reconnect} />
```

#### Configuration

```tsx
<McpServerDetail server={postgres} tab={tab} onTabChange={setTab} onEnable={enable} onEdit={edit} onRemove={remove} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| server (required) | `McpServer` |  | Server to show |
| loading | `boolean` | `false` | Shows skeletons instead of tools, resources and prompts |
| tab | `McpServerDetailTab` |  | Controlled active tab |
| onTabChange | `(tab: McpServerDetailTab) => void` |  | Called when the user switches tabs |
| onSelectTool | `(tool: McpToolDefinition) => void` |  | Called when a tool row is clicked |
| expandableTools | `boolean` | `false` | Adds a button to every tool row that opens its input schema below the row |
| onReconnect | `McpServerAction` |  | Renders the "Reconnect" button for servers that are not disabled |
| onAuthenticate | `McpServerAction` |  | Renders the "Authenticate" button for servers that need auth |
| onEnable | `McpServerAction` |  | Renders the "Enable" button for disabled servers |
| onDisable | `McpServerAction` |  | Renders the "Disable" button for enabled servers |
| onEdit | `(server: McpServer) => void` |  | Renders the "Edit" button in the configuration tab |
| onRemove | `McpServerAction` |  | Renders the "Remove" button in the configuration tab, the removal is confirmed in a dialog |
| labels | `Partial<McpServerDetailLabels>` |  | Button, tab and field overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ← / →: On the tabs: switches between Tools, Resources, Prompts and Configuration
- ↑ / ↓ / Enter: In the tool list: moves between tools and opens one with `onSelectTool`
- Enter / Space: On the schema chevron or a secret's eye button: toggles it

### Accessibility

- The server name is an `h2` with a status badge that names the state
- A failed connection and a needed sign-in each show an alert with text
- Schema toggles carry `aria-expanded` and labels such as "Show schema: create_issue"
- Secret values are masked; the reveal button is labelled "Show value: KEY"

### Motion

- The schema chevron turns over 150 ms; action buttons show a loader while their promise runs
- A connecting server shows a spinning loader in its badge

### Responsive behavior

- Below 480 px of its own width tab icons are hidden and the configuration switches to a vertical list
- The tab bar scrolls sideways instead of wrapping; long commands, URLs and errors wrap anywhere
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Tool badges follow the MCP specification defaults: no annotations means destructive and open world
- stdio servers show `command`, `args` and `env`; Streamable HTTP and SSE servers show `url` and `headers`
- When a tab has nothing loaded and the server isn't `connected`, it says why instead of showing an empty list
- Leave `tools` undefined and set `toolCount` while tools load – the tab shows skeletons
