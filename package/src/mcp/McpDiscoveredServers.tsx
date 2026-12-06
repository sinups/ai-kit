import React, { memo, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
} from '@mantine/core';
import { IconAlertCircle, IconCheck, IconX } from '@tabler/icons-react';
import { usePendingActions } from '../hooks/use-pending-actions';
import { EntityListItem } from '../primitives/EntityList/EntityListItem';
import { getMcpServerTarget } from './mcp-server';
import classes from './McpDiscoveredServers.module.css';
import { MCP_TRANSPORT_LABELS, McpTransportIcon } from './McpTransportIcon';
import type { McpDiscoveredServer, McpTransport } from './types';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';

export type McpDiscoveredServersLabels = {
  /** Title for two or more servers; `{count}` is replaced with the number of servers */
  title: string;
  /** Title for a single server; used when `title` is not overridden or when this key is set too */
  titleOne: string;
  description: string;
  selectAll: string;
  approve: string;
  reject: string;
  /** `{count}` is replaced with the number of selected servers */
  selected: string;
  error: string;
  dismiss: string;
  transports: Record<McpTransport, string>;
};

export const DEFAULT_MCP_DISCOVERED_SERVERS_LABELS: McpDiscoveredServersLabels = {
  title: 'Found {count} new MCP servers in this project',
  titleOne: 'Found {count} new MCP server in this project',
  description: 'Project servers can run commands on your machine. Approve only the ones you trust.',
  selectAll: 'Select all',
  approve: 'Approve selected',
  reject: 'Reject',
  selected: '{count} selected',
  error: 'Could not save the decision',
  dismiss: 'Dismiss',
  transports: MCP_TRANSPORT_LABELS,
};

export type McpDiscoveredServersLabelOverrides = Partial<
  Omit<McpDiscoveredServersLabels, 'title'>
> & {
  title?: string | ((count: number) => string);
};

export function getMcpDiscoveredServersTitle(
  count: number,
  overrides: McpDiscoveredServersLabelOverrides = {}
): string {
  const { title, titleOne } = overrides;
  if (typeof title === 'function') {
    return title(count);
  }
  const useOne = count === 1 && (titleOne !== undefined || title === undefined);
  const template = useOne
    ? (titleOne ?? DEFAULT_MCP_DISCOVERED_SERVERS_LABELS.titleOne)
    : (title ?? DEFAULT_MCP_DISCOVERED_SERVERS_LABELS.title);
  return fillTemplate(template, { count });
}

export interface McpDiscoveredServersProps {
  /** Servers found in project configuration that the user has not approved or rejected yet; nothing renders when empty */
  servers: McpDiscoveredServer[];
  /** Called with the selected servers; the buttons show a loader until the promise settles */
  onApprove: (servers: McpDiscoveredServer[]) => void | Promise<void>;
  /** Called with all listed servers, selected or not, to dismiss the prompt; the Reject button is hidden when omitted */
  onReject?: (servers: McpDiscoveredServer[]) => void | Promise<void>;
  /** Ids selected initially, all servers by default; servers added to the list later start selected */
  defaultSelectedIds?: string[];
  /** Button and message overrides; `title` may also be a function of the server count for plural forms */
  labels?: McpDiscoveredServersLabelOverrides;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** Prompt that lists MCP servers found in project configuration and lets the user approve a selection or reject them */
export const McpDiscoveredServers = memo(function McpDiscoveredServers({
  servers,
  onApprove,
  onReject,
  defaultSelectedIds,
  labels: labelsOverride,
  className,
  style,
}: McpDiscoveredServersProps) {
  const labels = { ...DEFAULT_MCP_DISCOVERED_SERVERS_LABELS, ...labelsOverride };
  const action = usePendingActions(labels.error);
  const [deselected, setDeselected] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        defaultSelectedIds
          ? servers.filter((server) => !defaultSelectedIds.includes(server.id)).map(({ id }) => id)
          : []
      )
  );
  const selectedServers = servers.filter((server) => !deselected.has(server.id));
  const selectedIds = selectedServers.map((server) => server.id);
  const pending = action.isPending('approve') || action.isPending('reject');
  const title = getMcpDiscoveredServersTitle(servers.length, labelsOverride);

  if (servers.length === 0) {
    return null;
  }

  const allSelected = selectedIds.length === servers.length;
  const toggle = (id: string) =>
    setDeselected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  return (
    <Paper withBorder radius="md" className={cx(classes.card, className)} style={style}>
      <Stack gap="sm" className={classes.body}>
        <Stack gap={2} className={classes.head}>
          <Text size="sm" fw={500} className={classes.title}>
            {title}
          </Text>
          <Text size="xs" c="dimmed">
            {labels.description}
          </Text>
        </Stack>

        <Divider className={classes.rule} />

        {action.error && (
          <Box className={classes.notice}>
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
          </Box>
        )}

        <Stack gap="sm" className={classes.list}>
          <Checkbox
            size="xs"
            label={labels.selectAll}
            checked={allSelected}
            indeterminate={selectedIds.length > 0 && !allSelected}
            disabled={pending}
            onChange={() =>
              setDeselected(allSelected ? new Set(servers.map((server) => server.id)) : new Set())
            }
            px="sm"
          />

          <Stack gap={4} role="group" aria-label={title}>
            {servers.map((server) => (
              <Group key={server.id} gap={0} wrap="nowrap" align="center">
                <Box component="label" px="sm" className={classes.check}>
                  <Checkbox
                    size="xs"
                    aria-label={server.name}
                    checked={!deselected.has(server.id)}
                    disabled={pending}
                    onChange={() => toggle(server.id)}
                  />
                </Box>
                <Box className={classes.header} flex={1}>
                  <EntityListItem
                    title={server.name}
                    icon={<McpTransportIcon transport={server.transport} />}
                    badges={
                      <Badge size="xs" variant="light" color="gray">
                        {labels.transports[server.transport]}
                      </Badge>
                    }
                    description={
                      <>
                        <span>{getMcpServerTarget(server)}</span>
                        <br />
                        <span>{server.source}</span>
                      </>
                    }
                    descriptionLines={2}
                    disabled={pending}
                    onClick={() => toggle(server.id)}
                  />
                </Box>
              </Group>
            ))}
          </Stack>
        </Stack>

        <Divider className={classes.rule} />

        <Group justify="space-between" wrap="wrap" gap="xs" className={classes.foot}>
          <Text size="xs" c="dimmed" aria-live="polite" className={classes.count}>
            {fillTemplate(labels.selected, { count: selectedIds.length })}
          </Text>
          <Group gap="xs" wrap="nowrap" className={classes.actions}>
            {onReject && (
              <Button
                size="xs"
                variant="subtle"
                color="gray"
                className={classes.reject}
                leftSection={<IconX size={14} />}
                loading={action.isPending('reject')}
                disabled={pending && !action.isPending('reject')}
                onClick={() => action.run('reject', () => onReject(servers))}
              >
                {labels.reject}
              </Button>
            )}
            <Button
              size="xs"
              leftSection={<IconCheck size={14} />}
              loading={action.isPending('approve')}
              disabled={selectedIds.length === 0 || (pending && !action.isPending('approve'))}
              onClick={() => action.run('approve', () => onApprove(selectedServers))}
            >
              {labels.approve}
            </Button>
          </Group>
        </Group>
      </Stack>
    </Paper>
  );
});

McpDiscoveredServers.displayName = 'McpDiscoveredServers';
