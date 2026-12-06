# McpServerDetail

McpServerDetail shows an MCP server's status and actions, its tools with annotations, resources, prompts and configuration with masked secrets.

- Page: https://sinups.github.io/ai-kit/docs/mcp-server-detail
- Group: MCP
- Import: `import { McpServerDetail } from "@sinups/ai-kit";`

### When to use

- Everything about one MCP server: status, actions, tools, resources, prompts and configuration
- A settings card for one connected server: put it on `Paper variant="card"` about 560 px wide and pass `enabledSwitch`
- The detail pane next to `McpServerList` in your own MCP screen

### When not to use

- One tool's description and schemas – use `McpToolDetail`
- Editing the server – use `McpServerWizard`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Paper } from "@mantine/core";
import {
  McpServerDetail,
  type McpServer,
  type McpServerDetailTab,
  type McpToolDefinition,
} from "@sinups/ai-kit";

export function Example({
  server,
  openTool,
  reconnect,
  authenticate,
  enable,
  disable,
  openEditWizard,
  remove,
}: {
  server: McpServer;
  openTool: (tool: McpToolDefinition) => void;
  reconnect: (server: McpServer) => Promise<void>;
  authenticate: (server: McpServer) => Promise<void>;
  enable: (server: McpServer) => Promise<void>;
  disable: (server: McpServer) => Promise<void>;
  openEditWizard: (server: McpServer) => void;
  remove: (server: McpServer) => Promise<void>;
}) {
  const [tab, setTab] = useState<McpServerDetailTab>("tools");
  return (
    <Paper variant="card" p="md" w={560} maw="100%">
      <McpServerDetail
        server={server}
        tab={tab}
        onTabChange={setTab}
        enabledSwitch
        expandableTools
        onSelectTool={openTool}
        onReconnect={reconnect}
        onAuthenticate={authenticate}
        onEnable={enable}
        onDisable={disable}
        onEdit={openEditWizard}
        onRemove={remove}
      />
    </Paper>
  );
}
```

### Notes

Show one MCP server: name, transport, scope, version and status with Authenticate, Reconnect and Enable/Disable buttons that show a loader while their promise runs and lock the other actions. `enabledSwitch` replaces Enable and Disable with one switch on the right of the header, as in a settings card: it shows the new position while the promise runs, locks the other actions, and appears only when the handler for the next state is passed (`onDisable` for an enabled server, `onEnable` for a disabled one). While `status` is `connecting`, Reconnect, Authenticate and Enable are disabled; Disable stays available. Tabs list tools with behavior annotations (read-only, destructive, idempotent, open world), resources, prompts with their arguments, and the configuration with command, arguments or URL and masked secrets that can be revealed; Edit and Remove live in the configuration tab and Remove asks in a dialog. States: `loading` shows skeleton rows in the lists; a connected server with `toolCount` but no `tools` yet shows skeletons in Tools; a server that is not connected says why instead of an empty list (sign in, enable or connect); `status: "error"` shows the connection error in an alert; `needs-auth` shows a sign-in alert; a rejected action shows a dismissible alert. More than five tools get a search field. `expandableTools` adds a chevron to every tool row that opens its `inputSchema` below the row. The tab is uncontrolled or controlled with `tab` and `onTabChange`; a different `server.id` starts from the Tools tab with no search, open schemas or pending action. In the Modern look the name reads 15/24 medium next to a 40px tile with the transport icon (the transport badge then drops its own icon), the tool, resource and prompt icons take the idle icon color, and tool rows sit on tiles from `EntityList`.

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

#### Settings card with an enable switch

```tsx
<Paper variant="card" p="md" w={560} maw="100%">
  <McpServerDetail
    server={git}
    enabledSwitch
    expandableTools
    onEnable={enable}
    onDisable={disable}
    onReconnect={reconnect}
  />
</Paper>
```

#### Loading

```tsx
<McpServerDetail server={git} loading onReconnect={reconnect} onDisable={disable} />
```

#### Schemas in the list

```tsx
<McpServerDetail server={git} expandableTools onSelectTool={openTool} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| server (required) | `McpServer` |  | Server to show |
| loading | `boolean` |  | Shows skeletons instead of tools, resources and prompts |
| tab | `McpServerDetailTab` |  | Controlled active tab |
| onTabChange | `(tab: McpServerDetailTab) => void` |  | Called when the user switches tabs |
| onSelectTool | `(tool: McpToolDefinition) => void` |  | Called when a tool row is clicked |
| expandableTools | `boolean` |  | Adds a button to every tool row that opens its input schema below the row |
| onReconnect | `McpServerAction` |  | Renders the "Reconnect" button for servers that are not disabled |
| onAuthenticate | `McpServerAction` |  | Renders the "Authenticate" button for servers that need auth |
| onEnable | `McpServerAction` |  | Renders the "Enable" button for disabled servers |
| onDisable | `McpServerAction` |  | Renders the "Disable" button for enabled servers |
| enabledSwitch | `boolean` |  | Shows one switch that calls `onEnable` or `onDisable` instead of the Enable and Disable buttons, `false` by default |
| onEdit | `(server: McpServer) => void` |  | Renders the "Edit" button in the configuration tab |
| onRemove | `McpServerAction` |  | Renders the "Remove" button in the configuration tab, the removal is confirmed in a dialog |
| labels | `Partial<McpServerDetailLabels>` |  | Button, tab and field overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ← / →: On the tabs: switches between Tools, Resources, Prompts and Configuration
- ↑ / ↓ / Enter: In the tool list: moves between tools and opens one with `onSelectTool`
- Enter / Space: On the schema chevron or a secret's eye button: toggles it
- Space: On the enable switch: enables or disables the server

### Accessibility

- The server name is an `h2` with a status badge that names the state
- A failed connection and a needed sign-in each show an alert with text
- Schema toggles carry `aria-expanded` and labels such as "Show schema: create_issue"
- Secret values are masked; the reveal button is labelled "Show value: KEY"
- The enable switch is a native checkbox with `role="switch"` named by `labels.enabledSwitch` (`Server enabled`); the status word next to the name says the result
- While its own promise runs the switch keeps focus and sets `aria-busy`; further presses are ignored until it settles, and the other actions are locked
- On touch screens the enable switch answers taps across a 40 px high area

### Motion

- The schema chevron turns over 360 ms on the kit easing in both looks (Default used 150 ms ease before); under `prefers-reduced-motion` it flips without turning
- On touch screens the schema toggle is a 40 px target, and the secret reveal toggle and the tabs keep a 40 px hit area
- Action buttons show a loader while their promise runs; a connecting server shows a spinning loader in its badge

### Responsive behavior

- Below 480 px of its own width tab icons are hidden and the configuration switches to a vertical list
- The tab bar scrolls sideways instead of wrapping and fades out at the edge that has more tabs behind it; long names, commands, URLs and errors wrap anywhere
- In a tool row narrower than 20rem the Default look moves the annotation badges under the tool name; Modern keeps them on the right and wraps them inside 40% of the row, so the name keeps two readable lines
- In Modern the name sits next to a 40 px transport tile and reads 15 px
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Tool badges follow the MCP specification defaults: no annotations means destructive and open world
- stdio servers show `command`, `args` and `env`; Streamable HTTP and SSE servers show `url` and `headers`
- When a tab has nothing loaded and the server isn't `connected`, it says why instead of showing an empty list
- Leave `tools` undefined and set `toolCount` while tools load – the tab shows skeletons
- Switching to a server with another `id` starts fresh: Tools tab, no search, no open schemas, no pending action
- `enabledSwitch` needs both `onEnable` and `onDisable` to work both ways; with only one handler the switch shows only in the state that handler leaves
- Return promises from `onEnable` and `onDisable`: the switch shows the new position until the promise settles, then follows `server.status`. A rejection puts the switch back and shows the message. The switch is not disabled by its own pending action, so keyboard focus stays on it; it is disabled only while Authenticate or Reconnect runs
- Set `status: "connecting"` while you reconnect: Reconnect, Authenticate and Enable are disabled until you set the final status
- The detail draws no card of its own; for a standalone settings card wrap it in `Paper variant="card" p="md"` about 560 px wide
