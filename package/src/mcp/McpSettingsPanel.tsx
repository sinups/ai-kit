import React, { memo, useEffect, useRef, useState } from 'react';
import { Box, EmptyState } from '@mantine/core';
import { IconServer } from '@tabler/icons-react';
import { MasterDetail, type MasterDetailLabels } from '../primitives/MasterDetail/MasterDetail';
import { McpServerDetail, type McpServerDetailLabels } from './McpServerDetail';
import { McpServerList, type McpServerListLabels, type McpServerListProps } from './McpServerList';
import { McpServerWizardModal, type McpServerWizardLabels } from './McpServerWizard';
import { McpToolDetail, type McpToolDetailLabels } from './McpToolDetail';
import classes from './McpSettingsPanel.module.css';
import type { McpServer, McpServerAction, McpServerDraft, McpToolDefinition } from './types';

export type McpSettingsPanelLabels = {
  /** Labels of the server list */
  list: Partial<McpServerListLabels>;
  /** Labels of the server detail */
  detail: Partial<McpServerDetailLabels>;
  /** Labels of the tool detail */
  tool: Partial<McpToolDetailLabels>;
  /** Labels of the add and edit wizard */
  wizard: Partial<McpServerWizardLabels>;
  /** Back button above the server detail when narrow, `Servers` by default */
  back: string;
  /** Labels of the two panes: the empty detail on wide widths and the back button */
  masterDetail: Partial<MasterDetailLabels>;
  /** Detail placeholder title when wide and nothing is selected, `Select a server` by default */
  emptyTitle: string;
  /** Detail placeholder description, `Its tools, resources and configuration appear here` by default */
  emptyDescription: string;
};

export const DEFAULT_MCP_SETTINGS_PANEL_LABELS: McpSettingsPanelLabels = {
  list: {},
  detail: {},
  tool: {},
  wizard: {},
  back: 'Servers',
  masterDetail: {},
  emptyTitle: 'Select a server',
  emptyDescription: 'Its tools, resources and configuration appear here',
};

export interface McpSettingsPanelProps {
  /** Configured servers */
  servers: McpServer[];
  /** Shows skeleton rows in the list */
  loading?: boolean;
  /** Error message shown instead of the list */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Controlled id of the selected server */
  selectedId?: string | null;
  /** Called when the selected server changes */
  onSelectedIdChange?: (id: string | null) => void;
  /** Enables the add wizard; resolve to close it, reject to show the message */
  onAdd?: (draft: McpServerDraft) => void | Promise<void>;
  /** Enables editing through the wizard; `draft.id` is the edited server id */
  onUpdate?: (draft: McpServerDraft) => void | Promise<void>;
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
  /** Renders a "Try tool" button in the tool detail */
  onTryTool?: (server: McpServer, tool: McpToolDefinition) => void;
  /** Attributes added to every row of the server list, for example `data-cy` handles */
  getRowProps?: McpServerListProps['getRowProps'];
  /** Overrides of the default English labels of the list, detail, tool detail and wizard */
  labels?: Partial<McpSettingsPanelLabels>;
  /** Line under the server list with the count of connected servers; when omitted it follows the look: shown in Modern, hidden in Default */
  withSummary?: boolean;
  /** Width of the server list when wide, `380` by default */
  listWidth?: number;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type WizardState = { opened: boolean; server?: McpServer };

type OpenTool = { serverId: string; name: string };

/** MCP settings screen: server list, server and tool details, add and edit wizard; fills the parent height */
export const McpSettingsPanel = memo(function McpSettingsPanel({
  servers,
  loading,
  error,
  onRetry,
  selectedId,
  onSelectedIdChange,
  onAdd,
  onUpdate,
  onReconnect,
  onAuthenticate,
  onEnable,
  onDisable,
  onRemove,
  onTryTool,
  getRowProps,
  labels: labelsProp,
  withSummary,
  listWidth = 380,
  className,
  style,
}: McpSettingsPanelProps) {
  const labels = { ...DEFAULT_MCP_SETTINGS_PANEL_LABELS, ...labelsProp };
  const [uncontrolledId, setUncontrolledId] = useState<string | null>(null);
  const [openTool, setOpenTool] = useState<OpenTool | null>(null);
  const [wizard, setWizard] = useState<WizardState>({ opened: false });

  const currentId = selectedId !== undefined ? selectedId : uncontrolledId;
  const server = servers.find((item) => item.id === currentId) ?? null;
  const toolName = openTool && openTool.serverId === server?.id ? openTool.name : null;
  const tool = server?.tools?.find((item) => item.name === toolName) ?? null;

  const select = (id: string | null) => {
    setUncontrolledId(id);
    setOpenTool(null);
    onSelectedIdChange?.(id);
  };

  const presentIdRef = useRef<string | null>(null);
  const isPresent = server !== null;
  useEffect(() => {
    if (loading) {
      return;
    }
    if (!isPresent && currentId !== null && presentIdRef.current === currentId) {
      presentIdRef.current = null;
      select(null);
      return;
    }
    presentIdRef.current = isPresent ? currentId : null;
  });

  const handleRemove: McpServerAction | undefined = onRemove
    ? async (target) => {
        await onRemove(target);
        if (target.id === currentId) {
          select(null);
        }
      }
    : undefined;

  let detail: React.ReactNode = null;
  if (server && tool) {
    detail = (
      <Box className={classes.detail}>
        <McpToolDetail
          tool={tool}
          serverName={server.name}
          onBack={() => setOpenTool(null)}
          onTry={onTryTool ? (target) => onTryTool(server, target) : undefined}
          labels={labels.tool}
        />
      </Box>
    );
  } else if (server) {
    detail = (
      <Box className={classes.detail}>
        <McpServerDetail
          server={server}
          onSelectTool={(target) => setOpenTool({ serverId: server.id, name: target.name })}
          onReconnect={onReconnect}
          onAuthenticate={onAuthenticate}
          onEnable={onEnable}
          onDisable={onDisable}
          onRemove={handleRemove}
          onEdit={onUpdate ? (target) => setWizard({ opened: true, server: target }) : undefined}
          labels={labels.detail}
        />
      </Box>
    );
  }

  const wizardSubmit = wizard.server ? onUpdate : onAdd;

  return (
    <>
      <MasterDetail
        className={className}
        style={style}
        listWidth={listWidth}
        list={
          <Box
            className={classes.list}
            data-summary={withSummary === undefined ? 'look' : undefined}
          >
            <McpServerList
              withSummary={withSummary ?? true}
              servers={servers}
              selectedId={currentId}
              onSelect={(item) => select(item.id)}
              loading={loading}
              error={error}
              onRetry={onRetry}
              onAdd={onAdd ? () => setWizard({ opened: true }) : undefined}
              onReconnect={onReconnect}
              onAuthenticate={onAuthenticate}
              onEnable={onEnable}
              onDisable={onDisable}
              onRemove={handleRemove}
              getRowProps={getRowProps}
              labels={labels.list}
            />
          </Box>
        }
        detail={detail}
        onBack={tool ? undefined : () => select(null)}
        labels={{ back: labels.back, ...labels.masterDetail }}
        emptyDetail={
          <EmptyState
            h="100%"
            p="xl"
            icon={<IconServer />}
            title={labels.masterDetail.emptyTitle ?? labels.emptyTitle}
            description={labels.masterDetail.emptyDescription ?? labels.emptyDescription}
          />
        }
      />
      {wizardSubmit && (
        <McpServerWizardModal
          opened={wizard.opened}
          onClose={() => setWizard((current) => ({ ...current, opened: false }))}
          onSubmit={wizardSubmit}
          initialServer={wizard.server}
          existingNames={servers.map((item) => item.name)}
          labels={labels.wizard}
        />
      )}
    </>
  );
});

McpSettingsPanel.displayName = 'McpSettingsPanel';
