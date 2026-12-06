"use client";

import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { Button, Group, Paper, Stack, Text } from "@mantine/core";
import {
  McpConfigWarnings,
  McpDiscoveredServers,
  McpServerDetail,
  McpSettingsPanel,
  McpTransportIcon,
  type McpConfigWarning,
  type McpDiscoveredServer,
  type McpServer,
  type McpServerStatus,
  type McpTransport,
} from "@sinups/ai-kit";
import { noop, ResultBlock, wait, WideFrame } from "@/app/components/previews/frames";
import { GIT_SERVER } from "@/app/components/previews/mcp";

function SettingsStatesPreview() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <WideFrame height={400}>
        <McpSettingsPanel servers={[]} loading onAdd={noop} />
      </WideFrame>
      <WideFrame height={400}>
        <McpSettingsPanel
          servers={[]}
          error="Could not read ~/.agent/mcp.json"
          onRetry={noop}
          onAdd={noop}
        />
      </WideFrame>
    </div>
  );
}

function DetailCardPreview() {
  const [server, setServer] = useState<McpServer>(GIT_SERVER);
  const settle = async (status: McpServerStatus, ms: number) => {
    await wait(ms);
    setServer((current) => ({ ...current, status }));
  };
  return (
    <Paper variant="card" p="md" w={560} maw="100%" mx="auto">
      <McpServerDetail
        server={server}
        enabledSwitch
        onEnable={async () => {
          setServer((current) => ({ ...current, status: "connecting" }));
          await settle("connected", 900);
        }}
        onDisable={() => settle("disabled", 400)}
        onReconnect={async () => {
          setServer((current) => ({ ...current, status: "connecting" }));
          await settle("connected", 900);
        }}
        expandableTools
      />
    </Paper>
  );
}

function DetailLoadingPreview() {
  return (
    <WideFrame className="p-4">
      <McpServerDetail server={GIT_SERVER} loading onReconnect={noop} onDisable={noop} />
    </WideFrame>
  );
}

function DetailExpandablePreview() {
  return (
    <WideFrame className="p-4">
      <McpServerDetail
        server={GIT_SERVER}
        expandableTools
        onSelectTool={noop}
        onReconnect={noop}
        onDisable={noop}
      />
    </WideFrame>
  );
}

type DetailSettings = NonNullable<ComponentProps<typeof McpServerDetail>["settings"]>;

const SHOP_SERVER: McpServer = {
  id: "shop",
  name: "Shop store",
  transport: "http",
  status: "connected",
  scope: "user",
  url: "https://mcp.lumen-studio.com/mcp",
  version: "2.4.0",
  toolCount: 128,
};

const SHOP_SECTIONS: DetailSettings["sections"] = [
  {
    id: "key",
    fields: [
      {
        id: "apiKey",
        type: "secret",
        label: "API key",
        placeholder: "Paste a new API key",
        required: true,
      },
    ],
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
          { value: "America/New_York", label: "(GMT -05:00) New York" },
        ],
      },
    ],
  },
  {
    id: "options",
    title: "Options",
    fields: [
      {
        id: "syncOrders",
        type: "switch",
        label: "Sync orders",
        description: "Let the agent read new orders",
      },
      { id: "writeProducts", type: "switch", label: "Edit products" },
    ],
  },
];

function DetailSettingsPreview() {
  const [server, setServer] = useState<McpServer>(SHOP_SERVER);
  const [values, setValues] = useState<DetailSettings["values"]>({
    apiKey: "sk_live_51HxQ",
    site: "lumen-studio.com",
    timeZone: "Europe/Berlin",
    syncOrders: true,
    writeProducts: false,
  });
  return (
    <Paper variant="card" p="md" w={560} maw="100%" mx="auto">
      <McpServerDetail
        server={server}
        enabledSwitch
        onEnable={async () => {
          await wait(400);
          setServer((current) => ({ ...current, status: "connected" }));
        }}
        onDisable={async () => {
          await wait(400);
          setServer((current) => ({ ...current, status: "disabled" }));
        }}
        settings={{
          sections: SHOP_SECTIONS,
          values,
          onSave: async (next) => {
            await wait(700);
            if (String(next.apiKey).startsWith("bad")) {
              throw new Error("The shop rejected this API key");
            }
            setValues(next);
          },
        }}
        style={
          {
            "--ae-mcp-server-detail-settings-divider-inset": "calc(var(--mantine-spacing-md) * -1)",
          } as CSSProperties
        }
      />
    </Paper>
  );
}

const DISCOVERED: McpDiscoveredServer[] = [
  {
    id: "d-filesystem",
    name: "filesystem",
    transport: "stdio",
    command: "npx",
    args: ["-y", "mcp-filesystem", "./docs"],
    source: ".mcp.json",
  },
  {
    id: "d-postgres",
    name: "postgres",
    transport: "stdio",
    command: "npx",
    args: ["-y", "mcp-postgres", "postgresql://localhost/app"],
    source: ".mcp.json",
  },
  {
    id: "d-errors",
    name: "errors",
    transport: "http",
    url: "https://errors.example.com/mcp",
    source: ".mcp.json",
  },
];

const CONFIG_WARNINGS: McpConfigWarning[] = [
  {
    file: ".mcp.json",
    path: "mcpServers.git",
    kind: "duplicate-name",
    message: "Also defined in ~/.agent/mcp.json; the project entry wins",
    serverName: "git",
  },
  {
    file: ".mcp.json",
    path: "mcpServers.postgres.timeout",
    kind: "unknown-field",
    message: "Field is ignored",
    serverName: "postgres",
  },
  {
    file: "~/.agent/mcp.json",
    path: "mcpServers.issues.url",
    kind: "invalid-value",
    message: "Expected an http or https URL",
    serverName: "issues",
  },
];

function OpenFrame({ narrow, children }: { narrow: boolean; children: ReactNode }) {
  return (
    <div className={narrow ? "mx-auto w-[360px] max-w-full p-3" : "w-full p-3"}>{children}</div>
  );
}

function DiscoveredPreview({
  narrow = false,
  failing = false,
  servers = DISCOVERED,
}: {
  narrow?: boolean;
  failing?: boolean;
  servers?: McpDiscoveredServer[];
}) {
  const [pending, setPending] = useState(servers);
  const [result, setResult] = useState<string | null>(null);
  return (
    <OpenFrame narrow={narrow}>
      <McpDiscoveredServers
        servers={pending}
        onApprove={async (servers) => {
          await wait(800);
          if (failing) throw new Error("Could not write .agent/settings.local.json");
          setResult(`Approved: ${servers.map((server) => server.name).join(", ")}`);
          setPending([]);
        }}
        onReject={async (servers) => {
          await wait(500);
          setResult(`Rejected: ${servers.map((server) => server.name).join(", ")}`);
          setPending([]);
        }}
      />
      {pending.length === 0 && (
        <Button variant="default" size="xs" onClick={() => setPending(servers)}>
          Show again
        </Button>
      )}
      <ResultBlock value={result} />
    </OpenFrame>
  );
}

function ConfigWarningsPreview({ narrow = false }) {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <OpenFrame narrow={narrow}>
      <McpConfigWarnings warnings={CONFIG_WARNINGS} onOpenFile={setOpened} />
      <ResultBlock value={opened && `Open ${opened}`} />
    </OpenFrame>
  );
}

const TRANSPORTS: { transport: McpTransport; name: string; detail: string }[] = [
  { transport: "stdio", name: "stdio", detail: "npx -y @modelcontextprotocol/server-filesystem" },
  { transport: "http", name: "HTTP", detail: "https://git.example.com/mcp/" },
  { transport: "sse", name: "SSE", detail: "https://events.example.com/sse" },
];

function TransportIconPreview() {
  return (
    <WideFrame>
      <Stack gap="sm" p="md">
        {TRANSPORTS.map((row) => (
          <Group key={row.transport} gap="sm" wrap="nowrap" miw={0}>
            <McpTransportIcon transport={row.transport} />
            <Text size="sm" fw={500} w={48}>
              {row.name}
            </Text>
            <Text size="sm" c="dimmed" ff="monospace" truncate miw={0}>
              {row.detail}
            </Text>
          </Group>
        ))}
      </Stack>
    </WideFrame>
  );
}

export function renderFamMcpPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "McpSettingsPanel/states":
      return <SettingsStatesPreview />;
    case "McpServerDetail":
    case "McpServerDetail/card":
      return <DetailCardPreview />;
    case "McpServerDetail/settings":
      return <DetailSettingsPreview />;
    case "McpServerDetail/loading":
      return <DetailLoadingPreview />;
    case "McpServerDetail/expandable":
      return <DetailExpandablePreview />;
    case "McpDiscoveredServers":
    case "McpDiscoveredServers/wide":
      return <DiscoveredPreview />;
    case "McpDiscoveredServers/narrow":
      return <DiscoveredPreview narrow />;
    case "McpDiscoveredServers/error":
      return <DiscoveredPreview narrow failing />;
    case "McpDiscoveredServers/one":
      return <DiscoveredPreview narrow servers={DISCOVERED.slice(2)} />;
    case "McpConfigWarnings":
    case "McpConfigWarnings/wide":
      return <ConfigWarningsPreview />;
    case "McpConfigWarnings/narrow":
      return <ConfigWarningsPreview narrow />;
    case "McpTransportIcon":
    case "McpTransportIcon/basic":
      return <TransportIconPreview />;
    default:
      return undefined;
  }
}
