# McpSettingsPanel

McpSettingsPanel is a complete MCP server settings screen: server list, server and tool details, add and edit wizard, for full pages and narrow widgets.

- Page: https://sinups.github.io/ai-kit/docs/mcp-settings-panel
- Group: MCP
- Import: `import { McpSettingsPanel } from "@sinups/ai-kit";`

### When to use

- A settings screen for MCP servers: list, server detail, tool detail and the add and edit wizard
- Products that let people connect, authenticate, disable and remove servers in one place

### When not to use

- Only the list of servers – use `McpServerList`
- Approving servers found in a project – use `McpDiscoveredServers`
- An MCP tool call in the transcript – use `McpTool`

### Usage

```tsx
"use client";

import { McpSettingsPanel, type McpServer, type McpServerDraft } from "@sinups/ai-kit";

export function McpSettings({ servers }: { servers: McpServer[] }) {
  return (
    <div style={{ height: 640 }}>
      <McpSettingsPanel
        servers={servers}
        onAdd={(draft: McpServerDraft) => api.addServer(draft)}
        onUpdate={(draft) => api.updateServer(draft.id!, draft)}
        onReconnect={(server) => api.reconnect(server.id)}
        onAuthenticate={(server) => api.startOAuth(server.id)}
        onEnable={(server) => api.setEnabled(server.id, true)}
        onDisable={(server) => api.setEnabled(server.id, false)}
        onRemove={(server) => api.removeServer(server.id)}
        onTryTool={(server, tool) => openToolRunner(server, tool)}
      />
    </div>
  );
}
```

### Notes

Drop in a complete MCP settings screen. It combines `McpServerList`, `McpServerDetail`, `McpToolDetail` and the add/edit `McpServerWizardModal` inside `MasterDetail`: list and detail side by side from 720px of its own width, one pane with back navigation below. Everything is data and callbacks: pass `servers` from your MCP client, return promises from actions to show pending states and errors; omit a callback to hide its action. States: `loading` shows skeleton rows in the list, `error` replaces the list with an alert and a Retry button (`onRetry`), no servers shows the empty list with Add server, and nothing selected on a wide screen shows a "Select a server" placeholder. Selection is uncontrolled or controlled with `selectedId` and `onSelectedIdChange`; an open tool closes when the selection moves to another server, and when the selected server leaves `servers` (removed in the panel or by the host, also during a refetch with `loading`) the selection clears and `onSelectedIdChange(null)` is called once loading ends; a controlled id that is not in the list yet is kept until it arrives. `withSummary` adds a "2 of 4 connected" line under the list; left unset it follows the look: shown in Modern as the hairline footer of the list, hidden in Default. `getRowProps` reaches the rows of the list and `labels.masterDetail` covers the back button and the empty detail. The panel is part of a host surface (a settings modal or page), so it draws no card of its own; in the Modern look the list pane gets 8px of padding on every side, and the detail 12px, like the agent and skill panes of `AgentsSettingsPanel` and `SkillsSettingsPanel`, the server name reads 15px and its transport sits on a tile. Fills the parent height.

### Examples

#### Full page

```tsx
<McpSettingsPanel
  servers={servers}
  onAdd={addServer}
  onUpdate={updateServer}
  onReconnect={reconnect}
  onAuthenticate={authenticate}
  onEnable={enable}
  onDisable={disable}
  onRemove={remove}
/>
```

#### Narrow widget

```tsx
<div style={{ width: 360, height: 600 }}>
  <McpSettingsPanel servers={servers} onAdd={addServer} onReconnect={reconnect} onRemove={remove} />
</div>
```

#### Loading and error

```tsx
<>
  <McpSettingsPanel servers={[]} loading />
  <McpSettingsPanel servers={[]} error="Could not read ~/.agent/mcp.json" onRetry={reload} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| servers (required) | `McpServer[]` |  | Configured servers |
| loading | `boolean` |  | Shows skeleton rows in the list |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| selectedId | `string \| null` |  | Controlled id of the selected server |
| onSelectedIdChange | `(id: string \| null) => void` |  | Called when the selected server changes |
| onAdd | `(draft: McpServerDraft) => void \| Promise<void>` |  | Enables the add wizard; resolve to close it, reject to show the message |
| onUpdate | `(draft: McpServerDraft) => void \| Promise<void>` |  | Enables editing through the wizard; `draft.id` is the edited server id |
| onReconnect | `McpServerAction` |  | Adds a "Reconnect" action to servers that are not disabled |
| onAuthenticate | `McpServerAction` |  | Adds an "Authenticate" action to servers that need auth |
| onEnable | `McpServerAction` |  | Adds an "Enable" action to disabled servers |
| onDisable | `McpServerAction` |  | Adds a "Disable" action to enabled servers |
| onRemove | `McpServerAction` |  | Adds a "Remove" action that asks for confirmation first |
| onTryTool | `(server: McpServer, tool: McpToolDefinition) => void` |  | Renders a "Try tool" button in the tool detail |
| getRowProps | `McpServerListProps['getRowProps']` |  | Attributes added to every row of the server list, for example `data-cy` handles |
| labels | `Partial<McpSettingsPanelLabels>` |  | Overrides of the default English labels of the list, detail, tool detail and wizard |
| withSummary | `boolean` |  | Line under the server list with the count of connected servers; when omitted it follows the look: shown in Modern, hidden in Default |
| listWidth | `number` | `380` | Width of the server list when wide, `380` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ↑ / ↓ / Home / End: In the server list or a server's tool list: moves between rows
- Enter / Space: On a server row opens it; on a tool row opens the tool detail
- Esc: Closes the wizard or a confirmation dialog

### Accessibility

- Server status is written in a status badge next to the name, with an icon
- Every row action and Remove go through labelled buttons; Remove asks in a dialog that names the server
- Secret environment values and headers are masked until revealed with a labelled toggle
- The transport tile next to the server name in Modern is decorative and hidden from assistive technology

### Motion

- Dialogs and the wizard animate in; under `prefers-reduced-motion` they appear instantly
- A connecting server shows a spinning loader in its status badge

### Responsive behavior

- Two panes from 720 px of its own width, the list `listWidth` wide (380 px by default); one pane with Back below
- Fills the parent height – give the container a height
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Each action appears only with its handler: `onAdd`, `onUpdate`, `onReconnect`, `onAuthenticate`, `onEnable`, `onDisable`, `onRemove`
- `onAdd` and `onUpdate` receive an `McpServerDraft`; resolve to close the wizard, reject to show the message
- Feed live `status`, `tools`, `resources` and `prompts` from your MCP client – the panel doesn't connect to servers itself
- When the selected server leaves `servers`, also during a refetch with `loading`, the selection clears and `onSelectedIdChange(null)` is called once loading ends; a controlled `selectedId` that moves to another server closes an open tool
- `withSummary` unset follows the look (summary line in Modern only); `true` or `false` forces it in both looks
- Put the panel in a container with a height and on the host surface – it draws no card of its own
