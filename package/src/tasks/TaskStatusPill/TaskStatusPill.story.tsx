import React, { useState, type CSSProperties } from 'react';
import {
  Anchor,
  Box,
  Breadcrumbs,
  Divider,
  Group,
  NavLink,
  Paper,
  Popover,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { IconChevronRight, IconClipboardList, IconSquareRoundedLetterA } from '@tabler/icons-react';
import { AiKitProvider } from '../../theme/AiKitProvider';
import { TaskList } from '../TaskList/TaskList';
import { NARROW_WIDTH, WidthFrame } from '../../_stories/WidthFrame';
import { createTaskFixtures } from '../fixtures';
import { flattenTaskTree, summarizeTasks } from '../task-utils';
import type { BackgroundTask } from '../types';
import { TaskStatusPill } from './TaskStatusPill';

export default { title: 'Sessions & tasks/TaskStatusPill' };

const ALL = flattenTaskTree(createTaskFixtures());
const COMPLETED: BackgroundTask[] = ALL.map((task) => ({ ...task, status: 'completed' }));
const RUNNING_ONLY = ALL.filter((task) => task.status === 'running');

function StatusBar({ tasks, label }: { tasks: BackgroundTask[]; label: string }) {
  return (
    <Paper withBorder radius="md" px="sm" py={6}>
      <Group justify="space-between" wrap="nowrap">
        <Text size="xs" c="dimmed" truncate>
          {label}
        </Text>
        <TaskStatusPill tasks={tasks} onOpen={() => {}} showWhenEmpty />
      </Group>
    </Paper>
  );
}

export function Usage() {
  return (
    <Stack p="xl" maw={520} gap="sm">
      <StatusBar tasks={ALL} label="Running, queued and failed" />
      <StatusBar tasks={RUNNING_ONLY} label="Running only" />
      <StatusBar tasks={COMPLETED} label="Everything finished" />
      <StatusBar tasks={[]} label="No tasks" />
      <Group>
        <TaskStatusPill tasks={ALL} />
        <TaskStatusPill tasks={COMPLETED} />
      </Group>
    </Stack>
  );
}

export function Narrow() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <StatusBar tasks={ALL} label="llama-3.3-70b · main" />
    </WidthFrame>
  );
}

export function Wide() {
  return (
    <WidthFrame width={900}>
      <StatusBar tasks={ALL} label="llama-3.3-70b · feat/invoices · 48.2k tokens" />
    </WidthFrame>
  );
}

export function Opened() {
  const [opened, setOpened] = React.useState(false);
  return (
    <Stack p="xl" maw={520} gap="sm">
      <Group>
        <TaskStatusPill tasks={ALL} opened={opened} onOpen={() => setOpened((value) => !value)} />
      </Group>
      <Group>
        <TaskStatusPill
          summary={{ total: 2, queued: 0, running: 0, completed: 0, failed: 0, cancelled: 2 }}
        />
        <TaskStatusPill
          summary={{
            total: 9999,
            queued: 1200,
            running: 8000,
            completed: 0,
            failed: 799,
            cancelled: 0,
          }}
        />
      </Group>
    </Stack>
  );
}

const RUNNING_NOW: BackgroundTask[] = [
  {
    id: 'ingest',
    kind: 'workflow',
    title: 'Ingest pipeline',
    status: 'running',
    lastActivity: 'Embedding chunks',
    progress: { value: 2, max: 4 },
  },
  {
    id: 'refund',
    kind: 'agent',
    title: 'Refund review',
    status: 'running',
    lastActivity: 'Approve a $240 refund to Acme Corp',
  },
  {
    id: 'report',
    kind: 'agent',
    title: 'Weekly report',
    status: 'running',
    lastActivity: 'Building 4 charts',
    progress: { value: 2, max: 5 },
  },
  {
    id: 'deps',
    kind: 'shell',
    title: 'Dependency upgrade',
    status: 'queued',
    lastActivity: 'Running 212 tests',
    progress: { value: 1, max: 4 },
  },
  {
    id: 'leads',
    kind: 'agent',
    title: 'Lead enrichment',
    status: 'running',
    lastActivity: 'Loading 420 leads',
    progress: { value: 0, max: 6 },
  },
];
const NEEDS_YOU = ['refund'];

const EYEBROW: CSSProperties = {
  fontSize: 'var(--ae-eyebrow-font-size)',
  letterSpacing: 'var(--ae-eyebrow-letter-spacing)',
  textTransform: 'var(--ae-eyebrow-transform)' as CSSProperties['textTransform'],
};

function RunningNow() {
  const [opened, setOpened] = useState(true);
  const summary = summarizeTasks(RUNNING_NOW.filter((task) => !NEEDS_YOU.includes(task.id)));
  return (
    <Box w={560} h={470}>
      <Paper variant="card" px="md" py="xs">
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Group gap="xs" wrap="nowrap">
            <ThemeIcon size="sm" variant="filled" color="var(--ae-fg)" aria-hidden>
              <IconSquareRoundedLetterA size={14} color="var(--ae-bg)" />
            </ThemeIcon>
            <Breadcrumbs separator="/" fz="sm">
              <Anchor href="#" c="dimmed" fz="sm" onClick={(event) => event.preventDefault()}>
                Acme
              </Anchor>
              <Text size="sm">Agents</Text>
            </Breadcrumbs>
          </Group>
          <Popover
            opened={opened}
            onChange={setOpened}
            position="bottom-end"
            offset={8}
            width={340}
            withinPortal={false}
            shadow="md"
          >
            <Popover.Target>
              <TaskStatusPill
                summary={summary}
                needsYou={NEEDS_YOU.length}
                opened={opened}
                onOpen={() => setOpened((value) => !value)}
              />
            </Popover.Target>
            <Popover.Dropdown p={4}>
              <Group gap={6} px="xs" pt="xs" pb={4}>
                <Text size="xs" fw={500} c="var(--ae-fg-subtle)" style={EYEBROW}>
                  Background tasks
                </Text>
                <Text size="xs" c="var(--ae-fg-faint)">
                  {RUNNING_NOW.length}
                </Text>
              </Group>
              <TaskList
                tasks={RUNNING_NOW}
                layout="rows"
                attentionIds={NEEDS_YOU}
                onSelect={() => {}}
                onStop={() => {}}
                announceChanges={false}
              />
              <Divider my={4} />
              <NavLink
                label="Open tasks"
                leftSection={<IconClipboardList size={16} aria-hidden />}
                rightSection={<IconChevronRight size={14} aria-hidden />}
                onClick={() => {}}
              />
            </Popover.Dropdown>
          </Popover>
        </Group>
      </Paper>
    </Box>
  );
}

export function HeaderDropdown() {
  return (
    <Group p="xl" align="flex-start" gap="xl" wrap="nowrap">
      <RunningNow />
      <AiKitProvider look="modern">
        <RunningNow />
      </AiKitProvider>
    </Group>
  );
}
