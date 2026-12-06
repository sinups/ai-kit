import React, { memo, useMemo, useState } from 'react';
import {
  Accordion,
  Alert,
  Badge,
  Box,
  Button,
  Code,
  EmptyState,
  Group,
  Loader,
  Skeleton,
  Stack,
  Switch,
  Text,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconEdit,
  IconMessageChatbot,
  IconPlus,
  IconTerminal2,
  IconTrash,
  IconWebhook,
} from '@tabler/icons-react';
import { usePendingActions } from '../hooks/use-pending-actions';
import { ConfirmDialog } from '../primitives/ConfirmDialog/ConfirmDialog';
import { EntityList } from '../primitives/EntityList/EntityList';
import { EntityListCreateButton } from '../primitives/EntityList/EntityListCreateButton';
import { EntityListItem } from '../primitives/EntityList/EntityListItem';
import { cx } from '../utils/cx';
import {
  DEFAULT_HOOK_MESSAGES,
  countHooksByEvent,
  describeMatcher,
  getHookEventText,
  getHookScopeText,
  getHookSummary,
  type HookMessages,
} from './hook-wizard';
import { HookWizard, type HookWizardLabels } from './HookWizard';
import {
  HOOK_EVENTS,
  HOOK_EVENT_ORDER,
  type HookConfig,
  type HookEvent,
  type HookEventTextOverrides,
  type HookScopeTextOverrides,
} from './types';
import classes from './HooksPanel.module.css';
import { fillTemplate } from '../utils/fill-template';

export type HookSaveMode = 'create' | 'edit';

export interface HooksPanelLabels {
  /** Heading of the panel, `Hooks` by default */
  title: string;
  /** Line under the heading */
  description: string;
  /** Button that opens the wizard, next to the heading, inside every event and in the empty state */
  addHook: string;
  /** Menu item that opens the wizard on a hook */
  edit: string;
  /** Menu item that asks to delete a hook, and the confirm button of that dialog */
  delete: string;
  /** Start of the accessible name of the enable switch of a hook, followed by its matcher */
  enabled: string;
  /** Button of the error alert that calls `onRetry`, `Retry` by default */
  retry: string;
  /** Title of the empty state when `hooks` is empty */
  emptyTitle: string;
  /** Line under the empty state title */
  emptyDescription: string;
  /** Shown inside an expanded event that has no hooks */
  emptyEvent: string;
  /** Title of a hook row of type `command` for an event without matchers, and the name of its icon */
  command: string;
  /** Title of a hook row of type `prompt` for an event without matchers, and the name of its icon */
  prompt: string;
  /** Shown above the events when an action rejects without a message */
  error: string;
  /** Cancel button of the delete dialog */
  cancel: string;
  /** Accessible name of the loader of a hook whose action is running */
  pending: string;
  /** Title of the delete confirmation */
  deleteTitle: string;
  /** Delete confirmation text after the hook summary, `{event}` is replaced with the event label */
  deleteMessage: string;
  dismiss: string;
  /** Word after the number of hooks in the summary, one hook */
  summaryHook: string;
  /** Word after the number of hooks in the summary, several hooks */
  summaryHooks: string;
  /** Text after the number of disabled hooks in the summary */
  summaryDisabled: string;
  /** Accessible name of the loading placeholder */
  loading: string;
  /** Label and description of an event, per `HookEvent`; missing events keep the English text */
  events: HookEventTextOverrides;
  /** Label of a scope badge, per hook scope; missing scopes keep the English text */
  scopes: HookScopeTextOverrides;
  /** Texts that describe matchers and hooks in rows and the wizard */
  messages: Partial<HookMessages>;
  /** Labels of the hook wizard */
  wizard: Partial<HookWizardLabels>;
}

export interface HooksPanelProps {
  /** Configured hooks of all events */
  hooks: HookConfig[];
  /** Shows skeleton rows instead of hooks */
  loading?: boolean;
  /** Error message shown instead of hooks */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Called with a hook created or edited in the wizard, add and edit actions are hidden when omitted */
  onSave?: (hook: HookConfig, mode: HookSaveMode) => void | Promise<void>;
  /** Called by the delete action, the action is hidden when omitted */
  onDelete?: (hook: HookConfig) => void | Promise<void>;
  /** Called by the enabled switch, the switch is read-only when omitted */
  onToggle?: (hook: HookConfig, enabled: boolean) => void | Promise<void>;
  /** Tool names suggested for matchers in the wizard */
  knownTools?: string[];
  /** Events expanded initially, events with hooks by default */
  defaultExpanded?: HookEvent[];
  /** Overrides of the default English labels of the panel */
  labels?: Partial<HooksPanelLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export const DEFAULT_HOOKS_PANEL_LABELS: HooksPanelLabels = {
  title: 'Hooks',
  description: 'Commands and prompts that run automatically on agent events.',
  addHook: 'Add hook',
  edit: 'Edit',
  delete: 'Delete',
  enabled: 'Enabled',
  retry: 'Retry',
  emptyTitle: 'No hooks yet',
  emptyDescription:
    'Run formatters after edits, block risky commands or add context on session start.',
  emptyEvent: 'No hooks for this event',
  command: 'command',
  prompt: 'prompt',
  error: 'Something went wrong',
  cancel: 'Cancel',
  pending: 'Saving',
  deleteTitle: 'Delete hook',
  deleteMessage: 'will no longer run on {event}.',
  dismiss: 'Dismiss',
  summaryHook: 'hook',
  summaryHooks: 'hooks',
  summaryDisabled: 'off',
  loading: 'Loading',
  events: {},
  scopes: {},
  messages: {},
  wizard: {},
};

/** Hooks grouped by event with counters, per-hook enable switch, edit and delete, and a wizard to add hooks */
export const HooksPanel = memo(function HooksPanel({
  hooks,
  loading = false,
  error,
  onRetry,
  onSave,
  onDelete,
  onToggle,
  knownTools,
  defaultExpanded,
  labels: labelsProp,
  className,
  style,
}: HooksPanelProps) {
  const labels = { ...DEFAULT_HOOKS_PANEL_LABELS, ...labelsProp };
  const messages = { ...DEFAULT_HOOK_MESSAGES, ...labels.messages };
  const wizardText = useMemo(
    () => ({
      events: labels.events,
      scopes: labels.scopes,
      messages: labels.messages,
      ...labels.wizard,
    }),
    [labels.events, labels.scopes, labels.messages, labels.wizard]
  );
  const [wizardOpened, setWizardOpened] = useState(false);
  const [draft, setDraft] = useState<Partial<HookConfig> | undefined>(undefined);
  const [expanded, setExpanded] = useState<string[] | null>(defaultExpanded ?? null);
  const [deleteTarget, setDeleteTarget] = useState<HookConfig | null>(null);
  const [deleteOpened, setDeleteOpened] = useState(false);
  const rowActions = usePendingActions(labels.error);

  const counts = useMemo(() => countHooksByEvent(hooks), [hooks]);
  const disabledCount = hooks.filter((hook) => hook.enabled === false).length;
  const expandedEvents = expanded ?? HOOK_EVENT_ORDER.filter((event) => counts[event] > 0);

  const openWizard = (hook?: Partial<HookConfig>) => {
    setDraft(hook);
    setWizardOpened(true);
  };

  const addButton = onSave && (
    <EntityListCreateButton size="xs" onClick={() => openWizard()} className={classes.add}>
      {labels.addHook}
    </EntityListCreateButton>
  );

  const renderHook = (hook: HookConfig) => {
    const matcher = describeMatcher(hook.matcher, messages);
    const supportsMatcher = HOOK_EVENTS[hook.event].supportsMatcher;
    const enabled = hook.enabled !== false;
    const pending = rowActions.isPending(hook.id);
    const actions = [
      ...(onSave
        ? [
            {
              id: 'edit',
              label: labels.edit,
              icon: <IconEdit size={14} />,
              disabled: pending,
              onClick: () => openWizard(hook),
            },
          ]
        : []),
      ...(onDelete
        ? [
            {
              id: 'delete',
              label: labels.delete,
              icon: <IconTrash size={14} />,
              color: 'red',
              disabled: pending,
              onClick: () => {
                setDeleteTarget(hook);
                setDeleteOpened(true);
              },
            },
          ]
        : []),
    ];
    return (
      <EntityListItem
        title={
          supportsMatcher ? (
            <Code className={cx(classes.code, classes.matcher)}>{matcher}</Code>
          ) : (
            <Text component="span" size="sm" fw={500} className={classes.hookName}>
              {hook.type === 'command' ? labels.command : labels.prompt}
            </Text>
          )
        }
        description={
          <span className={hook.type === 'command' ? classes.command : undefined}>
            {getHookSummary(hook)}
          </span>
        }
        descriptionLines={1}
        icon={
          hook.type === 'command' ? (
            <IconTerminal2 size={16} aria-label={labels.command} className={classes.rowIcon} />
          ) : (
            <IconMessageChatbot size={16} aria-label={labels.prompt} className={classes.rowIcon} />
          )
        }
        iconTile="look"
        badges={
          <Badge size="xs" variant="light" color="gray" className={classes.badge}>
            {getHookScopeText(hook.scope, labels.scopes).label}
          </Badge>
        }
        meta={
          <Group gap={6} wrap="nowrap">
            {pending && <Loader size="xs" aria-label={labels.pending} />}
            <Switch
              size="xs"
              checked={enabled}
              disabled={!onToggle || pending}
              aria-label={`${labels.enabled}: ${supportsMatcher ? matcher : getHookSummary(hook)}`}
              onClick={(clickEvent) => clickEvent.stopPropagation()}
              onChange={(changeEvent) => {
                const checked = changeEvent.currentTarget.checked;
                if (onToggle) {
                  rowActions.run(hook.id, () => onToggle(hook, checked));
                }
              }}
            />
          </Group>
        }
        actions={actions.length > 0 ? actions : undefined}
        className={enabled ? undefined : classes.disabled}
      />
    );
  };

  let body: React.ReactNode;
  if (loading) {
    body = (
      <Box role="status" aria-busy="true" aria-label={labels.loading}>
        <Stack gap="xs" className={classes.skeletonSlabs}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} height={44} radius="md" />
          ))}
        </Stack>
        <Stack gap={0} className={classes.skeletonRows}>
          {Array.from({ length: 4 }, (_, index) => (
            <Group key={index} gap="sm" wrap="nowrap" px="sm" py="xs">
              <Skeleton circle height={28} />
              <Stack gap={6} flex={1}>
                <Skeleton height={10} width="55%" radius="sm" />
                <Skeleton height={8} width="85%" radius="sm" />
              </Stack>
            </Group>
          ))}
        </Stack>
      </Box>
    );
  } else if (error) {
    body = (
      <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error}</Text>
          {onRetry && (
            <Button size="xs" variant="default" onClick={onRetry}>
              {labels.retry}
            </Button>
          )}
        </Stack>
      </Alert>
    );
  } else if (hooks.length === 0) {
    body = (
      <EmptyState
        size="sm"
        py="xl"
        icon={<IconWebhook size={20} />}
        title={labels.emptyTitle}
        description={labels.emptyDescription}
      >
        {onSave && (
          <EmptyState.Actions>
            <Button size="xs" leftSection={<IconPlus size={14} />} onClick={() => openWizard()}>
              {labels.addHook}
            </Button>
          </EmptyState.Actions>
        )}
      </EmptyState>
    );
  } else {
    body = (
      <Accordion
        multiple
        variant="default"
        value={expandedEvents}
        onChange={setExpanded}
        classNames={{ control: classes.eventControl, content: classes.eventContent }}
      >
        {HOOK_EVENT_ORDER.map((eventName) => {
          const event = getHookEventText(eventName, labels.events);
          const eventHooks = hooks.filter((hook) => hook.event === eventName);
          return (
            <Accordion.Item key={eventName} value={eventName}>
              <Accordion.Control>
                <Group gap="xs" wrap="nowrap" justify="space-between" pr="xs">
                  <Stack gap={0} miw={0}>
                    <Text size="sm" fw={500} truncate className={classes.eventLabel}>
                      {event.label}
                    </Text>
                    <Text
                      size="xs"
                      c="dimmed"
                      ff="monospace"
                      truncate
                      className={classes.eventName}
                    >
                      {eventName}
                    </Text>
                  </Stack>
                  <Badge
                    size="sm"
                    variant="light"
                    color="gray"
                    circle
                    className={classes.eventCount}
                    data-empty={eventHooks.length === 0 || undefined}
                  >
                    {eventHooks.length}
                  </Badge>
                </Group>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap="xs">
                  <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
                    <Text size="xs" c="dimmed" className={classes.eventDescription}>
                      {event.description}
                    </Text>
                    {onSave && (
                      <Button
                        size="compact-xs"
                        variant="subtle"
                        leftSection={<IconPlus size={12} />}
                        onClick={() => openWizard({ event: eventName })}
                        aria-label={`${labels.addHook}: ${event.label}`}
                        className={classes.eventAdd}
                      >
                        {labels.addHook}
                      </Button>
                    )}
                  </Group>
                  {eventHooks.length > 0 ? (
                    <EntityList
                      items={eventHooks}
                      getId={(hook) => hook.id}
                      renderItem={renderHook}
                      ariaLabel={event.label}
                    />
                  ) : (
                    <Text size="sm" c="dimmed" className={classes.emptyEvent}>
                      {labels.emptyEvent}
                    </Text>
                  )}
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>
          );
        })}
      </Accordion>
    );
  }

  return (
    <Stack gap="md" className={cx(classes.root, className)} style={style}>
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
        <Stack gap={2} miw={0}>
          <Group gap={6} wrap="nowrap">
            <Text component="h3" size="sm" fw={500} className={classes.title}>
              {labels.title}
            </Text>
            {!loading && !error && hooks.length > 0 && (
              <Badge size="xs" className={classes.count} aria-hidden>
                {hooks.length}
              </Badge>
            )}
          </Group>
          <Text size="xs" c="dimmed" className={classes.description}>
            {labels.description}
          </Text>
        </Stack>
        {!loading && !error && hooks.length > 0 && addButton}
      </Group>
      {rowActions.error && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={18} />}
          withCloseButton
          closeButtonLabel={labels.dismiss}
          onClose={() => rowActions.clearError()}
        >
          {rowActions.error}
        </Alert>
      )}
      <Box>{body}</Box>
      {!loading && !error && hooks.length > 0 && (
        <Box className={classes.summary}>
          <Text size="xs" className={classes.summaryText}>
            <span className={classes.summaryNumber}>{hooks.length}</span>{' '}
            {hooks.length === 1 ? labels.summaryHook : labels.summaryHooks}
            {disabledCount > 0 && (
              <>
                <span className={classes.summaryDot}> · </span>
                <span className={classes.summaryNumber}>{disabledCount}</span>{' '}
                {labels.summaryDisabled}
              </>
            )}
          </Text>
        </Box>
      )}
      <ConfirmDialog
        opened={deleteOpened}
        onClose={() => setDeleteOpened(false)}
        danger
        title={labels.deleteTitle}
        labels={{ confirm: labels.delete, cancel: labels.cancel, error: labels.error }}
        message={
          deleteTarget && (
            <>
              <Code>{getHookSummary(deleteTarget)}</Code>{' '}
              {fillTemplate(labels.deleteMessage, {
                event: getHookEventText(deleteTarget.event, labels.events).label,
              })}
            </>
          )
        }
        onConfirm={() =>
          deleteTarget && onDelete
            ? rowActions.run(deleteTarget.id, () => onDelete(deleteTarget), { rethrow: true })
            : undefined
        }
      />
      {onSave && (
        <HookWizard
          opened={wizardOpened}
          onClose={() => setWizardOpened(false)}
          initialHook={draft}
          knownTools={knownTools}
          labels={wizardText}
          onSubmit={(hook) => onSave(hook, draft?.id ? 'edit' : 'create')}
        />
      )}
    </Stack>
  );
});

HooksPanel.displayName = 'HooksPanel';
