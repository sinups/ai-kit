# McpServerList

McpServerList lists MCP servers with status, transport, tool counts, search, filters, scope groups and reconnect, authenticate, enable and remove actions.

- Page: https://sinups.github.io/ai-kit/docs/mcp-server-list
- Group: MCP
- Import: `import { McpServerList } from "@sinups/ai-kit";`

### When to use

- A searchable list of configured MCP servers with status, scope groups and per-server actions
- The list pane of your own MCP screen, next to `McpServerDetail`
- A read-only overview of what the agent is connected to: pass no action handlers

### When not to use

- The full MCP screen with detail and wizard – use `McpSettingsPanel`
- Servers found in project config that aren't approved yet – use `McpDiscoveredServers`
- A list of something other than MCP servers – use `EntityList` with `EntityListItem`
- Everything about one server – use `McpServerDetail`
- An MCP tool call in the transcript – use `McpTool`

### Usage

```tsx
"use client";

import { useState } from "react";
import { McpServerList, type McpServer, type McpServerFilter } from "@sinups/ai-kit";

export function Example({
  servers,
  loading,
  error,
  reload,
  openWizard,
  reconnect,
  authenticate,
  enable,
  disable,
  remove,
}: {
  servers: McpServer[];
  loading: boolean;
  error?: string;
  reload: () => void;
  openWizard: () => void;
  reconnect: (server: McpServer) => Promise<void>;
  authenticate: (server: McpServer) => Promise<void>;
  enable: (server: McpServer) => Promise<void>;
  disable: (server: McpServer) => Promise<void>;
  remove: (server: McpServer) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<McpServerFilter>("all");
  return (
    <McpServerList
      servers={servers}
      loading={loading}
      error={error}
      onRetry={reload}
      selectedId={selectedId}
      onSelect={(server) => setSelectedId(server.id)}
      query={query}
      onQueryChange={setQuery}
      filter={filter}
      onFilterChange={setFilter}
      withSummary
      onAdd={openWizard}
      onReconnect={reconnect}
      onAuthenticate={authenticate}
      onEnable={enable}
      onDisable={disable}
      onRemove={remove}
    />
  );
}
```

### Notes

List configured MCP servers: the transport icon, the name, a status badge, the command or URL in one line, and the tool count. A server is an `McpServer`: `id`, `name`, `transport` (`stdio`, `http` or `sse`), `status` (`connected`, `connecting`, `disconnected`, `error`, `needs-auth` or `disabled`), optional `scope` (`project`, `local` or `user`), `command` with `args` or `url`, `error`, and `tools` or `toolCount`. A failed server shows its `error` instead of the address; the full text stays in the `title` of the line. Search matches the name, command and URL; the filter narrows by connected, needs attention, disabled or scope. Both keep their own state, or become controlled with `query` / `onQueryChange` and `filter` / `onFilterChange`; `withSearch={false}` and `withFilter={false}` hide them. Servers are grouped by scope when they use more than one. The actions menu follows the status: Authenticate for `needs-auth`, Enable for `disabled`, Reconnect and Disable otherwise, and Remove asks for confirmation. Every action is an `McpServerAction`, `(server) => void | Promise<void>`: return the promise and the other actions of that server wait for it, and a rejection shows in an alert above the list. `withSummary` adds a line under the list with the number of connected servers. `getRowProps` adds your own attributes to every row, and the kit marks its parts with stable names: `data-part='row'`, `'icon-tile'`, `'tools'`, `'actions'`, `'summary'`, and `data-part='action' data-action='remove'` on the menu items. Handles loading, error, empty and no results states. `labels` (`McpServerListLabels`, defaults in `DEFAULT_MCP_SERVER_LIST_LABELS`) translates every word; `status` and `scope` are whole records, so pass all their keys when you override them.

### Examples

#### Picker: the list next to a summary of the selected server

```tsx
import { useState } from "react";
import { Button, Divider, Group, List, Paper, Stack, Text, ThemeIcon } from "@mantine/core";
import {
  McpServerList,
  McpTransportIcon,
  ShortcutHint,
  StatusBadge,
  getMcpAgentUiStatus,
  MCP_STATUS_LABELS,
  type McpServer,
} from "@sinups/ai-kit";

export function ServerPicker({ servers, openServer }: { servers: McpServer[]; openServer: (server: McpServer) => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(servers[0]?.id ?? null);
  const selected = servers.find((server) => server.id === selectedId);
  const connected = servers.filter((server) => server.status === "connected").length;
  return (
    <Paper variant="card" w={720} maw="100%">
      <Group wrap="nowrap" align="stretch" gap={0}>
        <Stack flex={1} miw={0} p="xs">
          <McpServerList
            servers={servers}
            selectedId={selectedId}
            onSelect={(server) => setSelectedId(server.id)}
            withFilter={false}
          />
        </Stack>
        <Divider orientation="vertical" />
        {selected && (
          <Stack flex={1} miw={0} p="sm" gap="sm">
            <ThemeIcon variant="tile" size="xl" aria-hidden>
              <McpTransportIcon transport={selected.transport} size={20} />
            </ThemeIcon>
            <Group gap="xs">
              <Text fw={500}>{selected.name}</Text>
              <StatusBadge size="xs" status={getMcpAgentUiStatus(selected.status)} label={MCP_STATUS_LABELS[selected.status]} />
            </Group>
            {selected.instructions && <Text size="sm" c="dimmed">{selected.instructions}</Text>}
            <List size="sm" spacing={4}>
              {(selected.tools ?? []).slice(0, 3).map((tool) => (
                <List.Item key={tool.name}>{tool.title ?? tool.name}</List.Item>
              ))}
            </List>
            <Button size="xs" variant="default" onClick={() => openServer(selected)}>
              Open server
            </Button>
          </Stack>
        )}
      </Group>
      <Divider />
      <Group justify="space-between" px="md" py="xs">
        <StatusBadge variant="dot" size="xs" status="success" label={`${connected} of ${servers.length} connected`} />
        <ShortcutHint keys="enter" label="Select" />
      </Group>
    </Paper>
  );
}
```

#### Servers in a narrow panel

```tsx
<McpServerList
  servers={servers}
  selectedId={selectedId}
  onSelect={(server) => setSelectedId(server.id)}
  onAdd={openWizard}
  onReconnect={reconnect}
  onAuthenticate={authenticate}
  onEnable={enable}
  onDisable={disable}
  onRemove={remove}
  withSummary
/>
```

#### Wide, with the filter as segments

```tsx
// One scope gives four filter options, so from 480px they show as segments
<McpServerList
  servers={userServers}
  selectedId={selectedId}
  onSelect={(server) => setSelectedId(server.id)}
  onAdd={openWizard}
  onReconnect={reconnect}
  onDisable={disable}
  onRemove={remove}
  withSummary
/>
```

#### Long names, a failed and a connecting server

```tsx
// Reconnect on the failed server: the badge turns to Connecting, then the rejection shows above the list
<McpServerList
  servers={[
    { id: "warehouse", name: "analytics-warehouse-read-replica-eu-central-1.internal.example", transport: "stdio", status: "connected", command: "npx", args: ["-y", "@example/warehouse-mcp"], toolCount: 128 },
    { id: "tickets", name: "tickets", transport: "http", status: "error", url: "https://tickets.example.com/mcp", error: "Connection closed: 502 Bad Gateway", toolCount: 16 },
    { id: "search", name: "search", transport: "sse", status: "connecting", url: "https://search.example.com/sse" },
  ]}
  onReconnect={reconnect}
  onDisable={disable}
  onRemove={remove}
  withFilter={false}
  withSummary
/>
```

#### Read-only, without search, filter and groups

```tsx
<McpServerList
  servers={servers}
  selectedId={selectedId}
  onSelect={(server) => setSelectedId(server.id)}
  withSearch={false}
  withFilter={false}
  groupByScope={false}
/>
```

#### No results

```tsx
<McpServerList servers={servers} query={query} onQueryChange={setQuery} onAdd={openWizard} />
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
| selectedId | `string \| null` |  | Id of the selected server, controlled; keep it in state and set it in `onSelect` |
| onSelect | `(server: McpServer) => void` |  | Called when a server row is clicked or chosen with Enter or Space |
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
| withSummary | `boolean` | `false` | Shows how many servers are connected under the list, `false` by default |
| query | `string` |  | Search query, makes the search controlled |
| defaultQuery | `string` |  | Search query the list starts with when `query` is not set, empty by default |
| onQueryChange | `(query: string) => void` |  | Called with the new search query |
| filter | `McpServerFilter` |  | Selected filter, makes the filter controlled; a value with no servers left falls back to `all` |
| defaultFilter | `McpServerFilter` |  | Filter the list starts with when `filter` is not set, `all` by default |
| onFilterChange | `(filter: McpServerFilter) => void` |  | Called with the selected filter |
| getRowProps | `(server: McpServer) => EntityRowProps` |  | Attributes added to every row, for example the `data-cy` handles of the host |
| labels | `Partial<McpServerListLabels>` |  | Button and message overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Stops at the search field, Add server, the filter, one server – the selected one, or the first – and then at the actions button of that server only
- ArrowDown: In the search field: moves focus into the list
- ArrowUp / ArrowDown / Home / End: Moves between servers
- Enter / Space: Selects the focused server; on its actions button opens the menu
- ArrowUp / ArrowDown: In the actions menu: moves between actions
- Escape: In the search field: clears the query. In the menu: closes it and returns focus to the button. In the Remove dialog: cancels

### Accessibility

- Rows are `option` elements in a `listbox` named by `labels.list`; scope groups are `group` elements named by their header
- Status is always a word in the badge – Connected, Connecting, Failed, Needs auth, Disabled – never a color alone; a failed server shows its error as the second line
- The actions button is named with the server: `Server actions: git`. Only the button of the current row is in the Tab order
- A rejected action shows in an `Alert` above the list with a named Dismiss button; Remove asks in a dialog that names the server
- The no results text is a `status` and repeats the query, so a search with no hits is announced
- The second line cut by width keeps its full command, URL or error in the `title` attribute; the name is cut without a tooltip, so keep the full name in `McpServerDetail`
- On touch screens rows are at least 40 px high and the actions button takes a 40 px target

### Motion

- The list itself does not move. A connecting server shows a spinner in its badge in Default and a dot with a halo in Modern; both stop under `prefers-reduced-motion` and the word Connecting stays
- In Modern the row background fades in 150 ms under the pointer
- The actions menu and the Remove dialog use the motion of the kit theme, without movement under `prefers-reduced-motion`

### Responsive behavior

- Names stay on one line with an ellipsis; the command, URL or error is cut by width to one line
- The name, its status badge and the tool count stay on one line: a long name is cut with an ellipsis, and rows narrower than 240 px hide the tool count
- The filter is a segmented control from 480 px when there are at most four options – that is, when all servers share one scope – and a select otherwise
- Modern draws 44 px rows with the transport icon on a 24 px tile and small uppercase scope headers; Default keeps the bare 16 px icon
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Feed `servers` from your MCP client and update `status` as connections change – the list does not connect to anything itself
- Actions follow `status`: Authenticate for `needs-auth`, Enable for `disabled`, Reconnect and Disable otherwise. An action appears only when its handler is passed
- Return promises from action handlers: the other actions of that server stay disabled until it settles, and a rejection is shown above the list. While `status` is `connecting`, Reconnect, Authenticate and Enable are disabled
- Set `status: "connecting"` yourself when a reconnect starts and set the final status when it ends
- Selection is controlled: keep `selectedId` in state and set it in `onSelect`. `query` and `filter` are optional – pass them with `onQueryChange` and `onFilterChange` only to persist or reset them
- Servers are grouped by scope only when more than one scope is present; `groupByScope={false}` turns groups off
- Set `toolCount` when `tools` aren't loaded so rows can show "12 tools"
- Pass `withSummary` when the list stands alone in a panel; translate it with `labels.summary`, which takes `{connected}` and `{total}`
- For a picker like the main preview, put the list with `withFilter={false}` in the left half of a `Paper variant="card"` and a summary of the selected server on the right: `ThemeIcon variant="tile"` with `McpTransportIcon`, `StatusBadge` with `getMcpAgentUiStatus(status)`, `instructions` and the first tool titles. Count connected servers in a footer with `StatusBadge variant="dot"` instead of `withSummary`. For every detail of a server use `McpServerDetail`, or `McpSettingsPanel` for the whole screen
- A look changes the rows, the transport icon tile (`--ae-entity-list-icon-tile-*`) and Add server above the list (`--ae-entity-list-create-*`, shared by every settings list) through `--ae-entity-list-*` tokens, the status through `--ae-status-badge-*` and the line under the list through `--ae-mcp-server-list-summary-*`. `--ae-mcp-server-list-add-*` and `--ae-mcp-server-list-icon-color` are deprecated aliases that still win when a look sets them
