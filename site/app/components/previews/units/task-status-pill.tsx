"use client";

import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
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
} from "@mantine/core";
import { IconChevronRight, IconClipboardList, IconSquareRoundedLetterA } from "@tabler/icons-react";
import {
  BackgroundTasksDrawer,
  TaskList,
  TaskStatusPill,
  summarizeTasks,
  type BackgroundTask,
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

const RUNNING_NOW: BackgroundTask[] = [
  { id: "ingest", kind: "workflow", title: "Ingest pipeline", status: "running", lastActivity: "Embedding chunks", progress: { value: 2, max: 4 } },
  { id: "refund", kind: "agent", title: "Refund review", status: "running", lastActivity: "Approve a $240 refund to Acme Corp" },
  { id: "report", kind: "agent", title: "Weekly report", status: "running", lastActivity: "Building 4 charts", progress: { value: 2, max: 5 } },
  { id: "deps", kind: "shell", title: "Dependency upgrade", status: "queued", lastActivity: "Waits for the ingest to finish", progress: { value: 1, max: 4 } },
  { id: "leads", kind: "agent", title: "Lead enrichment", status: "running", lastActivity: "Loading 420 leads", progress: { value: 0, max: 6 } },
];

const NEEDS_YOU = ["refund"];

const EYEBROW: CSSProperties = {
  fontSize: "var(--ae-eyebrow-font-size)",
  letterSpacing: "var(--ae-eyebrow-letter-spacing)",
  textTransform: "var(--ae-eyebrow-transform)" as CSSProperties["textTransform"],
};

function HeaderPreview() {
  const [tasks, setTasks] = useState(RUNNING_NOW);
  const [needsYou, setNeedsYou] = useState(NEEDS_YOU);
  const [opened, setOpened] = useState(true);
  const summary = useMemo(
    () => summarizeTasks(tasks.filter((task) => !needsYou.includes(task.id))),
    [tasks, needsYou],
  );
  const stop = (target: BackgroundTask) =>
    setTasks((current) =>
      current.map((task) => (task.id === target.id ? { ...task, status: "cancelled", lastActivity: "Stopped" } : task)),
    );
  return (
    <Stack w="100%" maw={640} mx="auto" p={{ base: "xs", xs: "md" }} h={455}>
      <Paper variant="card" px={{ base: "xs", xs: "md" }} py="xs">
        <Group justify="space-between" gap="sm" wrap="nowrap">
          <Group gap="xs" wrap="nowrap" miw={0}>
            <ThemeIcon size="sm" variant="filled" color="var(--ae-fg)" aria-hidden>
              <IconSquareRoundedLetterA size={14} color="var(--ae-bg)" />
            </ThemeIcon>
            <Breadcrumbs separator="/" fz="sm" className="whitespace-nowrap" visibleFrom="xs">
              <Anchor href="#" c="dimmed" fz="sm" onClick={(event) => event.preventDefault()}>
                Acme
              </Anchor>
              <Text size="sm">Agents</Text>
            </Breadcrumbs>
            <Text size="sm" truncate="end" hiddenFrom="xs">
              Agents
            </Text>
          </Group>
          <Popover
            opened={opened}
            onChange={setOpened}
            position="bottom-end"
            offset={8}
            width={340}
            shadow="md"
            withinPortal={false}
            middlewares={{ shift: { padding: 8 } }}
          >
            <Popover.Target>
              <TaskStatusPill
                summary={summary}
                needsYou={needsYou.length}
                opened={opened}
                onOpen={() => setOpened((value) => !value)}
              />
            </Popover.Target>
            <Popover.Dropdown p={4} maw="calc(100vw - 3rem)">
              <Group gap={6} px="xs" pt="xs" pb={4} wrap="nowrap">
                <Text size="xs" fw={500} c="var(--ae-fg-subtle)" style={EYEBROW}>
                  Background tasks
                </Text>
                <Text size="xs" c="var(--ae-fg-faint)">
                  {tasks.length}
                </Text>
              </Group>
              <TaskList
                tasks={tasks}
                layout="rows"
                attentionIds={needsYou}
                onSelect={(task) => setNeedsYou((current) => current.filter((id) => id !== task.id))}
                onStop={stop}
                announceChanges={false}
              />
              <Divider my={4} />
              <NavLink
                label="Open tasks"
                leftSection={<IconClipboardList size={16} stroke={1.5} aria-hidden />}
                rightSection={<IconChevronRight size={14} aria-hidden />}
                onClick={noop}
              />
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
