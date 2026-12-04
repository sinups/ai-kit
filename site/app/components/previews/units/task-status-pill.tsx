"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Box, Group, Paper, Stack, Text } from "@mantine/core";
import { BackgroundTasksDrawer, TaskStatusPill, type BackgroundTaskSummary } from "@sinups/ai-kit";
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
