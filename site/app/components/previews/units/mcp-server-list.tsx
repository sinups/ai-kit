"use client";

import { useState, type ReactNode } from "react";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  List,
  Paper,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { IconCheck, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import {
  McpServerList,
  McpTransportIcon,
  ShortcutHint,
  StatusBadge,
  getMcpAgentUiStatus,
  getMcpServerTarget,
  MCP_STATUS_LABELS,
  type McpServer,
  type McpServerStatus,
} from "@sinups/ai-kit";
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

function ServerSummary({ server }: { server: McpServer }) {
  const target = getMcpServerTarget(server);
  const tools = (server.tools ?? []).slice(0, 3);
  return (
    <Stack gap="sm" p="sm">
      <Box className="flex h-28 items-center justify-center rounded-md bg-muted">
        <ThemeIcon variant="tile" size="xl" aria-hidden>
          <McpTransportIcon transport={server.transport} size={20} />
        </ThemeIcon>
      </Box>
      <Stack gap={2}>
        <Group gap="xs" wrap="nowrap">
          <Text size="md" fw={500} truncate>
            {server.name}
          </Text>
          <StatusBadge
            size="xs"
            status={getMcpAgentUiStatus(server.status)}
            label={MCP_STATUS_LABELS[server.status]}
          />
        </Group>
        <Text size="xs" c="dimmed" ff="monospace" truncate title={target}>
          {target}
        </Text>
      </Stack>
      {server.instructions && (
        <Text size="sm" c="dimmed">
          {server.instructions}
        </Text>
      )}
      {tools.length > 0 && (
        <List
          size="sm"
          spacing={4}
          icon={<IconCheck size={14} aria-hidden />}
          classNames={{ itemIcon: "text-muted-foreground" }}
        >
          {tools.map((tool) => (
            <List.Item key={tool.name}>{tool.title ?? tool.name}</List.Item>
          ))}
        </List>
      )}
      <Group>
        <Button size="xs" variant="default" rightSection={<IconChevronRight size={14} />} onClick={noop}>
          Open server
        </Button>
      </Group>
    </Stack>
  );
}

function PickerPreview() {
  const handlers = useServers(MCP_SERVERS);
  const [selectedId, setSelectedId] = useState<string | null>("git");
  const selected = handlers.servers.find((server) => server.id === selectedId);
  const connected = handlers.servers.filter((server) => server.status === "connected").length;
  return (
    <Paper variant="card" w={720} maw="100%" mx="auto" className="overflow-hidden">
      <Group gap="xs" px="sm" py={8} wrap="nowrap">
        <ActionIcon variant="subtle" color="gray" aria-label="Back to settings" onClick={noop}>
          <IconChevronLeft size={16} />
        </ActionIcon>
        <Badge variant="light" color="gray" size="sm" tt="none">
          MCP servers
        </Badge>
        <Box flex={1} />
        <ShortcutHint keys="mod+/" />
      </Group>
      <Divider />
      <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <ScrollArea h={380} type="auto">
          <Box p="xs">
            <McpServerList
              {...handlers}
              selectedId={selectedId}
              onSelect={(server) => setSelectedId(server.id)}
              onAdd={noop}
              withFilter={false}
            />
          </Box>
        </ScrollArea>
        {selected && (
          <ScrollArea h={380} type="auto" className="border-border max-sm:hidden sm:border-l">
            <ServerSummary server={selected} />
          </ScrollArea>
        )}
      </div>
      <Divider />
      <Group justify="space-between" gap="sm" px="md" py={10} wrap="wrap">
        <StatusBadge
          variant="dot"
          size="xs"
          status={connected > 0 ? "success" : "idle"}
          label={`${connected} of ${handlers.servers.length} connected`}
        />
        <Group gap="md" wrap="nowrap">
          <Group gap={6} wrap="nowrap">
            <ShortcutHint keys="up" keysLabel="Up arrow" />
            <ShortcutHint keys="down" keysLabel="Down arrow" />
            <Text size="xs" c="dimmed">
              to move
            </Text>
          </Group>
          <Group gap={6} wrap="nowrap">
            <ShortcutHint keys="enter" />
            <Text size="xs" c="dimmed">
              to select
            </Text>
          </Group>
        </Group>
      </Group>
    </Paper>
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
    case "McpServerList/picker":
      return <PickerPreview />;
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
