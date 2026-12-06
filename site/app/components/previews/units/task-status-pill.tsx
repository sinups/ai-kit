"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Anchor, Badge, Box, Breadcrumbs, Button, Group, Paper, Popover, Stack, Text } from "@mantine/core";
import {
  BackgroundTasksDrawer,
  TaskList,
  TaskStatusPill,
  type BackgroundTaskSummary,
} from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, noop } from "../frames";
import { createTasks } from "../tasks";

const summary = (counts: Partial<BackgroundTaskSummary>): BackgroundTaskSummary => ({
  total: 0,
  queued: 0,
  running: 0,
  completed: 0,
  failed: 0,
  cancelled: 0,
  ...counts,
});

const TICKS: BackgroundTaskSummary[] = [
  summary({ total: 6, running: 4, queued: 1, failed: 1 }),
  summary({ total: 6, running: 3, queued: 1, failed: 1, completed: 1 }),
  summary({ total: 6, running: 3, failed: 2, completed: 1 }),
];

function useTicks(): BackgroundTaskSummary {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % TICKS.length), 2400);
    return () => window.clearInterval(timer);
  }, []);
  return TICKS[index];
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Group justify="space-between" wrap="nowrap" gap="md">
      <Text size="xs" c="var(--ae-fg-muted)" truncate>
        {label}
      </Text>
      {children}
    </Group>
  );
}

function HeaderPreview() {
  const tasks = useMemo(() => createTasks(), []);
  const [opened, setOpened] = useState(true);
  return (
    <Stack w="100%" maw={640} mx="auto" p={{ base: 0, xs: "md" }} h={560}>
      <Paper variant="card" px={{ base: "xs", xs: "md" }} py="xs">
        <Group justify="space-between" gap="sm">
          <Breadcrumbs separator="/" fz="sm" className="shrink-0 whitespace-nowrap">
            <Anchor href="#" c="dimmed" fz="sm" onClick={(event) => event.preventDefault()}>
              Acme
            </Anchor>
            <Text size="sm">Agents</Text>
          </Breadcrumbs>
          <Popover
            opened={opened}
            onChange={setOpened}
            position="bottom-end"
            offset={8}
            width={360}
            shadow="md"
            withinPortal={false}
          >
            <Popover.Target>
              <TaskStatusPill
                tasks={tasks}
                needsYou={1}
                opened={opened}
                onOpen={() => setOpened((value) => !value)}
              />
            </Popover.Target>
            <Popover.Dropdown p="xs" maw="100%">
              <Group justify="space-between" px="xs" pb="xs" wrap="nowrap">
                <Group gap={6} wrap="nowrap">
                  <Text size="xs" fw={500} c="dimmed" tt="uppercase">
                    Background tasks
                  </Text>
                  <Badge size="xs" variant="light" color="gray">
                    {tasks.length}
                  </Badge>
                </Group>
              </Group>
              <TaskList
                tasks={tasks}
                withSearch={false}
                withKindFilter={false}
                maxVisible={2}
                announceChanges={false}
                onStop={noop}
              />
              <Button variant="subtle" color="gray" size="compact-sm" fullWidth mt="xs">
                Open tasks
              </Button>
            </Popover.Dropdown>
          </Popover>
        </Group>
      </Paper>
    </Stack>
  );
}

function StatesPreview() {
  const counts = useTicks();
  return (
    <Stack gap="sm" w="100%" maw={420} mx="auto" p="md">
      <Row label="Mixed">
        <TaskStatusPill summary={counts} onOpen={noop} />
      </Row>
      <Row label="Open">
        <TaskStatusPill summary={summary({ total: 3, running: 3 })} onOpen={noop} opened />
      </Row>
      <Row label="Needs you">
        <TaskStatusPill summary={summary({ total: 4, running: 3 })} needsYou={1} onOpen={noop} />
      </Row>
      <Row label="Queued only">
        <TaskStatusPill summary={summary({ total: 2, queued: 2 })} onOpen={noop} />
      </Row>
      <Row label="Failed only">
        <TaskStatusPill summary={summary({ total: 1, failed: 1 })} onOpen={noop} />
      </Row>
      <Row label="All done">
        <TaskStatusPill summary={summary({ total: 3, completed: 3 })} />
      </Row>
      <Row label="Empty">
        <TaskStatusPill tasks={[]} showWhenEmpty />
      </Row>
      <Row label="Long">
        <TaskStatusPill
          summary={summary({ total: 1310, running: 1204, queued: 94, failed: 12 })}
          onOpen={noop}
        />
      </Row>
    </Stack>
  );
}

function StatusBar({ label, flat = false }: { label: string; flat?: boolean }) {
  const [opened, setOpened] = useState(false);
  const tasks = useMemo(() => createTasks(), []);
  const row = (
    <Group justify="space-between" wrap="nowrap" gap="sm">
      <Text size="xs" c="var(--ae-fg-muted)" truncate>
        {label}
      </Text>
      <TaskStatusPill tasks={tasks} opened={opened} onOpen={() => setOpened((value) => !value)} />
    </Group>
  );
  return (
    <>
      {flat ? (
        <Box px="sm" py="xs">
          {row}
        </Box>
      ) : (
        <Paper variant="card" px="sm" py="xs">
          {row}
        </Paper>
      )}
      <BackgroundTasksDrawer tasks={tasks} opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}

function StatusBarPreview() {
  return (
    <ClientOnly>
      <Stack w="100%" maw={560} mx="auto" p="md">
        <StatusBar label="llama-3.3-70b · feat/invoices · 48.2k tokens" />
      </Stack>
    </ClientOnly>
  );
}

function NarrowPreview() {
  return (
    <ClientOnly>
      <NarrowFrame>
        <StatusBar label="llama-3.3-70b · feat/invoices · 48.2k tokens" flat />
      </NarrowFrame>
    </ClientOnly>
  );
}

export function renderTaskStatusPillPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TaskStatusPill":
    case "TaskStatusPill/header":
      return (
        <ClientOnly>
          <HeaderPreview />
        </ClientOnly>
      );
    case "TaskStatusPill/basic":
      return (
        <ClientOnly>
          <StatesPreview />
        </ClientOnly>
      );
    case "TaskStatusPill/status-bar":
      return <StatusBarPreview />;
    case "TaskStatusPill/narrow":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
