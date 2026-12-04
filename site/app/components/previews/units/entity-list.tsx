"use client";

import { useState, type ReactNode } from "react";
import { Button, Group, Stack, Switch, Text } from "@mantine/core";
import { IconPlug, IconPlus, IconServer, IconTrash } from "@tabler/icons-react";
import { EntityList, EntityListItem, StatusBadge } from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, WideFrame, noop } from "../frames";

type Server = {
  id: string;
  name: string;
  description: string;
  transport: "stdio" | "http";
  tools: number;
  scope: string;
  disabled?: boolean;
};

const SERVERS: Server[] = [
  { id: "git", name: "Git host", description: "Issues, pull requests and repository contents.", transport: "http", tools: 42, scope: "User" },
  { id: "filesystem", name: "Filesystem", description: "Read and write files inside the project.", transport: "stdio", tools: 11, scope: "Project" },
  { id: "postgres", name: "Postgres", description: "Read-only SQL against the analytics replica.", transport: "stdio", tools: 3, scope: "Project" },
  { id: "tickets", name: "Ticket desk", description: "Disabled by the workspace administrator.", transport: "http", tools: 18, scope: "User", disabled: true },
];

const LONG_SERVERS: Server[] = [
  {
    id: "long",
    name: "analytics-warehouse-read-replica-eu-central-1.internal.example",
    description: "npx -y @example/warehouse-mcp --dsn postgres://readonly@replica.eu-central-1.internal:5432/analytics --schema public",
    transport: "stdio",
    tools: 128,
    scope: "Project",
  },
  SERVERS[1],
  {
    id: "failed",
    name: "Ticket desk",
    description: "Connection closed: 502 Bad Gateway from https://tickets.example/mcp after 3 attempts",
    transport: "http",
    tools: 0,
    scope: "User",
  },
];

const byName = (server: Server, query: string) => server.name.toLowerCase().includes(query.toLowerCase());

const transportIcon = (server: Server) => (server.transport === "http" ? <IconPlug /> : <IconServer />);

function addButton(label = "Add") {
  return (
    <Button size="sm" variant="light" leftSection={<IconPlus size={14} />}>
      {label}
    </Button>
  );
}

function ServerRow({ server, selected, withActions = true }: { server: Server; selected: boolean; withActions?: boolean }) {
  return (
    <EntityListItem
      title={server.name}
      description={server.description}
      icon={transportIcon(server)}
      iconTile
      meta={`${server.tools} tools`}
      selected={selected}
      disabled={server.disabled}
      actions={
        withActions
          ? [
              { id: "reconnect", label: "Reconnect", onClick: noop },
              { id: "remove", label: "Remove", icon: <IconTrash size={14} />, color: "red", onClick: noop },
            ]
          : undefined
      }
    />
  );
}

function BasicPreview() {
  const [servers, setServers] = useState(SERVERS);
  const [selectedId, setSelectedId] = useState<string | null>("filesystem");
  const [query, setQuery] = useState("");
  return (
    <NarrowFrame className="p-3">
      <EntityList<Server>
        items={servers}
        getId={(server) => server.id}
        isItemDisabled={(server) => !!server.disabled}
        selectedId={selectedId}
        onSelect={(server) => setSelectedId(server.id)}
        ariaLabel="MCP servers"
        search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
        toolbar={addButton()}
        empty={{
          title: "No servers",
          description: "Connect an MCP server to give the agent tools.",
          icon: <IconServer />,
          action: (
            <Button size="xs" onClick={() => setServers(SERVERS)}>
              Restore servers
            </Button>
          ),
        }}
        renderItem={(server, { selected }) => (
          <EntityListItem
            title={server.name}
            description={server.description}
            icon={transportIcon(server)}
            iconTile
            meta={`${server.tools} tools`}
            selected={selected}
            disabled={server.disabled}
            actions={[
              { id: "reconnect", label: "Reconnect", onClick: noop },
              {
                id: "remove",
                label: "Remove",
                icon: <IconTrash size={14} />,
                color: "red",
                onClick: () => setServers((current) => current.filter((item) => item.id !== server.id)),
              },
            ]}
          />
        )}
      />
    </NarrowFrame>
  );
}

function GroupedPreview({ wide = false }: { wide?: boolean }) {
  const [selectedId, setSelectedId] = useState<string | null>("filesystem");
  const [transport, setTransport] = useState("all");
  const [query, setQuery] = useState("");
  const list = (
    <EntityList<Server>
      items={SERVERS}
      getId={(server) => server.id}
      isItemDisabled={(server) => !!server.disabled}
      selectedId={selectedId}
      onSelect={(server) => setSelectedId(server.id)}
      ariaLabel="MCP servers"
      loop
      search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
      toolbar={addButton()}
      filters={{
        value: transport,
        onChange: setTransport,
        label: "Transport",
        filter: (server, value) => value === "all" || server.transport === value,
        options: [
          { value: "all", label: "All", count: SERVERS.length },
          { value: "stdio", label: "stdio", count: 2 },
          { value: "http", label: "HTTP", count: 2 },
        ],
      }}
      groupBy={(server) => server.scope}
      withGroupCount={wide}
      renderItem={(server, { selected }) => <ServerRow server={server} selected={selected} />}
    />
  );
  return wide ? <WideFrame className="p-3">{list}</WideFrame> : <NarrowFrame className="p-3">{list}</NarrowFrame>;
}

function StatesPreview() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-border p-3">
        <Group justify="space-between" mb="xs">
          <Text size="xs" c="dimmed">
            Loading
          </Text>
          <Button size="compact-xs" variant="subtle" onClick={() => setLoading((value) => !value)}>
            Toggle
          </Button>
        </Group>
        <EntityList<Server>
          items={loading ? [] : SERVERS.slice(0, 2)}
          loading={loading}
          getId={(server) => server.id}
          ariaLabel="MCP servers"
          renderItem={(server) => <EntityListItem title={server.name} description={server.description} />}
        />
      </div>
      <div className="flex flex-col gap-4">
        <div className="rounded-lg border border-border p-3">
          <EntityList<Server>
            items={[]}
            getId={(server) => server.id}
            renderItem={() => null}
            empty={{
              title: "No servers",
              description: "Connect an MCP server to give the agent tools.",
              icon: <IconServer />,
              action: <Button size="xs">Add server</Button>,
            }}
          />
        </div>
        <div className="rounded-lg border border-border p-3">
          <EntityList<Server>
            items={[]}
            getId={(server) => server.id}
            renderItem={() => null}
            error="Could not read ~/.agent/config.json"
            onRetry={noop}
          />
        </div>
      </div>
    </div>
  );
}

function NoResultsPreview() {
  const [query, setQuery] = useState("warehouse");
  return (
    <NarrowFrame className="p-3">
      <EntityList<Server>
        items={SERVERS}
        getId={(server) => server.id}
        ariaLabel="MCP servers"
        search={{ value: query, onChange: setQuery, placeholder: "Search servers", filter: byName }}
        labels={{ noResults: "No servers match the search" }}
        renderItem={(server, { selected }) => <ServerRow server={server} selected={selected} withActions={false} />}
      />
    </NarrowFrame>
  );
}

function LongPreview() {
  const [twoLines, setTwoLines] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>("long");
  return (
    <div className="w-full">
      <PreviewControls justify="flex-start">
        <Switch size="xs" label="Two-line names" checked={twoLines} onChange={(event) => setTwoLines(event.currentTarget.checked)} />
      </PreviewControls>
      <NarrowFrame className="mt-3 p-3">
        <EntityList<Server>
          items={LONG_SERVERS}
          getId={(server) => server.id}
          selectedId={selectedId}
          onSelect={(server) => setSelectedId(server.id)}
          ariaLabel="MCP servers"
          renderItem={(server, { selected }) => (
            <EntityListItem
              title={server.name}
              titleLines={twoLines ? 2 : 1}
              description={server.description}
              descriptionLines={1}
              icon={transportIcon(server)}
              iconTile
              status={server.id === "failed" ? <StatusBadge status="error" label="Failed" size="xs" /> : undefined}
              meta={`${server.tools} tools`}
              selected={selected}
              actions={[{ id: "remove", label: "Remove", color: "red", onClick: noop }]}
            />
          )}
        />
      </NarrowFrame>
    </div>
  );
}

function StandalonePreview() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <NarrowFrame className="p-3">
      <Stack gap={4}>
        {SERVERS.slice(0, 3).map((server) => (
          <EntityListItem
            key={server.id}
            title={server.name}
            description={server.description}
            descriptionLines={1}
            icon={transportIcon(server)}
            iconTile
            meta={opened === server.id ? "Opened" : undefined}
            onClick={() => setOpened(server.id)}
          />
        ))}
      </Stack>
    </NarrowFrame>
  );
}

function PanelPreview() {
  const [state, setState] = useState<"empty" | "error">("empty");
  return (
    <div className="w-full">
      <PreviewControls justify="flex-start">
        <Switch
          size="xs"
          label="Error instead of empty"
          checked={state === "error"}
          onChange={(event) => setState(event.currentTarget.checked ? "error" : "empty")}
        />
      </PreviewControls>
      <NarrowFrame height={340} className="mt-3 p-3">
        <EntityList<Server>
          items={[]}
          getId={(server) => server.id}
          renderItem={() => null}
          className="h-full"
          toolbar={addButton("Add server")}
          error={state === "error" ? "Could not read ~/.agent/config.json" : undefined}
          onRetry={noop}
          empty={{
            title: "No servers yet",
            description: "Servers you connect show up here with their tools.",
            icon: <IconServer />,
          }}
        />
      </NarrowFrame>
    </div>
  );
}

export function renderEntityListPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "EntityList":
    case "EntityList/basic":
      return <BasicPreview />;
    case "EntityList/grouped":
      return <GroupedPreview />;
    case "EntityList/filters":
      return <GroupedPreview wide />;
    case "EntityList/states":
      return <StatesPreview />;
    case "EntityList/no-results":
      return <NoResultsPreview />;
    case "EntityList/long":
      return <LongPreview />;
    case "EntityList/standalone":
      return <StandalonePreview />;
    case "EntityList/panel":
      return <PanelPreview />;
    default:
      return undefined;
  }
}
