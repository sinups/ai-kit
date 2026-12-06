import type { ComponentBlock, ComponentDoc } from "@/app/data/component-docs";
import { CONFIG_EXTRA_COMPONENT_DOCS } from "@/app/data/component-docs-config";
import { MCP_COMPONENT_DOCS } from "@/app/data/component-docs-settings";
import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

const BASE = [...MCP_COMPONENT_DOCS, ...CONFIG_EXTRA_COMPONENT_DOCS];

function revise(name: string, usage: string, examples: ComponentBlock[] = []): ComponentDoc {
  const base = BASE.find((doc) => doc.name === name);
  if (!base) throw new Error(`No base docs for ${name}`);
  const blocks = (base.blocks ?? []).map((block) =>
    block.type === "usage" ? { ...block, content: usage } : block,
  );
  return { ...base, blocks: [...blocks, ...examples] };
}

function withBlocksAfterUsage(doc: ComponentDoc, extra: ComponentBlock[]): ComponentDoc {
  const blocks = doc.blocks ?? [];
  const at = blocks.findIndex((block) => block.type === "usage") + 1;
  return { ...doc, blocks: [...blocks.slice(0, at), ...extra, ...blocks.slice(at)] };
}

function withCode(doc: ComponentDoc, content: string): ComponentDoc {
  return {
    ...doc,
    blocks: (doc.blocks ?? []).map((block) => (block.type === "code" ? { ...block, content } : block)),
  };
}

const MCP_SERVER_DETAIL_CODE = `"use client";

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
}`;

export const docs: UnitDocs = [
  revise(
    "McpSettingsPanel",
    "Drop in a complete MCP settings screen. It combines `McpServerList`, `McpServerDetail`, `McpToolDetail` and the add/edit `McpServerWizardModal` inside `MasterDetail`: list and detail side by side from 720px of its own width, one pane with back navigation below. Everything is data and callbacks: pass `servers` from your MCP client, return promises from actions to show pending states and errors; omit a callback to hide its action. States: `loading` shows skeleton rows in the list, `error` replaces the list with an alert and a Retry button (`onRetry`), no servers shows the empty list with Add server, and nothing selected on a wide screen shows a \"Select a server\" placeholder. Selection is uncontrolled or controlled with `selectedId` and `onSelectedIdChange`; an open tool closes when the selection moves to another server, and when the selected server leaves `servers` (removed in the panel or by the host, also during a refetch with `loading`) the selection clears and `onSelectedIdChange(null)` is called once loading ends; a controlled id that is not in the list yet is kept until it arrives. `withSummary` adds a \"2 of 4 connected\" line under the list; left unset it follows the look: shown in Modern as the hairline footer of the list, hidden in Default. `getRowProps` reaches the rows of the list and `labels.masterDetail` covers the back button and the empty detail. The panel is part of a host surface (a settings modal or page), so it draws no card of its own; in the Modern look the list pane gets 8px of padding on every side, and the detail 12px, like the agent and skill panes of `AgentsSettingsPanel` and `SkillsSettingsPanel`, the server name reads 15px and its transport sits on a tile. Fills the parent height.",
    [
      {
        type: "example",
        title: "Loading and error",
        previewId: "McpSettingsPanel/states",
        code: `<>
  <McpSettingsPanel servers={[]} loading />
  <McpSettingsPanel servers={[]} error="Could not read ~/.agent/mcp.json" onRetry={reload} />
</>`,
      },
    ],
  ),
  withCode(revise(
    "McpServerDetail",
    "Show one MCP server: name, transport, scope, version and status with Authenticate, Reconnect and Enable/Disable buttons that show a loader while their promise runs and lock the other actions. `enabledSwitch` replaces Enable and Disable with one switch on the right of the header, as in a settings card: it shows the new position while the promise runs, locks the other actions, and appears only when the handler for the next state is passed (`onDisable` for an enabled server, `onEnable` for a disabled one). While `status` is `connecting`, Reconnect, Authenticate and Enable are disabled; Disable stays available. Tabs list tools with behavior annotations (read-only, destructive, idempotent, open world), resources, prompts with their arguments, and the configuration with command, arguments or URL and masked secrets that can be revealed; Edit and Remove live in the configuration tab and Remove asks in a dialog. States: `loading` shows skeleton rows in the lists; a connected server with `toolCount` but no `tools` yet shows skeletons in Tools; a server that is not connected says why instead of an empty list (sign in, enable or connect); `status: \"error\"` shows the connection error in an alert; `needs-auth` shows a sign-in alert; a rejected action shows a dismissible alert. More than five tools get a search field. `expandableTools` adds a chevron to every tool row that opens its `inputSchema` below the row. The tab is uncontrolled or controlled with `tab` and `onTabChange`; a different `server.id` starts from the Tools tab with no search, open schemas or pending action. In the Modern look the name reads 15/24 medium next to a 40px tile with the transport icon (the transport badge then drops its own icon), the tool, resource and prompt icons take the idle icon color, and tool rows sit on tiles from `EntityList`. Settings form: pass `settings` (`McpServerSettings`: `sections`, `values`, `onSave`) and the tabs give way to a form for the server's own options, such as an integration card with an API key, a site address, a time zone and option switches. Each section is separated by a divider and has an optional `title` and `description`; on a padded card pass the card padding as `settingsDividerInset` (`md` for `Paper p=\"md\"`) so the dividers reach the card edges; a section of one field needs no title, the field label reads as its heading. Field `type`s: `secret` (masked, with a show and hide button, saved as typed; `stored: true` says a secret is already saved: pass `''` as its value, the field shows `labels.settingsSecretStored` as its placeholder, and left empty it passes `required` and reaches `onSave` as `''`, meaning keep the stored one), `text` (saved trimmed), `url` (a fixed `prefix`, `https://` by default, in front of the input and a green check once the address is valid; a typed or pasted `prefix` is dropped, while another `http://` or `https://` scheme, such as `http://localhost:3000/mcp`, stays in the field in place of the prefix and is saved with the address), `select` (`options`, optional `searchable`) and `switch` (label on the left, switch on the right). Every field takes `id`, `label`, optional `description`, `required`, `disabled` and `placeholder`. The form edits a draft over `values`: Save stays disabled until something changes, an empty `required` field or an invalid address blocks Save with an error under the field, Discard changes drops the draft, `onSave` gets every field normalized (switches as booleans, the rest as strings); while it runs the fields lock and Save shows a loader, a rejection keeps the draft and shows the message, a success clears the draft and announces Saved. Pass the saved values back in `values`.",
    [
      {
        type: "example",
        title: "Settings card with an enable switch",
        previewId: "McpServerDetail/card",
        code: `<Paper variant="card" p="md" w={560} maw="100%">
  <McpServerDetail
    server={git}
    enabledSwitch
    expandableTools
    onEnable={enable}
    onDisable={disable}
    onReconnect={reconnect}
  />
</Paper>`,
      },
      {
        type: "example",
        title: "Settings form: API key, site address, time zone and options",
        previewId: "McpServerDetail/settings",
        code: `import { useState } from "react";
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
}`,
      },
      {
        type: "example",
        title: "Loading",
        previewId: "McpServerDetail/loading",
        code: `<McpServerDetail server={git} loading onReconnect={reconnect} onDisable={disable} />`,
      },
      {
        type: "example",
        title: "Schemas in the list",
        previewId: "McpServerDetail/expandable",
        code: `<McpServerDetail server={git} expandableTools onSelectTool={openTool} />`,
      },
    ],
  ), MCP_SERVER_DETAIL_CODE),
  revise(
    "McpToolDetail",
    "Document one MCP tool from `tools/list`: title and raw name, the server it comes from, behavior annotations with explanations in tooltips, the description with its line breaks, and `SchemaView` tables for `inputSchema` and `outputSchema`. A tool without `inputSchema` reads \"This tool takes no arguments\"; the Output section appears only with `outputSchema`. Add `onTry` to offer running the tool and `onBack` to return to the server. In the Modern look the tool name reads 15/24 medium and Input and Output become small uppercase labels, so the name stays the largest text, and Try tool is a quiet surface button with a ring instead of an accent tint; in Default they keep the 12px heading style of the kit. Long names without spaces wrap instead of running out of the panel.",
  ),
  revise(
    "McpServerWizard",
    "Add or edit an MCP server in four steps: Basics (unique name, scope, transport), Connection (command and arguments for stdio, validated URL for HTTP and SSE), Environment or Headers with secrets, and Review. Pasting a full command line into an empty Command field, or over the whole selected command, splits it into the command and its arguments and replaces the arguments with the pasted ones. `onSubmit` receives a normalized `McpServerDraft`; while it runs the main button shows the submitting state, and a rejected promise is shown under the step with the values kept. With `initialServer` the wizard edits: every step can be opened directly and Save validates them all. Use `McpServerWizard` inline or `McpServerWizardModal`, which closes after a successful submit. The look of the steps, fields and footer comes from `Wizard` and the theme in both looks; the wizard draws no card of its own, so place the inline form on a `Paper` or in a modal.",
  ),
  revise(
    "McpImportDialog",
    "Import MCP servers found in another client's configuration. Every candidate is selected initially and shows its transport and target (command or URL). Names that collide with `existingNames` (case-insensitive) get a `_1`, `_2` suffix, marked Renamed, and stay editable; invalid, taken or duplicate names block the Import button with a message under the field. `onImport` receives the selected servers with their final names. While its promise is pending the button shows a loader and the inputs are disabled; a rejection keeps the dialog open with the message in an alert; on success the dialog closes. With an empty `servers` list the dialog shows an empty state. When `servers` changes while the dialog is open, names and selection are worked out again for the new list. The rename and validation rules are exported as `resolveImportNames` and `validateImportNames`, so you can apply the same rules on the server side. The modal, fields and buttons take both looks from the theme.",
  ),
  withBlocksAfterUsage(
    revise(
      "McpDiscoveredServers",
      "Ask the user to approve MCP servers that a project configuration adds, before any of them runs. Pass only servers the user has not decided on yet; with an empty list nothing renders, so remove servers from the list once the decision is saved. All servers are selected by default (`defaultSelectedIds` changes that); a row or its checkbox toggles it, Select all turns indeterminate for a partial selection, and the \"N selected\" count is announced politely. `onApprove` receives the selected servers; `onReject` receives every listed server and the Reject button appears only when it is set. Both buttons show a loader while the promise is pending and lock the other one, and a rejection is shown in a dismissible alert with the error message (or `labels.error` when the rejection has none). The title counts the servers: `labels.title` for two or more, `labels.titleOne` for one (\"Found 1 new MCP server in this project\"). It is a standalone block in a page or a chat, so it draws its own card: a bordered card in Default; in Modern a raised card without a border, a 15px title, hairlines under the header and above a 44px footer that holds the count, a ringed surface Reject button and the ink Approve button. When the footer is too narrow the buttons drop to their own line. Works in a 360px widget and on a settings page.",
      [
        {
          type: "example",
          title: "One server",
          previewId: "McpDiscoveredServers/one",
          code: `<McpDiscoveredServers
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
/>`,
        },
      ],
    ),
    [
      {
        type: "code",
        title: "Data model",
        content: `type McpTransport = "stdio" | "http" | "sse";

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
}`,
      },
      {
        type: "usage",
        title: "Labels",
        content:
          "`labels` takes any subset of `McpDiscoveredServersLabels`; the English defaults are exported as `DEFAULT_MCP_DISCOVERED_SERVERS_LABELS`. `title: string` – `Found {count} new MCP servers in this project`, the title for two or more servers and the name of the server group; in `labels` it may also be a function `(count: number) => string`, which is then used for every count, one included. `titleOne: string` – `Found {count} new MCP server in this project`, the title for one server; it is used when you do not override `title`, or when you set it together with `title` – a translated `title` alone is used for one server too, so a translation never falls back to English. `description: string` – the warning under the title. `selectAll: string` – `Select all`. `approve: string` – `Approve selected`. `reject: string` – `Reject`. `selected: string` – `{count} selected`, the live count in the footer. `error: string` – `Could not save the decision`, shown when a rejected promise carries no message. `dismiss: string` – `Dismiss`, the name of the alert's close button. `transports: Record<McpTransport, string>` – `{ stdio: \"stdio\", http: \"HTTP\", sse: \"SSE\" }`, the transport badge; pass the whole object. Compatibility: `DEFAULT_MCP_DISCOVERED_SERVERS_LABELS.title` stays a string template (the singular is the separate `titleOne` key), so code that reads the default as a string or extracts it for translation keeps working; a host that passes `title` as a string or as a function keeps working too.",
      },
    ],
  ),
  revise(
    "McpConfigWarnings",
    "List problems found while reading MCP configuration files, usually above McpServerList. Warnings are grouped by file with the field path, a kind badge and the message; exact duplicates are shown once. Known kinds are `duplicate-name`, `unknown-field` and `invalid-value`; any other string is accepted and shown as is unless you add a label for it in `labels.kinds`. With no warnings nothing renders. `onOpenFile` adds an Open file button to each group; on narrow widths it moves under the file name. In Default each file group has a warning-colored edge and the count line is warning-colored; in Modern the count line reads in the text color next to the warning icon, each file group sits in a light well with a hairline ring, and the count and kind badges take the warning tone of the kit at 4.5:1 or more. The grouping is exported as `groupConfigWarnings`.",
  ),
  revise(
    "McpToolAnnotationBadges",
    "Show the behavior hints an MCP server declares for a tool: read-only, destructive, idempotent and open world, mapped from `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint` with the defaults of the MCP specification. A tool is read-only only when `readOnlyHint` is true; otherwise it is destructive unless `destructiveHint` is false and idempotent only when `idempotentHint` is true. Open world shows unless `openWorldHint` is false, so a tool without annotations shows destructive and open world. In Default the badges are Mantine light badges in teal, red, gray and blue; in Modern they take the status tones of the kit: read-only green, destructive red and open world blue, while idempotent keeps the gray badge. Every badge carries `data-annotation` with its kind. `withTooltips` adds a one-line explanation to each badge; `labels` replaces the label and description of every kind (defaults are in `DEFAULT_MCP_TOOL_ANNOTATION_LABELS`). McpToolDetail and McpServerDetail use it; use it in your own tool lists and approval prompts. `getMcpToolAnnotationKinds` returns the kinds without rendering.",
  ),
  revise(
    "McpTransportIcon",
    "Icon for an MCP transport: a terminal for `stdio`, a globe for `http` and a broadcast icon for `sse`. `size` is in px, 16 by default; it takes the current text color, and in the Modern look the theme draws it with the thinner kit stroke. The icon is decorative (`aria-hidden`), so put the transport name next to it. The MCP list, detail, wizard, import and discovery components use it; `McpServerDetail` puts it on a tile next to the server name in Modern.",
  ),
];

export const guides: UnitGuides = {
  McpSettingsPanel: {
    accessibility: [
      "Server status is written in a status badge next to the name, with an icon",
      "Every row action and Remove go through labelled buttons; Remove asks in a dialog that names the server",
      "Secret environment values and headers are masked until revealed with a labelled toggle",
      "The transport tile next to the server name in Modern is decorative and hidden from assistive technology",
    ],
    notesForAi: [
      "Each action appears only with its handler: `onAdd`, `onUpdate`, `onReconnect`, `onAuthenticate`, `onEnable`, `onDisable`, `onRemove`",
      "`onAdd` and `onUpdate` receive an `McpServerDraft`; resolve to close the wizard, reject to show the message",
      "Feed live `status`, `tools`, `resources` and `prompts` from your MCP client – the panel doesn't connect to servers itself",
      "When the selected server leaves `servers`, also during a refetch with `loading`, the selection clears and `onSelectedIdChange(null)` is called once loading ends; a controlled `selectedId` that moves to another server closes an open tool",
      "`withSummary` unset follows the look (summary line in Modern only); `true` or `false` forces it in both looks",
      "Put the panel in a container with a height and on the host surface – it draws no card of its own",
    ],
  },
  McpServerDetail: {
    whenToUse: [
      "Everything about one MCP server: status, actions, tools, resources, prompts and configuration",
      "A settings card for one connected server: put it on `Paper variant=\"card\"` about 560 px wide and pass `enabledSwitch`",
      "The detail pane next to `McpServerList` in your own MCP screen",
      "An integration settings card (API key, site address, time zone, option switches) for one server: pass `settings`",
    ],
    whenNotToUse: [
      "One tool's description and schemas – use `McpToolDetail`",
      "A list of many servers – use `McpServerList` or `McpSettingsPanel`",
      "Adding a server or editing its command, URL, env or headers – use `McpServerWizardModal`; `settings` is for options the server itself reads, not for how to launch it",
      "A general settings page of the app – use `SettingsSection` and `SettingRow`",
    ],
    keyboard: [
      { keys: ["←", "→"], action: "On the tabs: switches between Tools, Resources, Prompts and Configuration" },
      { keys: ["↑", "↓", "Enter"], action: "In the tool list: moves between tools and opens one with `onSelectTool`" },
      { keys: ["Enter", "Space"], action: "On the schema chevron or a secret's eye button: toggles it" },
      { keys: ["Space"], action: "On the enable switch: enables or disables the server" },
      { keys: ["Tab"], action: "In the settings form: moves through the fields, the show and hide button of a secret, then Discard changes and Save" },
      { keys: ["Enter"], action: "In a text, secret or address field of the settings form: saves, like Save" },
    ],
    accessibility: [
      "The server name is an `h2` with a status badge that names the state",
      "A failed connection and a needed sign-in each show an alert with text",
      "Schema toggles carry `aria-expanded` and labels such as \"Show schema: create_issue\"",
      "Secret values are masked; the reveal button is labelled \"Show value: KEY\"",
      "The enable switch is a native checkbox with `role=\"switch\"` named by `labels.enabledSwitch` (`Server enabled`); the status word next to the name says the result",
      "While its own promise runs the switch keeps focus and sets `aria-busy`; further presses are ignored until it settles, and the other actions are locked",
      "On touch screens the enable switch answers taps across a 40 px high area",
      "The settings form is a native `form`; each titled section is a `section` named by its heading (`h3`), fields are Mantine inputs with their labels, help text and errors linked by `aria-describedby`, and an invalid field sets `aria-invalid`",
      "The show and hide button of a secret is focusable and named \"Show: API key\" or \"Hide: API key\" (`labels.showSecret`, `labels.hideSecret`)",
      "The scheme in front of an address and its check mark are decorative; validity is said by the error text under the field",
      "Saved is announced through a polite live region; a failed save shows an alert with the message",
    ],
    motion: [
      "The schema chevron turns over 360 ms on the kit easing in both looks (Default used 150 ms ease before); under `prefers-reduced-motion` it flips without turning",
      "On touch screens the schema toggle is a 40 px target, and the secret reveal toggle and the tabs keep a 40 px hit area",
      "Action buttons show a loader while their promise runs; a connecting server shows a spinning loader in its badge",
    ],
    responsive: [
      "Below 480 px of its own width tab icons are hidden and the configuration switches to a vertical list",
      "The tab bar scrolls sideways instead of wrapping and fades out at the edge that has more tabs behind it; long names, commands, URLs and errors wrap anywhere",
      "In a tool row narrower than 20rem the Default look moves the annotation badges under the tool name; Modern keeps them on the right and wraps them inside 40% of the row, so the name keeps two readable lines",
      "In Modern the name sits next to a 40 px transport tile and reads 15 px",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Tool badges follow the MCP specification defaults: no annotations means destructive and open world",
      "stdio servers show `command`, `args` and `env`; Streamable HTTP and SSE servers show `url` and `headers`",
      "When a tab has nothing loaded and the server isn't `connected`, it says why instead of showing an empty list",
      "Leave `tools` undefined and set `toolCount` while tools load – the tab shows skeletons",
      "Switching to a server with another `id` starts fresh: Tools tab, no search, no open schemas, no pending action",
      "`enabledSwitch` needs both `onEnable` and `onDisable` to work both ways; with only one handler the switch shows only in the state that handler leaves",
      "Return promises from `onEnable` and `onDisable`: the switch shows the new position until the promise settles, then follows `server.status`. A rejection puts the switch back and shows the message. The switch is not disabled by its own pending action, so keyboard focus stays on it; it is disabled only while Authenticate or Reconnect runs",
      "Set `status: \"connecting\"` while you reconnect: Reconnect, Authenticate and Enable are disabled until you set the final status",
      "The detail draws no card of its own; for a standalone settings card wrap it in `Paper variant=\"card\" p=\"md\"` about 560 px wide",
      "`settings` replaces the tabs: show tools in another view (or another `McpServerDetail` without `settings`) if the person needs both",
      "Field values live in `settings.values` keyed by field `id`: strings for `secret`, `text`, `url` and `select`, booleans for `switch`. A missing value starts empty or off",
      "Store `url` values without `prefix` (`lumen-studio.com`); the form shows `prefix` in front and drops it when the person types or pastes it. An address typed with another `http://` or `https://` scheme keeps it (`http://localhost:3000/mcp` reaches `onSave` as typed), so check the scheme on your side if you require https. To build the full address: `getMcpUrlScheme(value) ? value : prefix + value` (`getMcpUrlScheme` and `DEFAULT_MCP_URL_PREFIX` are exported)",
      "After `onSave` resolves, pass the saved values back in `values` – the form clears its draft and shows them. If you don't, the fields fall back to the old `values`",
      "Never put a real secret into `values` you got from your server: pass `''` and mark the field `stored: true` once a secret is saved. An empty stored field passes `required` and `onSave` gets `''` for it – keep the old secret then and send a new one only when the value is not empty. Leave `stored` off before the first key is saved, so `required` asks for one; the settings example derives it from an `apiKeySaved` flag your server returns and sets it after a save with a non-empty key",
      "Inside a padded card pass the card padding as `settingsDividerInset` (`\"md\"` for `Paper p=\"md\"`) so the dividers reach the card edges; the token `--ae-mcp-server-detail-settings-divider-inset` is for looks",
    ],
  },
  McpToolDetail: {
    accessibility: [
      "The tool name is an `h3`; Input and Output are `h4` headings, shown as small uppercase labels in Modern",
      "Annotations are text badges; their descriptions appear in tooltips on hover and focus",
      "The raw tool name is shown in code when it differs from `title`",
    ],
    responsive: [
      "Fills its container; long descriptions keep their line breaks and long names wrap",
      "Schema tables come from `SchemaView` and scroll sideways when narrow",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  McpServerWizard: {
    responsive: [
      "Steps show as a row from 420 px of wizard width and collapse into a compact \"Step 2 of 4\" header below",
      "`McpServerWizardModal` goes full screen on phones",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Transports are the MCP ones: `stdio` asks for a command, `http` (Streamable HTTP) and `sse` for an http(s) URL",
      "Pasting a whole command line into an empty Command field, or over the whole selected command, splits it and replaces the arguments",
      "`onSubmit` receives a normalized draft: stdio keeps `env` and drops `url` and headers, remote transports the reverse",
      "Pass `existingNames` – names are compared without case, the edited server's own name is ignored",
      "Every step opens with a heading and a line from `labels` (`basicsHeading`, `connectionHeading`, `environmentHeading`, `headersHeading`, `reviewHeading` and their descriptions); translate them with the field labels",
      "The review is a `WizardReview`: each row has Edit that returns to its step",
    ],
  },
  McpImportDialog: {
    notesForAi: [
      "Every server starts selected; names that collide with `existingNames` become `name_1`, `name_2`",
      "`onImport` receives the selected candidates with their final names",
      "`sourceLabel` names the other client in the title and description",
      "A new `servers` list while the dialog is open resets names and selection for that list",
    ],
  },
  McpDiscoveredServers: {
    accessibility: [
      "The rows sit in a `group` labelled with the title; each checkbox is labelled with the server name",
      "Select all is `indeterminate` when only some servers are selected",
      "The \"N selected\" count is a polite live region",
      "The description warns that project servers can run commands on the machine",
    ],
    notesForAi: [
      "Renders nothing when `servers` is empty – mount it unconditionally and drop servers from the list once the decision is saved",
      "`onApprove` receives the selected servers; `onReject` receives every listed server",
      "All servers start selected unless `defaultSelectedIds` says otherwise",
      "Translate the title with `labels.title` (two or more, `{count}` template) and `labels.titleOne` (one server); for languages with more plural forms pass `title` as a function `(count) => string`, which then covers every count",
      "Shape of a server: `{ id, name, transport: \"stdio\" | \"http\" | \"sse\", command?, args?, url?, source }` – stdio rows show `command` and `args`, http and sse rows show `url`; `source` is the file it came from",
    ],
    responsive: [
      "Fills its container; each row shows the command or URL and the source file on two lines",
      "In Modern the footer is at least 44 px tall, with the count on the left and the buttons on the right",
      "When the count and the buttons do not fit on one line the buttons move to their own line on the right, in both looks",
      "On touch screens the checkbox of every row has a 40 px target",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  McpConfigWarnings: {
    accessibility: [
      "Each file is a `section` labelled with the file path",
      "The kind of every warning is written in a badge; icons are `aria-hidden`",
      "In Modern the badge text keeps at least 4.5:1 against its tint in light and dark",
      "The warning is carried by the icon and the words, not by color alone",
    ],
    responsive: [
      "When the file name and Open file do not fit on one line, Open file moves under the name on the right, in both looks",
      "Very long paths wrap anywhere instead of running out of the group",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  McpToolAnnotationBadges: {
    accessibility: [
      "Every badge is a word, not only a color",
      "With `withTooltips` a description appears on hover and focus",
      "In Modern the badge text keeps at least 4.5:1 against its tint in light and dark",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "McpServerDetail",
      description:
        "Fix: the default placeholder of a stored secret is `Saved. Paste to replace`, so it fits at 360px. Docs: the settings example derives `stored` from a saved-key flag, and the notes show how to build a full address from a `url` value",
    },
    {
      name: "McpServerDetail",
      description:
        "Modern look: the server name reads 15/24 medium next to a 40px tile with the transport icon, and the tool, resource and prompt icons take the idle icon color, and the transport badge drops its icon because the tile shows it. In both looks the schema chevron turns over 360 ms on the kit easing instead of 150 ms ease, and on touch screens the schema toggle is a 40px target and each tab is at least 40px wide. In both looks the tab bar fades out at the edge that still has tabs to scroll to. Modern: in a row narrower than 20rem the annotation badges wrap inside 40% of the row instead of squeezing the tool name to one word. In both looks a different `server.id` now starts from the Tools tab with no tool search, open schemas, open Remove dialog or pending action left from the previous server. In both looks Reconnect, Authenticate and Enable are disabled while the server is `connecting`, as they already were in McpServerList. New optional prop `enabledSwitch` and label `enabledSwitch`: one switch instead of the Enable and Disable buttons; while its own promise runs it stays focusable with `aria-busy` and ignores further presses. New optional prop `settings` (`McpServerSettings`): a settings form in place of the tabs with sections of secret, text, address, select and switch fields, validation and Save; new labels `settingsSave`, `settingsDiscard`, `settingsSaved`, `settingsRequired`, `settingsInvalidUrl`, `settingsSaveFailed`, `showSecret`, `hideSecret`, `settingsSecretStored`. A `secret` field takes `stored: true` for a secret saved on the host side: left empty it passes `required` and reaches `onSave` as `''`. A `url` field drops only its own `prefix` and keeps another `http://` or `https://` scheme the person typed (`http://localhost:3000/mcp`), showing it in place of the prefix; the exported `stripMcpUrlPrefix(value, prefix?)` now strips only that prefix instead of any scheme. New optional prop `settingsDividerInset` (a Mantine spacing, the card padding) lets the settings dividers reach the card edges without a CSS variable cast. Without `settings` nothing changes",
    },
    {
      name: "McpToolDetail",
      description:
        "Modern look: the tool name reads 15/24 medium, Input and Output become small uppercase labels and Try tool becomes a quiet surface button. In both looks a long tool name without spaces wraps instead of running out of the panel",
    },
    {
      name: "McpSettingsPanel",
      description:
        "Modern look: the list pane has 8px 4px of padding and the detail 12px 16px 16px. In both looks an open tool closes when a controlled `selectedId` moves to another server, instead of showing the same-named tool of the new server; when the selected server leaves `servers` the selection clears and `onSelectedIdChange(null)` is called, also when it left during a refetch with `loading`. New optional prop `withSummary`; unset, Modern shows the connected count under the list",
    },
    {
      name: "McpSettingsPanel",
      description:
        "Modern look (settings coherence): the server list pane has 8px of padding on every side (was 8px 4px) and the detail 12px (was 12px 16px 16px; now read from the kit token `--ae-detail-pad`), so search, rows, divider and the detail header line up with the agent and skill panes when the three panels share one settings modal. Default is unchanged",
    },
    {
      name: "McpDiscoveredServers",
      description:
        "Modern look: a raised card without a border on the tool surface, a 15px title, hairlines under the header and above a 44px footer (52px on touch) with the count and the buttons, and Reject is a ringed surface button that keeps its surface while disabled or loading. In both looks the selected count is a polite live region, the footer wraps the buttons to their own line instead of overflowing at 360px, and on touch screens the row checkbox has a 40px target. In both looks the default title reads \"Found 1 new MCP server\" for a single server: new label `titleOne` (string, `{count}` template), and `labels.title` also accepts a function of the count for plural forms. `DEFAULT_MCP_DISCOVERED_SERVERS_LABELS.title` stays the same string; a host that overrides only `title` sees its own text for one server as before",
    },
    {
      name: "McpConfigWarnings",
      description:
        "Modern look: the count line reads in the text color next to the warning icon and each file group sits in a light well with a hairline ring instead of a warning-colored edge, and the count and kind badges take the warning tone at 4.5:1 or more. In both looks Open file moves under the file name on narrow widths instead of being clipped",
    },
    {
      name: "McpToolAnnotationBadges",
      description:
        "Modern look: read-only, destructive and open world take the green, red and blue status tones of the kit; every badge carries `data-annotation`",
    },
    {
      name: "McpImportDialog",
      description:
        "Fix: A new `servers` list while the dialog is open now resets names and selection for that list, so servers that arrive later are selected and renamed like the first ones",
    },
    {
      name: "McpServerWizard",
      description:
        "Fix: Pasting a full command line over the whole selected command now replaces the arguments instead of appending the pasted ones to the old arguments. Settings flow made one with the other wizards: every step opens with a heading and a sentence (new labels `basicsHeading`, `connectionHeading`, `environmentHeading`, `headersHeading`, `reviewHeading`, `reviewDescription`; `basicsDescription`, `connectionDescription`, `environmentStep` and `headersStep` are now sentences), the review is `WizardReview` with Edit per row instead of a data list, step icons lose the trailing dot, the transport and variable hints sit under their controls like the other hints, the command hint gives way to its error, and fields keep the wizard spacing in Modern",
    },
  ],
  components: [
    "McpServerDetail",
    "McpToolDetail",
    "McpSettingsPanel",
    "McpDiscoveredServers",
    "McpConfigWarnings",
    "McpToolAnnotationBadges",
    "McpImportDialog",
    "McpServerWizard",
  ],
};

export const heights: UnitHeights = {
  "McpSettingsPanel/states": "calc(460px + clamp(0px, calc((768px - 100vw) * 1000), 380px))",
  "mcp-discovered-servers": "480px",
  "McpDiscoveredServers/wide": "480px",
  "McpDiscoveredServers/narrow": "480px",
  "McpDiscoveredServers/error": "480px",
  "McpDiscoveredServers/one": "360px",
  "mcp-tool-detail": "680px",
  "McpToolDetail/wide": "680px",
  "mcp-server-detail": "520px",
  "McpServerDetail/card": "520px",
  "McpServerDetail/settings": "640px",
  "McpServerDetail/loading": "380px",
  "McpServerDetail/expandable": "620px",
};
