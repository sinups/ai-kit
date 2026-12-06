import React, { memo, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Code,
  DataList,
  EmptyState,
  Group,
  type MantineSpacing,
  Skeleton,
  Stack,
  Switch,
  Tabs,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import {
  IconAlertCircle,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconFileText,
  IconKey,
  IconLock,
  IconMessage,
  IconPlayerPause,
  IconPlayerPlay,
  IconChevronRight,
  IconRefresh,
  IconTool,
  IconTrash,
} from '@tabler/icons-react';
import { usePendingActions } from '../hooks/use-pending-actions';
import { ConfirmDialog } from '../primitives/ConfirmDialog/ConfirmDialog';
import { EntityList } from '../primitives/EntityList/EntityList';
import { EntityListItem } from '../primitives/EntityList/EntityListItem';
import type { KeyValuePair } from '../primitives/KeyValueEditor/key-value';
import { SchemaView } from '../primitives/SchemaView/SchemaView';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import {
  formatMcpPromptArguments,
  getMcpAgentUiStatus,
  getMcpToolCount,
  getMcpToolDisplayName,
  MCP_SCOPE_LABELS,
  MCP_STATUS_LABELS,
  matchesMcpToolQuery,
} from './mcp-server';
import classes from './McpServerDetail.module.css';
import {
  DEFAULT_MCP_TOOL_ANNOTATION_LABELS,
  McpToolAnnotationBadges,
  type McpToolAnnotationLabels,
} from './McpToolAnnotationBadges';
import { McpServerSettingsForm } from './McpServerSettingsForm';
import { MCP_TRANSPORT_LABELS, McpTransportIcon } from './McpTransportIcon';
import type {
  McpServer,
  McpServerAction,
  McpServerScope,
  McpServerSettings,
  McpServerStatus,
  McpToolDefinition,
  McpTransport,
} from './types';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';

export type McpServerDetailTab = 'tools' | 'resources' | 'prompts' | 'configuration';

export type McpServerDetailLabels = {
  reconnect: string;
  authenticate: string;
  enable: string;
  disable: string;
  /** Accessible name of the switch shown with `enabledSwitch`, `Server enabled` by default */
  enabledSwitch: string;
  edit: string;
  remove: string;
  tools: string;
  resources: string;
  prompts: string;
  configuration: string;
  searchTools: string;
  noTools: string;
  /** Accessible label prefix of the button that opens a tool schema, `Show schema` by default */
  showSchema: string;
  /** Accessible label prefix of the button that closes a tool schema, `Hide schema` by default */
  hideSchema: string;
  /** Shown in place of the schema of a tool without arguments */
  noInput: string;
  noResources: string;
  noPrompts: string;
  /** Shown instead of lists while the server is not connected */
  notConnected: string;
  /** Shown instead of lists while the server needs authentication */
  notAuthenticated: string;
  /** Shown instead of lists while the server is disabled */
  notEnabled: string;
  connectionFailed: string;
  needsAuth: string;
  actionFailed: string;
  dismiss: string;
  removeTitle: string;
  /** `{name}` is replaced with the server name */
  removeMessage: string;
  cancel: string;
  version: string;
  transport: string;
  scope: string;
  command: string;
  arguments: string;
  url: string;
  environment: string;
  headers: string;
  capabilities: string;
  instructions: string;
  showValue: string;
  hideValue: string;
  /** Prefix of prompt arguments */
  promptArguments: string;
  /** Save button of the `settings` form */
  settingsSave: string;
  /** Button that drops unsaved edits of the `settings` form */
  settingsDiscard: string;
  /** Announced after the `settings` form was saved */
  settingsSaved: string;
  /** Error under an empty required settings field */
  settingsRequired: string;
  /** Error under a `url` settings field that is not a valid address */
  settingsInvalidUrl: string;
  /** Shown when `settings.onSave` rejects without a message */
  settingsSaveFailed: string;
  /** Placeholder of a `secret` field with `stored: true` while it is empty */
  settingsSecretStored: string;
  /** Accessible label prefix of the button that shows a `secret` field, `Show` by default */
  showSecret: string;
  /** Accessible label prefix of the button that hides a `secret` field, `Hide` by default */
  hideSecret: string;
  status: Record<McpServerStatus, string>;
  scopes: Record<McpServerScope, string>;
  transports: Record<McpTransport, string>;
  annotations: McpToolAnnotationLabels;
};

export const DEFAULT_MCP_SERVER_DETAIL_LABELS: McpServerDetailLabels = {
  reconnect: 'Reconnect',
  authenticate: 'Authenticate',
  enable: 'Enable',
  disable: 'Disable',
  enabledSwitch: 'Server enabled',
  edit: 'Edit',
  remove: 'Remove',
  tools: 'Tools',
  resources: 'Resources',
  prompts: 'Prompts',
  configuration: 'Configuration',
  searchTools: 'Search tools',
  noTools: 'No tools',
  showSchema: 'Show schema',
  hideSchema: 'Hide schema',
  noInput: 'This tool takes no arguments',
  noResources: 'No resources',
  noPrompts: 'No prompts',
  notConnected: 'Connect the server to load what it provides',
  notAuthenticated: 'Available after you sign in',
  notEnabled: 'Enable the server to load what it provides',
  connectionFailed: 'Connection failed',
  needsAuth: 'Sign in to this server to use its tools',
  actionFailed: 'Action failed',
  dismiss: 'Dismiss',
  removeTitle: 'Remove server',
  removeMessage: '{name} and its tools will no longer be available to the agent.',
  cancel: 'Cancel',
  version: 'Version',
  transport: 'Transport',
  scope: 'Scope',
  command: 'Command',
  arguments: 'Arguments',
  url: 'URL',
  environment: 'Environment',
  headers: 'Headers',
  capabilities: 'Capabilities',
  instructions: 'Instructions',
  showValue: 'Show value',
  hideValue: 'Hide value',
  promptArguments: 'Arguments',
  settingsSave: 'Save',
  settingsDiscard: 'Discard changes',
  settingsSaved: 'Saved',
  settingsRequired: 'Required',
  settingsInvalidUrl: 'Enter an address such as example.com',
  settingsSaveFailed: 'Could not save the settings',
  settingsSecretStored: 'Saved. Paste a new one to replace it',
  showSecret: 'Show',
  hideSecret: 'Hide',
  status: MCP_STATUS_LABELS,
  scopes: MCP_SCOPE_LABELS,
  transports: MCP_TRANSPORT_LABELS,
  annotations: DEFAULT_MCP_TOOL_ANNOTATION_LABELS,
};

export interface McpServerDetailProps {
  /** Server to show */
  server: McpServer;
  /** Shows skeletons instead of tools, resources and prompts */
  loading?: boolean;
  /** Controlled active tab */
  tab?: McpServerDetailTab;
  /** Called when the user switches tabs */
  onTabChange?: (tab: McpServerDetailTab) => void;
  /** Called when a tool row is clicked */
  onSelectTool?: (tool: McpToolDefinition) => void;
  /** Adds a button to every tool row that opens its input schema below the row */
  expandableTools?: boolean;
  /** Renders the "Reconnect" button for servers that are not disabled */
  onReconnect?: McpServerAction;
  /** Renders the "Authenticate" button for servers that need auth */
  onAuthenticate?: McpServerAction;
  /** Renders the "Enable" button for disabled servers */
  onEnable?: McpServerAction;
  /** Renders the "Disable" button for enabled servers */
  onDisable?: McpServerAction;
  /** Shows one switch that calls `onEnable` or `onDisable` instead of the Enable and Disable buttons, `false` by default */
  enabledSwitch?: boolean;
  /** Renders the "Edit" button in the configuration tab */
  onEdit?: (server: McpServer) => void;
  /** Renders the "Remove" button in the configuration tab, the removal is confirmed in a dialog */
  onRemove?: McpServerAction;
  /** Shows a settings form (sections of secret, text, url, select and switch fields with Save) in place of the tabs */
  settings?: McpServerSettings;
  /** Padding of the card around the detail, for example `md` on `Paper p="md"`: the dividers of the `settings` form reach past it to the card edges */
  settingsDividerInset?: MantineSpacing;
  /** Button, tab and field overrides */
  labels?: Partial<McpServerDetailLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const MASK = '••••••••';
const CONNECT_ACTION_KEYS = ['authenticate', 'reconnect', 'enable'];
const WIDE_WIDTH = 480;

function PairsValue({ pairs, labels }: { pairs: KeyValuePair[]; labels: McpServerDetailLabels }) {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  return (
    <Stack gap={4}>
      {pairs.map((pair) => {
        const hidden = pair.secret && !revealed.has(pair.id);
        const toggleLabel = `${hidden ? labels.showValue : labels.hideValue}: ${pair.key}`;
        return (
          <Group key={pair.id} gap={6} wrap="nowrap" align="center">
            <Code>{pair.key}</Code>
            <Text size="sm" ff="monospace" className={classes.breakAll}>
              {hidden ? MASK : pair.value}
            </Text>
            {pair.secret && (
              <Tooltip label={toggleLabel}>
                <ActionIcon
                  size="sm"
                  variant="subtle"
                  color="gray"
                  aria-label={toggleLabel}
                  onClick={() => toggle(pair.id)}
                >
                  {hidden ? <IconEye size={14} /> : <IconEyeOff size={14} />}
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        );
      })}
    </Stack>
  );
}

function stopPropagation(event: React.SyntheticEvent) {
  event.stopPropagation();
}

function ToolRow({
  tool,
  labels,
  expandable,
  expanded,
  onToggle,
}: {
  tool: McpToolDefinition;
  labels: McpServerDetailLabels;
  expandable: boolean;
  expanded: boolean;
  onToggle: () => void;
}) {
  const toggleLabel = `${expanded ? labels.hideSchema : labels.showSchema}: ${getMcpToolDisplayName(tool)}`;

  return (
    <Stack gap={4}>
      <EntityListItem
        title={getMcpToolDisplayName(tool)}
        titleLines={2}
        description={tool.description}
        icon={<IconTool size={16} className={classes.rowIcon} />}
        badges={
          <Box className={classes.toolBadges}>
            <McpToolAnnotationBadges annotations={tool.annotations} labels={labels.annotations} />
          </Box>
        }
        meta={
          expandable ? (
            <ActionIcon
              size="sm"
              variant="subtle"
              color="gray"
              className={classes.schemaToggle}
              aria-label={toggleLabel}
              aria-expanded={expanded}
              onClick={(event: React.MouseEvent) => {
                stopPropagation(event);
                onToggle();
              }}
            >
              <IconChevronRight
                size={14}
                className={classes.chevron}
                data-expanded={expanded || undefined}
              />
            </ActionIcon>
          ) : undefined
        }
      />
      {expandable && expanded && (
        <Box className={classes.toolSchema} onClick={stopPropagation} onKeyDown={stopPropagation}>
          <SchemaView
            schema={tool.inputSchema ?? { type: 'object' }}
            labels={{ empty: labels.noInput }}
          />
        </Box>
      )}
    </Stack>
  );
}

function ListSkeleton() {
  return (
    <Stack gap="sm" aria-busy="true">
      {[0, 1, 2].map((index) => (
        <Stack key={index} gap={6}>
          <Skeleton height={10} width="40%" radius="sm" />
          <Skeleton height={8} width="80%" radius="sm" />
        </Stack>
      ))}
    </Stack>
  );
}

function McpServerDetailView({
  server,
  loading = false,
  tab,
  onTabChange,
  onSelectTool,
  expandableTools = false,
  onReconnect,
  onAuthenticate,
  onEnable,
  onDisable,
  enabledSwitch = false,
  onEdit,
  onRemove,
  settings,
  settingsDividerInset,
  labels: labelsOverride,
  className,
  style,
}: McpServerDetailProps) {
  const labels = { ...DEFAULT_MCP_SERVER_DETAIL_LABELS, ...labelsOverride };
  const { ref, width } = useElementSize();
  const [uncontrolledTab, setUncontrolledTab] = useState<McpServerDetailTab>('tools');
  const [toolQuery, setToolQuery] = useState('');
  const [openSchemas, setOpenSchemas] = useState<ReadonlySet<string>>(new Set());
  const action = usePendingActions(labels.actionFailed);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const anyPending = ['authenticate', 'reconnect', 'enable', 'disable'].some(action.isPending);
  const activeTab = tab ?? uncontrolledTab;
  const isCompact = width > 0 && width < WIDE_WIDTH;
  const isDisabled = server.status === 'disabled';
  const isConnected = server.status === 'connected';
  const isConnecting = server.status === 'connecting';
  const showSwitch = enabledSwitch && Boolean(isDisabled ? onEnable : onDisable);
  const switchPending = action.isPending('enable') || action.isPending('disable');
  const switchChecked = action.isPending('enable')
    ? true
    : action.isPending('disable')
      ? false
      : !isDisabled;
  const tools = server.tools ?? [];
  const toolsPending = !server.tools && isConnected && (server.toolCount ?? 0) > 0;
  const resources = server.resources ?? [];
  const prompts = server.prompts ?? [];
  const pairs = server.transport === 'stdio' ? server.env : server.headers;
  const capabilities = Object.entries(server.capabilities ?? {})
    .filter(([, enabled]) => enabled)
    .map(([name]) => name);

  const toggleSchema = (name: string) =>
    setOpenSchemas((current) => {
      const next = new Set(current);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });

  const setTab = (value: string | null) => {
    if (!value) {
      return;
    }
    setUncontrolledTab(value as McpServerDetailTab);
    onTabChange?.(value as McpServerDetailTab);
  };

  const actionButton = (
    key: string,
    label: string,
    icon: React.ReactNode,
    callback: McpServerAction | undefined,
    variant: 'filled' | 'default' | 'light' = 'default',
    color?: string
  ) =>
    callback ? (
      <Button
        key={key}
        size="xs"
        variant={variant}
        color={color}
        leftSection={icon}
        loading={action.isPending(key)}
        disabled={
          (anyPending && !action.isPending(key)) ||
          (isConnecting && CONNECT_ACTION_KEYS.includes(key))
        }
        onClick={() => action.run(key, () => callback(server))}
      >
        {label}
      </Button>
    ) : null;

  const notLoadedLabel =
    server.status === 'needs-auth'
      ? labels.notAuthenticated
      : isDisabled
        ? labels.notEnabled
        : labels.notConnected;

  const notLoaded = (empty: string) => (
    <EmptyState
      size="sm"
      py="lg"
      description={isConnected ? empty : notLoadedLabel}
      icon={isDisabled ? <IconPlayerPause /> : undefined}
    />
  );

  const count = (value: number | undefined) =>
    loading || value === undefined ? undefined : (
      <Badge size="xs" variant="light" color="gray" circle={value < 10}>
        {value}
      </Badge>
    );

  return (
    <Stack ref={ref} gap="md" className={className} style={style}>
      <Group justify="space-between" align="flex-start" gap="sm">
        <Group gap="sm" wrap="nowrap" align="flex-start" className={classes.header}>
          <ThemeIcon variant="tile" size="lg" className={classes.tile} aria-hidden>
            <McpTransportIcon transport={server.transport} />
          </ThemeIcon>
          <Stack gap={4} className={classes.header}>
            <Group gap="xs" wrap="wrap">
              <Text
                component="h2"
                size="sm"
                fw={500}
                className={cx(classes.title, classes.breakAll)}
              >
                {server.name}
              </Text>
              <StatusBadge
                status={getMcpAgentUiStatus(server.status)}
                label={labels.status[server.status]}
              />
            </Group>
            <Group gap="xs" wrap="wrap">
              <Badge
                size="sm"
                variant="light"
                color="gray"
                classNames={{ section: classes.transportGlyph }}
                leftSection={<McpTransportIcon transport={server.transport} size={12} />}
              >
                {labels.transports[server.transport]}
              </Badge>
              {server.scope && (
                <Badge size="sm" variant="light" color="gray">
                  {labels.scopes[server.scope]}
                </Badge>
              )}
              {server.version && (
                <Text size="xs" c="dimmed">
                  {labels.version} {server.version}
                </Text>
              )}
            </Group>
          </Stack>
        </Group>
        <Group gap="xs" wrap="wrap">
          {server.status === 'needs-auth' &&
            actionButton(
              'authenticate',
              labels.authenticate,
              <IconKey size={14} />,
              onAuthenticate,
              'filled'
            )}
          {!isDisabled &&
            actionButton('reconnect', labels.reconnect, <IconRefresh size={14} />, onReconnect)}
          {!showSwitch &&
            (isDisabled
              ? actionButton(
                  'enable',
                  labels.enable,
                  <IconPlayerPlay size={14} />,
                  onEnable,
                  'filled'
                )
              : actionButton('disable', labels.disable, <IconPlayerPause size={14} />, onDisable))}
          {showSwitch && (
            <Switch
              aria-label={labels.enabledSwitch}
              checked={switchChecked}
              disabled={anyPending && !switchPending}
              aria-busy={switchPending || undefined}
              className={classes.enabledSwitch}
              onChange={(event) => {
                if (switchPending) {
                  return;
                }
                const key = event.currentTarget.checked ? 'enable' : 'disable';
                const callback = key === 'enable' ? onEnable : onDisable;
                if (callback) {
                  action.run(key, () => callback(server), { exclusive: true });
                }
              }}
            />
          )}
        </Group>
      </Group>

      {server.status === 'error' && (
        <Alert
          color="red"
          variant="light"
          title={labels.connectionFailed}
          icon={<IconAlertCircle size={16} />}
        >
          {server.error && (
            <Text size="sm" ff="monospace" className={classes.breakAll}>
              {server.error}
            </Text>
          )}
        </Alert>
      )}
      {server.status === 'needs-auth' && (
        <Alert color="orange" variant="light" icon={<IconLock size={16} />}>
          {labels.needsAuth}
        </Alert>
      )}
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

      {settings ? (
        <McpServerSettingsForm
          settings={settings}
          dividerInset={settingsDividerInset}
          labels={{
            save: labels.settingsSave,
            discard: labels.settingsDiscard,
            saved: labels.settingsSaved,
            required: labels.settingsRequired,
            invalidUrl: labels.settingsInvalidUrl,
            saveFailed: labels.settingsSaveFailed,
            showSecret: labels.showSecret,
            hideSecret: labels.hideSecret,
            secretStored: labels.settingsSecretStored,
          }}
        />
      ) : (
        <Tabs
          value={activeTab}
          onChange={setTab}
          keepMounted={false}
          classNames={{ list: classes.tabsList, tab: classes.tab }}
        >
          <Tabs.List>
            <Tabs.Tab
              value="tools"
              leftSection={isCompact ? undefined : <IconTool size={14} />}
              rightSection={count(server.tools ? tools.length : getMcpToolCount(server))}
            >
              {labels.tools}
            </Tabs.Tab>
            <Tabs.Tab
              value="resources"
              leftSection={isCompact ? undefined : <IconFileText size={14} />}
              rightSection={count(server.resources?.length)}
            >
              {labels.resources}
            </Tabs.Tab>
            <Tabs.Tab
              value="prompts"
              leftSection={isCompact ? undefined : <IconMessage size={14} />}
              rightSection={count(server.prompts?.length)}
            >
              {labels.prompts}
            </Tabs.Tab>
            <Tabs.Tab value="configuration">{labels.configuration}</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="tools" pt="md">
            {loading || toolsPending ? (
              <ListSkeleton />
            ) : tools.length === 0 ? (
              notLoaded(labels.noTools)
            ) : (
              <EntityList<McpToolDefinition>
                items={tools}
                getId={(tool) => tool.name}
                onSelect={onSelectTool}
                ariaLabel={labels.tools}
                search={
                  tools.length > 5
                    ? {
                        value: toolQuery,
                        onChange: setToolQuery,
                        placeholder: labels.searchTools,
                        filter: matchesMcpToolQuery,
                      }
                    : undefined
                }
                renderItem={(tool) => (
                  <ToolRow
                    tool={tool}
                    labels={labels}
                    expandable={expandableTools}
                    expanded={openSchemas.has(tool.name)}
                    onToggle={() => toggleSchema(tool.name)}
                  />
                )}
              />
            )}
          </Tabs.Panel>

          <Tabs.Panel value="resources" pt="md">
            {loading ? (
              <ListSkeleton />
            ) : resources.length === 0 ? (
              notLoaded(labels.noResources)
            ) : (
              <Stack gap={4}>
                {resources.map((resource) => (
                  <EntityListItem
                    key={resource.uri}
                    title={resource.name}
                    description={resource.description ?? resource.uri}
                    icon={<IconFileText size={16} className={classes.rowIcon} />}
                    meta={resource.mimeType}
                  />
                ))}
              </Stack>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="prompts" pt="md">
            {loading ? (
              <ListSkeleton />
            ) : prompts.length === 0 ? (
              notLoaded(labels.noPrompts)
            ) : (
              <Stack gap={4}>
                {prompts.map((prompt) => (
                  <EntityListItem
                    key={prompt.name}
                    title={prompt.name}
                    icon={<IconMessage size={16} className={classes.rowIcon} />}
                    descriptionLines={3}
                    description={
                      <>
                        {prompt.description}
                        {prompt.arguments && prompt.arguments.length > 0 && (
                          <>
                            {prompt.description && <br />}
                            {labels.promptArguments}: {formatMcpPromptArguments(prompt.arguments)}
                          </>
                        )}
                      </>
                    }
                  />
                ))}
              </Stack>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="configuration" pt="md">
            <Stack gap="md">
              <DataList size="sm" withDivider orientation={isCompact ? 'vertical' : 'horizontal'}>
                <DataList.Item>
                  <DataList.ItemLabel>{labels.transport}</DataList.ItemLabel>
                  <DataList.ItemValue>{labels.transports[server.transport]}</DataList.ItemValue>
                </DataList.Item>
                {server.scope && (
                  <DataList.Item>
                    <DataList.ItemLabel>{labels.scope}</DataList.ItemLabel>
                    <DataList.ItemValue>{labels.scopes[server.scope]}</DataList.ItemValue>
                  </DataList.Item>
                )}
                {server.transport === 'stdio' ? (
                  <>
                    <DataList.Item>
                      <DataList.ItemLabel>{labels.command}</DataList.ItemLabel>
                      <DataList.ItemValue>
                        <Code className={classes.breakAll}>{server.command}</Code>
                      </DataList.ItemValue>
                    </DataList.Item>
                    {server.args && server.args.length > 0 && (
                      <DataList.Item>
                        <DataList.ItemLabel>{labels.arguments}</DataList.ItemLabel>
                        <DataList.ItemValue>
                          <Group gap={4} wrap="wrap">
                            {server.args.map((arg, index) => (
                              <Code key={`${index}-${arg}`} className={classes.breakAll}>
                                {arg}
                              </Code>
                            ))}
                          </Group>
                        </DataList.ItemValue>
                      </DataList.Item>
                    )}
                  </>
                ) : (
                  <DataList.Item>
                    <DataList.ItemLabel>{labels.url}</DataList.ItemLabel>
                    <DataList.ItemValue>
                      <Code className={classes.breakAll}>{server.url}</Code>
                    </DataList.ItemValue>
                  </DataList.Item>
                )}
                {pairs && pairs.length > 0 && (
                  <DataList.Item>
                    <DataList.ItemLabel>
                      {server.transport === 'stdio' ? labels.environment : labels.headers}
                    </DataList.ItemLabel>
                    <DataList.ItemValue>
                      <PairsValue pairs={pairs} labels={labels} />
                    </DataList.ItemValue>
                  </DataList.Item>
                )}
                {capabilities.length > 0 && (
                  <DataList.Item>
                    <DataList.ItemLabel>{labels.capabilities}</DataList.ItemLabel>
                    <DataList.ItemValue>
                      <Group gap={4} wrap="wrap">
                        {capabilities.map((name) => (
                          <Badge key={name} size="xs" variant="light" color="gray">
                            {name}
                          </Badge>
                        ))}
                      </Group>
                    </DataList.ItemValue>
                  </DataList.Item>
                )}
                {server.instructions && (
                  <DataList.Item>
                    <DataList.ItemLabel>{labels.instructions}</DataList.ItemLabel>
                    <DataList.ItemValue>
                      <Text size="sm" className={classes.preWrap}>
                        {server.instructions}
                      </Text>
                    </DataList.ItemValue>
                  </DataList.Item>
                )}
              </DataList>
              {(onEdit || onRemove) && (
                <Group gap="xs">
                  {onEdit && (
                    <Button
                      size="xs"
                      variant="default"
                      leftSection={<IconEdit size={14} />}
                      onClick={() => onEdit(server)}
                    >
                      {labels.edit}
                    </Button>
                  )}
                  {onRemove && (
                    <Button
                      size="xs"
                      variant="subtle"
                      color="red"
                      leftSection={<IconTrash size={14} />}
                      onClick={() => setConfirmRemove(true)}
                    >
                      {labels.remove}
                    </Button>
                  )}
                </Group>
              )}
            </Stack>
          </Tabs.Panel>
        </Tabs>
      )}
      {onRemove && (
        <ConfirmDialog
          opened={confirmRemove}
          danger
          title={labels.removeTitle}
          message={fillTemplate(labels.removeMessage, { name: server.name })}
          labels={{ confirm: labels.remove, cancel: labels.cancel, error: labels.actionFailed }}
          onConfirm={() => onRemove(server)}
          onClose={() => setConfirmRemove(false)}
        />
      )}
    </Stack>
  );
}

/** One MCP server: status and actions, then its tools, resources, prompts and configuration, or a settings form with `settings` */
export const McpServerDetail = memo(function McpServerDetail(props: McpServerDetailProps) {
  return <McpServerDetailView key={props.server.id} {...props} />;
});

McpServerDetail.displayName = 'McpServerDetail';
