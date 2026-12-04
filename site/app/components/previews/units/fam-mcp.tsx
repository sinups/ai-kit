"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@mantine/core";
import {
  McpConfigWarnings,
  McpDiscoveredServers,
  McpServerDetail,
  McpSettingsPanel,
  type McpConfigWarning,
  type McpDiscoveredServer,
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

function DiscoveredPreview({ narrow = false, failing = false }) {
  const [pending, setPending] = useState(DISCOVERED);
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
        <Button variant="default" size="xs" onClick={() => setPending(DISCOVERED)}>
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

export function renderFamMcpPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "McpSettingsPanel/states":
      return <SettingsStatesPreview />;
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
    case "McpConfigWarnings":
    case "McpConfigWarnings/wide":
      return <ConfigWarningsPreview />;
    case "McpConfigWarnings/narrow":
      return <ConfigWarningsPreview narrow />;
    default:
      return undefined;
  }
}
