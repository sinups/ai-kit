# McpServerList

McpServerList lists MCP servers with status, transport, tool counts, search, filters, scope groups and reconnect, authenticate, enable and remove actions.

- Page: https://sinups.github.io/ai-kit/docs/mcp-server-list
- Group: MCP
- Import: `import { McpServerList } from "@sinups/ai-kit";`

### When to use

- A searchable list of configured MCP servers with status, scope groups and per-server actions
- The master pane of a custom MCP screen

### When not to use

- The full MCP screen with detail and wizard – use `McpSettingsPanel`
- Servers found in project config that aren't approved yet – use `McpDiscoveredServers`

### Usage

```tsx
import { McpServerList } from "@sinups/ai-kit";

export function Example() {
  return (
    <McpServerList
      servers={servers}
      selectedId={selectedId}
      onSelect={(server) => setSelectedId(server.id)}
      onAdd={openWizard}
      onReconnect={reconnect}
      onAuthenticate={authenticate}
      onDisable={disable}
      onEnable={enable}
      onRemove={remove}
    />
  );
}
```

### Notes

List configured MCP servers with their transport, status, command or URL, connection error and tool count. Search matches the name, command and URL; the filter narrows by connected, needs attention, disabled or scope, and `withSearch={false}` or `withFilter={false}` hides either control; servers are grouped by scope when there is more than one. The actions menu offers Authenticate, Reconnect, Enable or Disable depending on the status, and Remove asks for confirmation. `getRowProps` adds your own attributes to every row — a `data-cy` handle, an `aria-*` label — and the kit marks its own parts with stable names: `data-part='row'`, `'toggle'`, `'actions'` and `data-part='action' data-action='remove'` on the menu items. Handles loading, error and empty states.

### Examples

#### Servers

```tsx
<McpServerList servers={servers} selectedId={selectedId} onSelect={select} onAdd={openWizard} onReconnect={reconnect} onRemove={remove} />
```

#### Loading, error and empty

```tsx
<>
  <McpServerList servers={[]} loading />
  <McpServerList servers={[]} error="Could not read ~/.agent/config.json" onRetry={reload} />
  <McpServerList servers={[]} onAdd={openWizard} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| servers (required) | `McpServer[]` |  | Configured servers |
| selectedId | `string \| null` |  | Id of the highlighted server |
| onSelect | `(server: McpServer) => void` |  | Called when a server row is clicked |
| loading | `boolean` |  | Shows skeleton rows |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| onAdd | `() => void` |  | Renders the "Add server" button when set |
| onReconnect | `McpServerAction` |  | Adds a "Reconnect" action to servers that are not disabled |
| onAuthenticate | `McpServerAction` |  | Adds an "Authenticate" action to servers that need auth |
| onEnable | `McpServerAction` |  | Adds an "Enable" action to disabled servers |
| onDisable | `McpServerAction` |  | Adds a "Disable" action to enabled servers |
| onRemove | `McpServerAction` |  | Adds a "Remove" action that asks for confirmation first |
| groupByScope | `boolean` | `true` | Groups servers by scope when they use more than one, `true` by default |
| withSearch | `boolean` | `true` | Shows the search input, `true` by default |
| withFilter | `boolean` | `true` | Shows the status and scope filter, `true` by default |
| getRowProps | `(server: McpServer) => EntityRowProps` |  | Attributes added to every row, for example the `data-cy` handles of the host |
| labels | `Partial<McpServerListLabels>` |  | Button and message overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ↑ / ↓ / Home / End: Moves between servers
- Enter / Space: Selects the focused server
- ↑ / ↓ / Esc: In the actions menu: moves between items, Esc closes it

### Accessibility

- Rows are `option` elements in a `listbox` labelled by `labels.list`
- Status is written in the badge – Connected, Failed, Needs auth – and a failed server shows its error as the description
- Actions buttons are labelled with the server name; a failed action shows a dismissible alert

### Motion

- A connecting server shows a spinning loader in its badge; menus scale in, without animation under `prefers-reduced-motion`

### Responsive behavior

- Names stay on one line with an ellipsis; the command or URL is clamped to one line
- The filter is a segmented control from 480 px when there are at most four options, a select otherwise
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Actions follow `status`: Authenticate for `needs-auth`, Enable for `disabled`, Reconnect and Disable otherwise
- Return promises from action handlers – other actions on that server stay disabled until it settles
- Servers are grouped by scope only when more than one scope is present
- Set `toolCount` when `tools` aren't loaded so rows can show "12 tools"
