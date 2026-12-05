import React, { memo, useCallback, useMemo, useState } from 'react';
import { Alert, Box, Button, Stack, ThemeIcon } from '@mantine/core';
import {
  IconAlertCircle,
  IconKey,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconRefresh,
  IconServer,
  IconTrash,
} from '@tabler/icons-react';
import { usePendingActions } from '../hooks/use-pending-actions';
import { ConfirmDialog } from '../primitives/ConfirmDialog/ConfirmDialog';
import { EntityList } from '../primitives/EntityList/EntityList';
import {
  EntityListItem,
  type EntityListItemAction,
  type EntityRowProps,
} from '../primitives/EntityList/EntityListItem';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import {
  getMcpAgentUiStatus,
  getMcpServerFilterOptions,
  getMcpServerTarget,
  getMcpToolCount,
  matchesMcpServerFilter,
  matchesMcpServerQuery,
  MCP_SCOPE_LABELS,
  MCP_SCOPE_ORDER,
  MCP_STATUS_LABELS,
  type McpServerFilter,
} from './mcp-server';
import { McpTransportIcon } from './McpTransportIcon';
import type { McpServer, McpServerAction, McpServerScope, McpServerStatus } from './types';
import { fillTemplate } from '../utils/fill-template';
import classes from './Mcp.module.css';

export type McpServerListLabels = {
  /** Button that calls `onAdd`, above the list and in the empty state, `Add server` by default */
  addServer: string;
  /** Accessible name of the list, `MCP servers` by default */
  list: string;
  /** Placeholder and accessible name of the search field, `Search servers` by default */
  search: string;
  /** Accessible name of the filter control, `Filter servers` by default */
  filter: string;
  /** Shown when the filter leaves no servers, `No servers match` by default */
  noResults: string;
  /** Shown instead of `noResults` while a search query is typed, `{query}` is replaced with it */
  noResultsFor: string;
  /** Line under the list when `withSummary` is set, `{connected}` and `{total}` are replaced with counts */
  summary: string;
  /** Title of the empty state when `servers` is empty, `No MCP servers` by default */
  emptyTitle: string;
  /** Line under the empty state title */
  emptyDescription: string;
  /** Button of the error alert that calls `onRetry`, `Retry` by default */
  retry: string;
  /** Button under the no results text that clears the search query */
  clearSearch: string;
  /** Name of the skeleton rows for screen readers */
  loading: string;
  /** Start of the accessible name of the actions button, followed by the server name: `Server actions: git` */
  actions: string;
  /** Menu item that calls `onReconnect` */
  reconnect: string;
  /** Menu item that calls `onAuthenticate`, shown for `needs-auth` */
  authenticate: string;
  /** Menu item that calls `onEnable`, shown for `disabled` */
  enable: string;
  /** Menu item that calls `onDisable` */
  disable: string;
  /** Menu item that asks to remove the server, and the confirm button of that dialog */
  remove: string;
  /** `{count}` is replaced with the number of tools */
  tools: string;
  /** Shown above the list when an action rejects without a message, `Action failed` by default */
  error: string;
  /** Accessible name of the close button of that alert, `Dismiss` by default */
  dismiss: string;
  /** Title of the remove dialog, `Remove server` by default */
  removeTitle: string;
  /** `{name}` is replaced with the server name */
  removeMessage: string;
  /** Cancel button of the remove dialog */
  cancel: string;
  /** Filter option that shows every server */
  filterAll: string;
  /** Filter option for connected and connecting servers */
  filterConnected: string;
  /** Filter option for failed, disconnected and `needs-auth` servers */
  filterAttention: string;
  /** Filter option for disabled servers */
  filterDisabled: string;
  /** Word in the status badge for every `McpServerStatus`; pass all six keys */
  status: Record<McpServerStatus, string>;
  /** Scope group headers and scope filter options for every `McpServerScope`; pass all three keys */
  scope: Record<McpServerScope, string>;
};

export const DEFAULT_MCP_SERVER_LIST_LABELS: McpServerListLabels = {
  addServer: 'Add server',
  list: 'MCP servers',
  search: 'Search servers',
  filter: 'Filter servers',
  noResults: 'No servers match',
  noResultsFor: 'No servers match “{query}”',
  summary: '{connected} of {total} connected',
  emptyTitle: 'No MCP servers',
  emptyDescription: 'Connect a server to give the agent new tools',
  retry: 'Retry',
  clearSearch: 'Clear search',
  loading: 'Loading',
  actions: 'Server actions',
  reconnect: 'Reconnect',
  authenticate: 'Authenticate',
  enable: 'Enable',
  disable: 'Disable',
  remove: 'Remove',
  tools: '{count} tools',
  error: 'Action failed',
  dismiss: 'Dismiss',
  removeTitle: 'Remove server',
  removeMessage: '{name} and its tools will no longer be available to the agent.',
  cancel: 'Cancel',
  filterAll: 'All',
  filterConnected: 'Connected',
  filterAttention: 'Needs attention',
  filterDisabled: 'Disabled',
  status: MCP_STATUS_LABELS,
  scope: MCP_SCOPE_LABELS,
};

const SERVER_ACTION_KEYS = ['authenticate', 'enable', 'reconnect', 'disable'];

const CONNECT_ACTION_KEYS = ['authenticate', 'enable', 'reconnect'];

const getServerId = (server: McpServer) => server.id;

export interface McpServerListProps {
  /** Configured servers */
  servers: McpServer[];
  /** Id of the selected server, controlled; keep it in state and set it in `onSelect` */
  selectedId?: string | null;
  /** Called when a server row is clicked or chosen with Enter or Space */
  onSelect?: (server: McpServer) => void;
  /** Shows skeleton rows */
  loading?: boolean;
  /** Error message shown instead of the list */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Renders the "Add server" button when set */
  onAdd?: () => void;
  /** Adds a "Reconnect" action to servers that are not disabled */
  onReconnect?: McpServerAction;
  /** Adds an "Authenticate" action to servers that need auth */
  onAuthenticate?: McpServerAction;
  /** Adds an "Enable" action to disabled servers */
  onEnable?: McpServerAction;
  /** Adds a "Disable" action to enabled servers */
  onDisable?: McpServerAction;
  /** Adds a "Remove" action that asks for confirmation first */
  onRemove?: McpServerAction;
  /** Groups servers by scope when they use more than one, `true` by default */
  groupByScope?: boolean;
  /** Shows the search input, `true` by default */
  withSearch?: boolean;
  /** Shows the status and scope filter, `true` by default */
  withFilter?: boolean;
  /** Shows how many servers are connected under the list, `false` by default */
  withSummary?: boolean;
  /** Search query, makes the search controlled */
  query?: string;
  /** Search query the list starts with when `query` is not set, empty by default */
  defaultQuery?: string;
  /** Called with the new search query */
  onQueryChange?: (query: string) => void;
  /** Selected filter, makes the filter controlled; a value with no servers left falls back to `all` */
  filter?: McpServerFilter;
  /** Filter the list starts with when `filter` is not set, `all` by default */
  defaultFilter?: McpServerFilter;
  /** Called with the selected filter */
  onFilterChange?: (filter: McpServerFilter) => void;
  /** Attributes added to every row, for example the `data-cy` handles of the host */
  getRowProps?: (server: McpServer) => EntityRowProps;
  /** Button and message overrides */
  labels?: Partial<McpServerListLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function getFilterLabel(value: McpServerFilter, labels: McpServerListLabels): string {
  if (value.startsWith('scope:')) {
    return labels.scope[value.slice('scope:'.length) as McpServerScope];
  }
  const map: Record<string, string> = {
    all: labels.filterAll,
    connected: labels.filterConnected,
    attention: labels.filterAttention,
    disabled: labels.filterDisabled,
  };
  return map[value];
}

/** Searchable list of MCP servers with status, scope groups and per-server actions */
export const McpServerList = memo(function McpServerList({
  servers,
  selectedId,
  onSelect,
  loading,
  error,
  onRetry,
  onAdd,
  onReconnect,
  onAuthenticate,
  onEnable,
  onDisable,
  onRemove,
  groupByScope = true,
  withSearch = true,
  withFilter = true,
  withSummary = false,
  query: queryProp,
  defaultQuery,
  onQueryChange,
  filter: filterProp,
  defaultFilter,
  onFilterChange,
  getRowProps,
  labels: labelsOverride,
  className,
  style,
}: McpServerListProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_MCP_SERVER_LIST_LABELS, ...labelsOverride }),
    [labelsOverride]
  );
  const [ownQuery, setOwnQuery] = useState(defaultQuery ?? '');
  const [ownFilter, setOwnFilter] = useState<McpServerFilter>(defaultFilter ?? 'all');
  const query = queryProp ?? ownQuery;
  const filter = filterProp ?? ownFilter;
  const setQuery = useCallback(
    (value: string) => {
      setOwnQuery(value);
      onQueryChange?.(value);
    },
    [onQueryChange]
  );
  const setFilter = useCallback(
    (value: string) => {
      setOwnFilter(value as McpServerFilter);
      onFilterChange?.(value as McpServerFilter);
    },
    [onFilterChange]
  );
  const action = usePendingActions(labels.error);
  const [removeTarget, setRemoveTarget] = useState<McpServer | null>(null);

  const hasServers = servers.length > 0;
  const filterOptions = useMemo(() => getMcpServerFilterOptions(servers), [servers]);
  const activeFilter = filterOptions.some((option) => option.value === filter) ? filter : 'all';
  const grouped = groupByScope && new Set(servers.map((server) => server.scope ?? 'user')).size > 1;
  const connectedCount = servers.filter((server) => server.status === 'connected').length;

  const scopeGroupOrder = useMemo(
    () => MCP_SCOPE_ORDER.map((scope) => labels.scope[scope]),
    [labels]
  );
  const groupBy = useMemo(
    () => (grouped ? (server: McpServer) => labels.scope[server.scope ?? 'user'] : undefined),
    [grouped, labels]
  );
  const search = useMemo(
    () =>
      withSearch && hasServers
        ? {
            value: query,
            onChange: setQuery,
            placeholder: labels.search,
            filter: matchesMcpServerQuery,
          }
        : undefined,
    [withSearch, hasServers, query, setQuery, labels]
  );
  const filters = useMemo(
    () =>
      withFilter && hasServers
        ? {
            value: activeFilter,
            onChange: setFilter,
            label: labels.filter,
            filter: matchesMcpServerFilter,
            options: filterOptions.map((option) => ({
              value: option.value,
              label: getFilterLabel(option.value, labels),
              count: option.count,
            })),
          }
        : undefined,
    [withFilter, hasServers, activeFilter, setFilter, filterOptions, labels]
  );
  const listLabels = useMemo(
    () => ({
      retry: labels.retry,
      noResults:
        search && query.trim()
          ? fillTemplate(labels.noResultsFor, { query: query.trim() })
          : labels.noResults,
      clearSearch: labels.clearSearch,
      loading: labels.loading,
    }),
    [labels, search, query]
  );

  const getActions = (server: McpServer): EntityListItemAction[] => {
    const items: EntityListItemAction[] = [];
    const add = (
      key: string,
      label: string,
      icon: React.ReactNode,
      callback: McpServerAction | undefined,
      color?: string
    ) => {
      if (callback) {
        items.push({
          id: key,
          label,
          icon,
          color,
          disabled:
            SERVER_ACTION_KEYS.some((name) => action.isPending(`${name}:${server.id}`)) ||
            (server.status === 'connecting' && CONNECT_ACTION_KEYS.includes(key)),
          onClick: () => action.run(`${key}:${server.id}`, () => callback(server)),
        });
      }
    };
    if (server.status === 'needs-auth') {
      add('authenticate', labels.authenticate, <IconKey size={14} />, onAuthenticate);
    }
    if (server.status === 'disabled') {
      add('enable', labels.enable, <IconPlayerPlay size={14} />, onEnable);
    } else {
      add('reconnect', labels.reconnect, <IconRefresh size={14} />, onReconnect);
      add('disable', labels.disable, <IconPlayerPause size={14} />, onDisable);
    }
    if (onRemove) {
      items.push({
        id: 'remove',
        label: labels.remove,
        icon: <IconTrash size={14} />,
        color: 'red',
        onClick: () => setRemoveTarget(server),
      });
    }
    return items;
  };

  return (
    <Stack gap="sm" className={className} style={style}>
      {action.error && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={16} />}
          withCloseButton
          closeButtonLabel={labels.dismiss}
          onClose={() => action.clearError()}
        >
          {action.error}
        </Alert>
      )}
      <EntityList<McpServer>
        items={servers}
        getId={getServerId}
        selectedId={selectedId}
        onSelect={onSelect}
        loading={loading}
        error={error}
        onRetry={onRetry}
        labels={listLabels}
        ariaLabel={labels.list}
        empty={{
          title: labels.emptyTitle,
          description: labels.emptyDescription,
          icon: <IconServer />,
          action: onAdd ? (
            <Button size="xs" leftSection={<IconPlus size={14} />} onClick={onAdd}>
              {labels.addServer}
            </Button>
          ) : undefined,
        }}
        search={search}
        filters={filters}
        groupBy={groupBy}
        groupOrder={scopeGroupOrder}
        toolbar={
          onAdd && hasServers ? (
            <Button
              size="sm"
              variant="light"
              leftSection={<IconPlus size={14} />}
              onClick={onAdd}
              className={classes.addServer}
            >
              {labels.addServer}
            </Button>
          ) : undefined
        }
        renderItem={(server, { selected }) => {
          const toolCount = getMcpToolCount(server);
          const description =
            server.status === 'error' && server.error ? server.error : getMcpServerTarget(server);
          return (
            <EntityListItem
              title={server.name}
              icon={
                <ThemeIcon variant="tile" data-part="icon-tile" className={classes.serverIcon}>
                  <McpTransportIcon transport={server.transport} />
                </ThemeIcon>
              }
              status={
                <StatusBadge
                  status={getMcpAgentUiStatus(server.status)}
                  label={labels.status[server.status]}
                  size="xs"
                  className={classes.serverStatus}
                />
              }
              description={
                description ? (
                  <Box
                    component="span"
                    title={description}
                    className={classes.serverTarget}
                    data-part="target"
                  >
                    {description}
                  </Box>
                ) : undefined
              }
              descriptionLines={1}
              meta={
                toolCount !== undefined && server.status !== 'disabled' ? (
                  <Box component="span" className={classes.serverTools} data-part="tools">
                    {fillTemplate(labels.tools, { count: toolCount })}
                  </Box>
                ) : undefined
              }
              actions={getActions(server)}
              labels={{ actions: `${labels.actions}: ${server.name}` }}
              rowProps={getRowProps?.(server)}
              selected={selected}
              className={classes.serverRow}
            />
          );
        }}
      />
      {withSummary && hasServers && !loading && !error && (
        <Box className={classes.serverSummary} data-part="summary">
          <StatusBadge
            variant="dot"
            size="xs"
            status={connectedCount > 0 ? 'success' : 'idle'}
            label={fillTemplate(labels.summary, {
              connected: connectedCount,
              total: servers.length,
            })}
          />
        </Box>
      )}
      {onRemove && (
        <ConfirmDialog
          opened={removeTarget !== null}
          danger
          title={labels.removeTitle}
          message={
            removeTarget ? fillTemplate(labels.removeMessage, { name: removeTarget.name }) : null
          }
          labels={{ confirm: labels.remove, cancel: labels.cancel, error: labels.error }}
          onConfirm={() => (removeTarget ? onRemove(removeTarget) : undefined)}
          onClose={() => setRemoveTarget(null)}
        />
      )}
    </Stack>
  );
});

McpServerList.displayName = 'McpServerList';
