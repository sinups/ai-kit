"use client";

import { useState, type ReactNode } from "react";
import { McpServerList, type McpServer, type McpServerStatus } from "@sinups/ai-kit";
import { MCP_SERVERS } from "../mcp";
import { NarrowFrame, WideFrame, noop, wait } from "../frames";

const ONE_SCOPE_SERVERS: McpServer[] = MCP_SERVERS.map((server) => ({ ...server, scope: "user" }));

const LONG_SERVERS: McpServer[] = [
  {
    id: "warehouse",
    name: "analytics-warehouse-read-replica-eu-central-1.internal.example",
    transport: "stdio",
    status: "connected",
    scope: "project",
    command: "npx",
    args: [
      "-y",
      "@example/warehouse-mcp",
      "--dsn",
      "postgres://readonly@replica.eu-central-1.internal:5432/analytics",
    ],
    toolCount: 128,
  },
  {
    id: "tickets",
    name: "tickets",
    transport: "http",
    status: "error",
    scope: "project",
    url: "https://tickets.example.com/mcp",
    error:
      "Connection closed: 502 Bad Gateway from https://tickets.example.com/mcp after 3 attempts",
    toolCount: 16,
  },
  {
    id: "search",
    name: "search",
    transport: "sse",
    status: "connecting",
    scope: "project",
    url: "https://search.example.com/sse",
  },
];

function useServers(initial: McpServer[]) {
  const [servers, setServers] = useState(initial);
  const setStatus = (id: string, status: McpServerStatus) =>
    setServers((prev) => prev.map((server) => (server.id === id ? { ...server, status } : server)));
  return {
    servers,
    onReconnect: async (server: McpServer) => {
      setStatus(server.id, "connecting");
      await wait(1600);
      if (server.status === "error") {
        setStatus(server.id, "error");
        throw new Error(`${server.name} is still unreachable: 502 Bad Gateway`);
      }
      setStatus(server.id, "connected");
    },
    onAuthenticate: async (server: McpServer) => {
      setStatus(server.id, "connecting");
      await wait(1200);
      setStatus(server.id, "connected");
    },
    onEnable: async (server: McpServer) => {
      setStatus(server.id, "connecting");
      await wait(1200);
      setStatus(server.id, "connected");
    },
    onDisable: async (server: McpServer) => {
      await wait(400);
      setStatus(server.id, "disabled");
    },
    onRemove: async (server: McpServer) => {
      await wait(400);
      setServers((prev) => prev.filter((item) => item.id !== server.id));
    },
  };
}

function BasicPreview({ wide = false }: { wide?: boolean }) {
  const handlers = useServers(wide ? ONE_SCOPE_SERVERS : MCP_SERVERS);
  const [selectedId, setSelectedId] = useState<string | null>("git");
  const list = (
    <McpServerList
      {...handlers}
      selectedId={selectedId}
      onSelect={(server) => setSelectedId(server.id)}
      onAdd={noop}
      withSummary
    />
  );
  return wide ? (
    <WideFrame className="p-4">{list}</WideFrame>
  ) : (
    <NarrowFrame className="p-3">{list}</NarrowFrame>
  );
}

function LongPreview() {
  const handlers = useServers(LONG_SERVERS);
  const [selectedId, setSelectedId] = useState<string | null>("tickets");
  return (
    <NarrowFrame className="p-3">
      <McpServerList
        {...handlers}
        selectedId={selectedId}
        onSelect={(server) => setSelectedId(server.id)}
        withFilter={false}
        withSummary
      />
    </NarrowFrame>
  );
}

function ReadOnlyPreview() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <NarrowFrame className="p-3">
      <McpServerList
        servers={MCP_SERVERS}
        selectedId={selectedId}
        onSelect={(server) => setSelectedId(server.id)}
        withSearch={false}
        withFilter={false}
        groupByScope={false}
      />
    </NarrowFrame>
  );
}

function NoResultsPreview() {
  const [query, setQuery] = useState("zzzz");
  return (
    <NarrowFrame className="p-3">
      <McpServerList servers={MCP_SERVERS} query={query} onQueryChange={setQuery} onAdd={noop} />
    </NarrowFrame>
  );
}

function StatesPreview() {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
      <NarrowFrame className="p-3">
        <McpServerList servers={[]} loading />
      </NarrowFrame>
      <NarrowFrame className="p-3">
        <McpServerList servers={[]} error="Could not read ~/.agent/config.json" onRetry={noop} />
      </NarrowFrame>
      <NarrowFrame className="p-3">
        <McpServerList servers={[]} onAdd={noop} />
      </NarrowFrame>
    </div>
  );
}

export function renderMcpServerListPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "McpServerList":
    case "McpServerList/basic":
      return <BasicPreview />;
    case "McpServerList/wide":
      return <BasicPreview wide />;
    case "McpServerList/long":
      return <LongPreview />;
    case "McpServerList/read-only":
      return <ReadOnlyPreview />;
    case "McpServerList/no-results":
      return <NoResultsPreview />;
    case "McpServerList/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
