# McpDiscoveredServers

Ask the user to approve MCP servers that a project configuration adds, before any of them runs.

- Page: https://sinups.github.io/ai-kit/docs/mcp-discovered-servers
- Group: MCP
- Import: `import { McpDiscoveredServers } from "@sinups/ai-kit";`

### When to use

- A prompt when project configuration declares MCP servers the person hasn't approved yet
- Approving a subset of found servers and rejecting the rest

### When not to use

- Servers already approved – use `McpServerList`
- Importing from another client – use `McpImportDialog`

### Usage

```tsx
import { McpDiscoveredServers, type McpDiscoveredServer } from "@sinups/ai-kit";

const discovered: McpDiscoveredServer[] = [
  { id: "filesystem", name: "filesystem", transport: "stdio", command: "npx", args: ["-y", "mcp-filesystem", "./docs"], source: ".mcp.json" },
  { id: "errors", name: "errors", transport: "http", url: "https://errors.example.com/mcp", source: ".mcp.json" },
];

export function Example({
  approve,
  reject,
}: {
  approve: (servers: McpDiscoveredServer[]) => Promise<void>;
  reject: (servers: McpDiscoveredServer[]) => Promise<void>;
}) {
  return <McpDiscoveredServers servers={discovered} onApprove={approve} onReject={reject} />;
}
```

### Data model

```tsx
type McpTransport = "stdio" | "http" | "sse";

interface McpDiscoveredServer {
  id: string;          // stable id in the list; defaultSelectedIds and React keys use it
  name: string;        // server name as written in the configuration
  transport: McpTransport;
  command?: string;    // stdio: the executable, for example "npx"
  args?: string[];     // stdio: its arguments – the row shows command and args joined by spaces
  url?: string;        // http and sse: the endpoint – the row shows it instead of the command
  env?: { key: string; value: string }[];      // passed through, not shown
  headers?: { key: string; value: string }[];  // passed through, not shown
  source: string;      // file the server was found in, for example ".mcp.json" – second line of the row
}

interface McpDiscoveredServersProps {
  servers: McpDiscoveredServer[];                                   // undecided servers; [] renders nothing
  onApprove: (servers: McpDiscoveredServer[]) => void | Promise<void>; // the selected ones
  onReject?: (servers: McpDiscoveredServer[]) => void | Promise<void>; // every listed one; no Reject button without it
  defaultSelectedIds?: string[];                                    // all selected when omitted
  labels?: Partial<Omit<McpDiscoveredServersLabels, "title">> & {
    title?: string | ((count: number) => string);                   // see Labels
  };
  className?: string;
  style?: React.CSSProperties;
}
```

### Notes

Ask the user to approve MCP servers that a project configuration adds, before any of them runs. Pass only servers the user has not decided on yet; with an empty list nothing renders, so remove servers from the list once the decision is saved. All servers are selected by default (`defaultSelectedIds` changes that); a row or its checkbox toggles it, Select all turns indeterminate for a partial selection, and the "N selected" count is announced politely. `onApprove` receives the selected servers; `onReject` receives every listed server and the Reject button appears only when it is set. Both buttons show a loader while the promise is pending and lock the other one, and a rejection is shown in a dismissible alert with the error message (or `labels.error` when the rejection has none). The title counts the servers: `labels.title` for two or more, `labels.titleOne` for one ("Found 1 new MCP server in this project"). It is a standalone block in a page or a chat, so it draws its own card: a bordered card in Default; in Modern a raised card without a border, a 15px title, hairlines under the header and above a 44px footer that holds the count, a ringed surface Reject button and the ink Approve button. When the footer is too narrow the buttons drop to their own line. Works in a 360px widget and on a settings page.

### Labels

`labels` takes any subset of `McpDiscoveredServersLabels`; the English defaults are exported as `DEFAULT_MCP_DISCOVERED_SERVERS_LABELS`. `title: string` – `Found {count} new MCP servers in this project`, the title for two or more servers and the name of the server group; in `labels` it may also be a function `(count: number) => string`, which is then used for every count, one included. `titleOne: string` – `Found {count} new MCP server in this project`, the title for one server; it is used when you do not override `title`, or when you set it together with `title` – a translated `title` alone is used for one server too, so a translation never falls back to English. `description: string` – the warning under the title. `selectAll: string` – `Select all`. `approve: string` – `Approve selected`. `reject: string` – `Reject`. `selected: string` – `{count} selected`, the live count in the footer. `error: string` – `Could not save the decision`, shown when a rejected promise carries no message. `dismiss: string` – `Dismiss`, the name of the alert's close button. `transports: Record<McpTransport, string>` – `{ stdio: "stdio", http: "HTTP", sse: "SSE" }`, the transport badge; pass the whole object. Compatibility: `DEFAULT_MCP_DISCOVERED_SERVERS_LABELS.title` stays a string template (the singular is the separate `titleOne` key), so code that reads the default as a string or extracts it for translation keeps working; a host that passes `title` as a string or as a function keeps working too.

### Examples

#### Wide

```tsx
<McpDiscoveredServers servers={pending} onApprove={approve} onReject={reject} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <McpDiscoveredServers servers={pending} onApprove={approve} onReject={reject} />
</div>
```

#### Saving fails

```tsx
<McpDiscoveredServers
  servers={pending}
  onApprove={() => Promise.reject(new Error("Could not write .agent/settings.local.json"))}
  onReject={reject}
/>
```

#### One server

```tsx
<McpDiscoveredServers
  servers={[
    {
      id: "errors",
      name: "errors",
      transport: "http",
      url: "https://errors.example.com/mcp",
      source: ".mcp.json",
    },
  ]}
  onApprove={approve}
  onReject={reject}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| servers (required) | `McpDiscoveredServer[]` |  | Servers found in project configuration that the user has not approved or rejected yet; nothing renders when empty |
| onApprove (required) | `(servers: McpDiscoveredServer[]) => void \| Promise<void>` |  | Called with the selected servers; the buttons show a loader until the promise settles |
| onReject | `(servers: McpDiscoveredServer[]) => void \| Promise<void>` |  | Called with all listed servers, selected or not, to dismiss the prompt; the Reject button is hidden when omitted |
| defaultSelectedIds | `string[]` |  | Ids selected initially, all servers by default; servers added to the list later start selected |
| labels | `McpDiscoveredServersLabelOverrides` |  | Button and message overrides; `title` may also be a function of the server count for plural forms |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Space: On a checkbox: selects or deselects the server
- Enter / Space: On a server row: toggles its selection

### Accessibility

- The rows sit in a `group` labelled with the title; each checkbox is labelled with the server name
- Select all is `indeterminate` when only some servers are selected
- The "N selected" count is a polite live region
- The description warns that project servers can run commands on the machine

### Motion

- Approve and Reject show a loader while their promise runs

### Responsive behavior

- Fills its container; each row shows the command or URL and the source file on two lines
- In Modern the footer is at least 44 px tall, with the count on the left and the buttons on the right
- When the count and the buttons do not fit on one line the buttons move to their own line on the right, in both looks
- On touch screens the checkbox of every row has a 40 px target
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Renders nothing when `servers` is empty – mount it unconditionally and drop servers from the list once the decision is saved
- `onApprove` receives the selected servers; `onReject` receives every listed server
- All servers start selected unless `defaultSelectedIds` says otherwise
- Translate the title with `labels.title` (two or more, `{count}` template) and `labels.titleOne` (one server); for languages with more plural forms pass `title` as a function `(count) => string`, which then covers every count
- Shape of a server: `{ id, name, transport: "stdio" | "http" | "sse", command?, args?, url?, source }` – stdio rows show `command` and `args`, http and sse rows show `url`; `source` is the file it came from
