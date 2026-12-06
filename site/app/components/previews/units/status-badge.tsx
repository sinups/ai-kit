'use client';

import { useId, useState, type ReactNode } from 'react';
import { Badge, Box, Button, Divider, Group, Stack, Text } from '@mantine/core';
import { IconClock, IconPlayerPause } from '@tabler/icons-react';
import {
  AGENT_UI_STATUSES,
  StatusBadge,
  StatusMark,
  Unfold,
  type AgentUiStatus,
  type StatusMarkStatus,
} from '@sinups/ai-kit';
import { NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

type MarkStatus = StatusMarkStatus;

const MARK_STATUSES: MarkStatus[] = [
  'running',
  'waiting',
  'queued',
  'success',
  'error',
  'cancelled',
  'declined',
];

const MARK_WORDS: Record<MarkStatus, string> = {
  running: '12s',
  waiting: 'Needs approval',
  queued: 'Queued',
  success: '2m 3s',
  error: 'Failed',
  cancelled: 'Cancelled',
  declined: 'Declined',
};

const RUNS: {
  name: string;
  detail: string;
  status: AgentUiStatus;
  label: string;
  icon?: ReactNode;
}[] = [
  {
    name: 'Sync invoices to billing',
    detail: 'Started 2 min ago',
    status: 'running',
    label: 'Running',
  },
  {
    name: 'Draft replies for 14 tickets',
    detail: 'Waiting since 10:42',
    status: 'needs-auth',
    label: 'Needs you',
  },
  { name: 'Weekly usage report', detail: 'Finished in 3m 12s', status: 'success', label: 'Done' },
  {
    name: 'Migrate webhooks to v2',
    detail: 'Rate limited by the provider',
    status: 'error',
    label: 'Failed',
  },
  {
    name: 'Re-index the help center and every linked article',
    detail: 'Tomorrow at 06:00',
    status: 'pending',
    label: 'Scheduled',
    icon: <IconClock />,
  },
  {
    name: 'Clean up stale branches',
    detail: 'Paused by Mara',
    status: 'disabled',
    label: 'Paused',
    icon: <IconPlayerPause />,
  },
];

function AllStatuses() {
  return (
    <Stack gap="lg" align="center" p="md">
      <Group gap="xs" justify="center">
        {AGENT_UI_STATUSES.map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </Group>
      <Group gap="md" justify="center">
        {AGENT_UI_STATUSES.map((status) => (
          <StatusBadge key={status} status={status} variant="dot" />
        ))}
      </Group>
    </Stack>
  );
}

function RunRows({ variant, framed = false }: { variant: 'badge' | 'dot'; framed?: boolean }) {
  return (
    <NarrowFrame>
      {framed && (
        <>
          <Group justify="space-between" wrap="nowrap" gap="sm" px="md" mih="2.75rem">
            <Group gap={6} wrap="nowrap">
              <Text size="xs" fw={500} c="dimmed" tt="uppercase">
                Runs
              </Text>
              <Badge size="xs" circle>
                {RUNS.length}
              </Badge>
            </Group>
            <Group gap={6} wrap="nowrap">
              <Text size="xs" c="dimmed">
                Needs you
              </Text>
              <Badge size="xs" color="orange">
                99+
              </Badge>
            </Group>
          </Group>
          <Divider />
        </>
      )}
      <Stack gap={0} py={framed ? 'xs' : 0}>
        {RUNS.map((run) => (
          <Group key={run.name} justify="space-between" wrap="nowrap" gap="sm" px="md" mih="3rem">
            <Box miw={0} flex={1}>
              <Text size="sm" fw={500} truncate title={run.name}>
                {run.name}
              </Text>
              <Text size="xs" c="dimmed" truncate>
                {run.detail}
              </Text>
            </Box>
            <Box maw="45%" flex="none">
              <StatusBadge
                status={run.status}
                label={run.label}
                icon={run.icon}
                variant={variant}
                size="xs"
              />
            </Box>
          </Group>
        ))}
      </Stack>
      {framed && (
        <>
          <Divider />
          <Group gap="xs" px="md" mih="2.75rem">
            <Text size="sm" c="dimmed">
              Triage agent
            </Text>
            <Badge size="xs" color="violet">
              Beta
            </Badge>
          </Group>
        </>
      )}
    </NarrowFrame>
  );
}

function Sizes() {
  return (
    <Stack gap="md" align="center" p="md">
      <Group gap="xs" justify="center">
        <StatusBadge status="running" size="xs" label="xs" />
        <StatusBadge status="running" label="sm" />
        <StatusBadge status="needs-auth" size="xs" variant="dot" label="dot xs" />
        <StatusBadge status="needs-auth" variant="dot" label="dot sm" />
      </Group>
      <Group gap="xs" justify="center">
        <StatusBadge status="success" label="Connected" withIcon={false} />
        <StatusBadge status="success" label="3 connected" />
        <StatusBadge status="error" label="12 failed" />
      </Group>
      <Box w={150}>
        <StatusBadge status="error" label="Failed to start the language server" />
      </Box>
      <Box w={150}>
        <StatusBadge status="error" variant="dot" label="Failed to start the language server" />
      </Box>
    </Stack>
  );
}

const FLOW: { status: AgentUiStatus; label: string }[] = [
  { status: 'pending', label: 'Queued' },
  { status: 'running', label: 'Connecting' },
  { status: 'needs-auth', label: 'Needs auth' },
  { status: 'success', label: 'Connected' },
  { status: 'error', label: 'Failed to start' },
];

function Lifecycle() {
  const [step, setStep] = useState(1);
  const current = FLOW[step % FLOW.length];
  return (
    <Stack gap={0}>
      <PreviewControls>
        <Button size="xs" variant="default" onClick={() => setStep((value) => value + 1)}>
          Next status
        </Button>
      </PreviewControls>
      <Group gap="lg" justify="center" p="lg" role="status" aria-live="polite">
        <StatusBadge status={current.status} label={current.label} />
        <StatusBadge status={current.status} label={current.label} variant="dot" />
      </Group>
    </Stack>
  );
}

function Marks() {
  return (
    <Stack gap="md" align="center" p="md">
      <Group gap="lg" justify="center">
        {MARK_STATUSES.map((status) => (
          <StatusMark key={status} status={status} aria-label={MARK_WORDS[status]} />
        ))}
      </Group>
      <Group gap="lg" justify="center">
        {MARK_STATUSES.map((status) => (
          <StatusMark key={status} status={status} size={12} aria-label={MARK_WORDS[status]} />
        ))}
      </Group>
      <Group gap="lg" justify="center">
        {MARK_STATUSES.map((status) => (
          <StatusMark key={status} status={status} label={MARK_WORDS[status]} />
        ))}
      </Group>
    </Stack>
  );
}

const STEPS: { name: string; status: MarkStatus; word?: string }[] = [
  { name: 'Read the failing test', status: 'success', word: '4s' },
  {
    name: 'Search the repository for the helper and every place that calls it',
    status: 'success',
    word: '11s',
  },
  { name: 'Run the test suite', status: 'error', word: 'Failed' },
  { name: 'Apply the fix', status: 'running', word: '12s' },
  { name: 'Push the branch', status: 'waiting', word: 'Needs approval' },
  { name: 'Open a pull request', status: 'queued' },
  { name: 'Notify the channel', status: 'cancelled', word: 'Cancelled' },
];

function MarkRows() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="xs">
        {STEPS.map((step) => (
          <Group key={step.name} justify="space-between" wrap="nowrap" gap="sm">
            <Text size="sm" truncate title={step.name}>
              {step.name}
            </Text>
            <StatusMark
              status={step.status}
              label={step.word}
              aria-label={step.word ? undefined : 'Queued'}
            />
          </Group>
        ))}
      </Stack>
    </NarrowFrame>
  );
}

const MARK_FLOW: MarkStatus[] = ['queued', 'running', 'success', 'error', 'cancelled', 'waiting'];

function MarkChange() {
  const [step, setStep] = useState(1);
  const status = MARK_FLOW[step % MARK_FLOW.length];
  return (
    <Stack gap={0}>
      <PreviewControls>
        <Button size="xs" variant="default" onClick={() => setStep((value) => value + 1)}>
          Next status
        </Button>
      </PreviewControls>
      <Group justify="center" p="lg" role="status" aria-live="polite">
        <StatusMark status={status} label={MARK_WORDS[status]} />
      </Group>
    </Stack>
  );
}

function UnfoldBasic({ long = false }: { long?: boolean }) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <NarrowFrame className="p-3">
      <Stack gap={0}>
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Text size="sm" fw={500} truncate>
            Run the test suite
          </Text>
          <Button
            size="compact-xs"
            variant="subtle"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Hide details' : 'Show details'}
          </Button>
        </Group>
        <Unfold open={open} id={id}>
          <Stack gap="xs" pt="sm">
            <Text size="xs" c="dimmed">
              {long
                ? '214 tests passed and 2 failed. The first failure is in the billing helper: the rounding of a refund that spans two currencies loses a cent. The second one follows from the first and goes away once the helper is fixed. Nothing else in the suite depends on the helper.'
                : '214 tests passed and 2 failed.'}
            </Text>
            <Group gap="xs">
              <Button size="xs" variant="default">
                Run again
              </Button>
            </Group>
          </Stack>
        </Unfold>
      </Stack>
    </NarrowFrame>
  );
}

export function renderStatusBadgePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'StatusBadge':
      return <RunRows variant="badge" framed />;
    case 'StatusBadge/all':
      return <AllStatuses />;
    case 'StatusBadge/rows':
      return <RunRows variant="badge" />;
    case 'StatusBadge/dot-rows':
      return <RunRows variant="dot" />;
    case 'StatusBadge/sizes':
      return <Sizes />;
    case 'StatusBadge/lifecycle':
      return <Lifecycle />;
    case 'StatusMark':
    case 'StatusMark/all':
      return <Marks />;
    case 'StatusMark/rows':
      return <MarkRows />;
    case 'StatusMark/change':
      return <MarkChange />;
    case 'Unfold':
    case 'Unfold/basic':
      return <UnfoldBasic />;
    case 'Unfold/long':
      return <UnfoldBasic long />;
    default:
      return undefined;
  }
}
