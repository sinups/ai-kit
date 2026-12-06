# McpServerDetail

McpServerDetail shows an MCP server's status and actions, its tools with annotations, resources, prompts and configuration with masked secrets.

- Page: https://sinups.github.io/ai-kit/docs/mcp-server-detail
- Group: MCP
- Import: `import { McpServerDetail } from "@sinups/ai-kit";`

### When to use

- Everything about one MCP server: status, actions, tools, resources, prompts and configuration
- A settings card for one connected server: put it on `Paper variant="card"` about 560 px wide and pass `enabledSwitch`
- The detail pane next to `McpServerList` in your own MCP screen
- An integration settings card (API key, site address, time zone, option switches) for one server: pass `settings`

### When not to use

- One tool's description and schemas – use `McpToolDetail`
- A list of many servers – use `McpServerList` or `McpSettingsPanel`
- Adding a server or editing its command, URL, env or headers – use `McpServerWizardModal`; `settings` is for options the server itself reads, not for how to launch it
- A general settings page of the app – use `SettingsSection` and `SettingRow`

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

Show one MCP server: name, transport, scope, version and status with Authenticate, Reconnect and Enable/Disable buttons that show a loader while their promise runs and lock the other actions. `enabledSwitch` replaces Enable and Disable with one switch on the right of the header, as in a settings card: it shows the new position while the promise runs, locks the other actions, and appears only when the handler for the next state is passed (`onDisable` for an enabled server, `onEnable` for a disabled one). While `status` is `connecting`, Reconnect, Authenticate and Enable are disabled; Disable stays available. Tabs list tools with behavior annotations (read-only, destructive, idempotent, open world), resources, prompts with their arguments, and the configuration with command, arguments or URL and masked secrets that can be revealed; Edit and Remove live in the configuration tab and Remove asks in a dialog. States: `loading` shows skeleton rows in the lists; a connected server with `toolCount` but no `tools` yet shows skeletons in Tools; a server that is not connected says why instead of an empty list (sign in, enable or connect); `status: "error"` shows the connection error in an alert; `needs-auth` shows a sign-in alert; a rejected action shows a dismissible alert. More than five tools get a search field. `expandableTools` adds a chevron to every tool row that opens its `inputSchema` below the row. The tab is uncontrolled or controlled with `tab` and `onTabChange`; a different `server.id` starts from the Tools tab with no search, open schemas or pending action. In the Modern look the name reads 15/24 medium next to a 40px tile with the transport icon (the transport badge then drops its own icon), the tool, resource and prompt icons take the idle icon color, and tool rows sit on tiles from `EntityList`. Settings form: pass `settings` (`McpServerSettings`: `sections`, `values`, `onSave`) and the tabs give way to a form for the server's own options, such as an integration card with an API key, a site address, a time zone and option switches. Each section is separated by a divider and has an optional `title` and `description`; on a padded card pass the card padding as `settingsDividerInset` (`md` for `Paper p="md"`) so the dividers reach the card edges; a section of one field needs no title, the field label reads as its heading. Field `type`s: `secret` (masked, with a show and hide button, saved as typed; `stored: true` says a secret is already saved: pass `''` as its value, the field shows `labels.settingsSecretStored` as its placeholder, and left empty it passes `required` and reaches `onSave` as `''`, meaning keep the stored one), `text` (saved trimmed), `url` (a fixed `prefix`, `https://` by default, in front of the input and a green check once the address is valid; a typed or pasted `prefix` is dropped, while another `http://` or `https://` scheme, such as `http://localhost:3000/mcp`, stays in the field in place of the prefix and is saved with the address), `select` (`options`, optional `searchable`) and `switch` (label on the left, switch on the right). Every field takes `id`, `label`, optional `description`, `required`, `disabled` and `placeholder`. The form edits a draft over `values`: Save stays disabled until something changes, an empty `required` field or an invalid address blocks Save with an error under the field, Discard changes drops the draft, `onSave` gets every field normalized (switches as booleans, the rest as strings); while it runs the fields lock and Save shows a loader, a rejection keeps the draft and shows the message, a success clears the draft and announces Saved. Pass the saved values back in `values`.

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

#### Settings form: API key, site address, time zone and options

```tsx
import { useState } from "react";
import { Paper } from "@mantine/core";
import {
  McpServerDetail,
  type McpServer,
  type McpServerSettingsSection,
  type McpServerSettingValues,
} from "@sinups/ai-kit";

const sectionsFor = (keySaved: boolean): McpServerSettingsSection[] => [
  {
    id: "key",
    fields: [{ id: "apiKey", type: "secret", label: "API key", placeholder: "Paste an API key", required: true, stored: keySaved }],
  },
  {
    id: "site",
    fields: [
      {
        id: "site",
        type: "url",
        label: "Site address",
        description: "Your store's primary domain from Settings › Domains",
      },
    ],
  },
  {
    id: "zone",
    fields: [
      {
        id: "timeZone",
        type: "select",
        label: "Time zone",
        searchable: true,
        options: [
          { value: "Europe/Berlin", label: "(GMT +01:00) Berlin" },
          { value: "Europe/London", label: "(GMT +00:00) London" },
        ],
      },
    ],
  },
  {
    id: "options",
    title: "Options",
    fields: [
      { id: "syncOrders", type: "switch", label: "Sync orders", description: "Let the agent read new orders" },
      { id: "writeProducts", type: "switch", label: "Edit products" },
    ],
  },
];

export function ShopSettings({
  server,
  apiKeySaved,
  enable,
  disable,
  saveSettings,
}: {
  server: McpServer;
  apiKeySaved: boolean;
  enable: (server: McpServer) => Promise<void>;
  disable: (server: McpServer) => Promise<void>;
  saveSettings: (values: McpServerSettingValues) => Promise<void>;
}) {
  const [keySaved, setKeySaved] = useState(apiKeySaved);
  const [values, setValues] = useState<McpServerSettingValues>({
    apiKey: "",
    site: "lumen-studio.com",
    timeZone: "Europe/Berlin",
    syncOrders: true,
    writeProducts: false,
  });
  return (
    <Paper variant="card" p="md" w={560} maw="100%">
      <McpServerDetail
        server={server}
        enabledSwitch
        onEnable={enable}
        onDisable={disable}
        settings={{
          sections: sectionsFor(keySaved),
          values,
          onSave: async (next) => {
            await saveSettings(next);
            if (next.apiKey) setKeySaved(true);
            setValues({ ...next, apiKey: "" });
          },
        }}
        settingsDividerInset="md"
      />
    </Paper>
  );
}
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
| settings | `McpServerSettings` |  | Shows a settings form (sections of secret, text, url, select and switch fields with Save) in place of the tabs |
| settingsDividerInset | `MantineSpacing` |  | Padding of the card around the detail, for example `md` on `Paper p="md"`: the dividers of the `settings` form reach past it to the card edges |
| labels | `Partial<McpServerDetailLabels>` |  | Button, tab and field overrides |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ← / →: On the tabs: switches between Tools, Resources, Prompts and Configuration
- ↑ / ↓ / Enter: In the tool list: moves between tools and opens one with `onSelectTool`
- Enter / Space: On the schema chevron or a secret's eye button: toggles it
- Space: On the enable switch: enables or disables the server
- Tab: In the settings form: moves through the fields, the show and hide button of a secret, then Discard changes and Save
- Enter: In a text, secret or address field of the settings form: saves, like Save

### Accessibility

- The server name is an `h2` with a status badge that names the state
- A failed connection and a needed sign-in each show an alert with text
- Schema toggles carry `aria-expanded` and labels such as "Show schema: create_issue"
- Secret values are masked; the reveal button is labelled "Show value: KEY"
- The enable switch is a native checkbox with `role="switch"` named by `labels.enabledSwitch` (`Server enabled`); the status word next to the name says the result
- While its own promise runs the switch keeps focus and sets `aria-busy`; further presses are ignored until it settles, and the other actions are locked
- On touch screens the enable switch answers taps across a 40 px high area
- The settings form is a native `form`; each titled section is a `section` named by its heading (`h3`), fields are Mantine inputs with their labels, help text and errors linked by `aria-describedby`, and an invalid field sets `aria-invalid`
- The show and hide button of a secret is focusable and named "Show: API key" or "Hide: API key" (`labels.showSecret`, `labels.hideSecret`)
- The scheme in front of an address and its check mark are decorative; validity is said by the error text under the field
- Saved is announced through a polite live region; a failed save shows an alert with the message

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
- `settings` replaces the tabs: show tools in another view (or another `McpServerDetail` without `settings`) if the person needs both
- Field values live in `settings.values` keyed by field `id`: strings for `secret`, `text`, `url` and `select`, booleans for `switch`. A missing value starts empty or off
- Store `url` values without `prefix` (`lumen-studio.com`); the form shows `prefix` in front and drops it when the person types or pastes it. An address typed with another `http://` or `https://` scheme keeps it (`http://localhost:3000/mcp` reaches `onSave` as typed), so check the scheme on your side if you require https. To build the full address: `getMcpUrlScheme(value) ? value : prefix + value` (`getMcpUrlScheme` and `DEFAULT_MCP_URL_PREFIX` are exported)
- After `onSave` resolves, pass the saved values back in `values` – the form clears its draft and shows them. If you don't, the fields fall back to the old `values`
- Never put a real secret into `values` you got from your server: pass `''` and mark the field `stored: true` once a secret is saved. An empty stored field passes `required` and `onSave` gets `''` for it – keep the old secret then and send a new one only when the value is not empty. Leave `stored` off before the first key is saved, so `required` asks for one; the settings example derives it from an `apiKeySaved` flag your server returns and sets it after a save with a non-empty key
- Inside a padded card pass the card padding as `settingsDividerInset` (`"md"` for `Paper p="md"`) so the dividers reach the card edges; the token `--ae-mcp-server-detail-settings-divider-inset` is for looks
