"use client";

import { useState, type ReactNode } from "react";
import { Anchor, Breadcrumbs, Group, SegmentedControl, Stack, Text } from "@mantine/core";
import { IconLayoutKanban, IconList, IconSparkle } from "@tabler/icons-react";
import { BackgroundTasksPanel, TaskList, type BackgroundTask } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls, WideFrame, noop, wait } from "../frames";
import { createTasks } from "../tasks";

const MINUTE = 60_000;

function createTeamTasks(now = Date.now()): BackgroundTask[] {
  const [review, devServer, deploy, migration, lint] = createTasks(now);
  return [
    { ...review, owner: { name: "reviewer", color: "grape" } },
    devServer,
    { ...deploy, blockedBy: ["review-agent"] },
    migration,
    lint,
    {
      id: "format",
      kind: "shell",
      title: "yarn prettier --write",
      status: "completed",
      startedAt: now - 14_000,
      endedAt: now - 8_000,
      lastActivity: "12 files formatted",
    },
    {
      id: "docs-agent",
      kind: "agent",
      title: "Update API docs",
      status: "cancelled",
      startedAt: now - 30 * MINUTE,
      endedAt: now - 29 * MINUTE,
      toolUses: 3,
      owner: { name: "docs", color: "blue" },
      lastActivity: "Stopped by the user",
    },
  ];
}

function createLongTasks(now = Date.now()): BackgroundTask[] {
  return [
    {
      id: "long-agent",
      kind: "agent",
      title: "Review pull request #482 for the billing service and every package that depends on it",
      status: "running",
      startedAt: now - 64 * MINUTE,
      toolUses: 1284,
      owner: { name: "reviewer", color: "grape" },
      lastActivity:
        "Reading packages/billing/src/invoices/recurring/proration/calculate-prorated-amount-for-plan-change.ts",
      progress: { value: 112, max: 340, label: "112 of 340 files" },
      children: createTasks(now).slice(1, 4),
    },
    {
      id: "long-shell",
      kind: "shell",
      title: "docker compose -f docker-compose.staging.yml -f docker-compose.override.yml up --build",
      status: "failed",
      startedAt: now - 9 * MINUTE,
      endedAt: now - 8 * MINUTE,
      lastActivity:
        "Error response from daemon: driver failed programming external connectivity on endpoint staging-db",
    },
    {
      id: "long-queued",
      kind: "workflow",
      title: "Deploy the preview environment for the release candidate",
      status: "queued",
      blockedBy: ["long-agent", "long-shell"],
    },
  ];
}

function useTasks(create: () => BackgroundTask[]) {
  const [tasks, setTasks] = useState(create);
  const patch = (id: string, change: Partial<BackgroundTask>) =>
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...change } : task)));
  return {
    tasks,
    stop: async (task: BackgroundTask) => {
      await wait(600);
      patch(task.id, { status: "cancelled", endedAt: Date.now(), lastActivity: "Stopped by the user" });
    },
    retry: async (task: BackgroundTask) => {
      await wait(600);
      patch(task.id, { status: "running", startedAt: Date.now(), endedAt: undefined, lastActivity: "Restarted" });
    },
    remove: (task: BackgroundTask) => setTasks((current) => current.filter((item) => item.id !== task.id)),
  };
}

function TaskListDemo({
  create = createTeamTasks,
  wide = false,
  selected = "review-agent",
  ...props
}: {
  create?: () => BackgroundTask[];
  wide?: boolean;
  selected?: string | null;
  maxVisible?: number;
  compact?: boolean;
}) {
  const { tasks, stop, retry, remove } = useTasks(create);
  const [selectedId, setSelectedId] = useState<string | null>(selected);
  const Frame = wide ? WideFrame : NarrowFrame;
  return (
    <Frame className="p-3">
      <TaskList
        tasks={tasks}
        selectedId={selectedId}
        onSelect={(task) => setSelectedId(task.id)}
        onStop={stop}
        onRetryTask={retry}
        onRemove={remove}
        {...props}
      />
    </Frame>
  );
}

function createBoardTasks(now = Date.now()): BackgroundTask[] {
  return [
    {
      id: "migrate",
      kind: "agent",
      title: "Migrate users table",
      status: "running",
      startedAt: now - 6 * MINUTE - 2_000,
      toolUses: 14,
      lastActivity: "Split users into accounts and profiles on Postgres 17. The dry run passed on staging.",
      children: createTasks(now).slice(1, 3),
    },
    {
      id: "review",
      kind: "agent",
      title: "Review PR #482",
      status: "running",
      startedAt: now - 3 * MINUTE - 46_000,
      toolUses: 21,
      lastActivity: "Billing webhooks: reading the diff and the test run, writing comments on the retries",
    },
    {
      id: "release",
      kind: "agent",
      title: "Release notes v2.4",
      status: "queued",
      lastActivity: "Grouping 23 merged pull requests into features and fixes once the review is done",
    },
    {
      id: "crm",
      kind: "agent",
      title: "Clean up CRM contacts",
      status: "failed",
      startedAt: now - 9 * MINUTE,
      endedAt: now - 7 * MINUTE,
      toolUses: 6,
      lastActivity: "Matched 1,312 likely duplicates, then the merge hit the API rate limit at contact 940",
    },
    {
      id: "digest",
      kind: "agent",
      title: "Weekly metrics digest",
      status: "completed",
      startedAt: now - 12 * MINUTE,
      endedAt: now - 7 * MINUTE - 48_000,
      toolUses: 8,
      lastActivity: "Pulled numbers from three dashboards and posted the summary to #metrics",
    },
  ];
}

const sparkle = () => <IconSparkle size={16} fill="currentColor" aria-hidden />;

function BoardDemo() {
  const { tasks, stop, retry, remove } = useTasks(createBoardTasks);
  const [layout, setLayout] = useState<"board" | "list">("board");
  return (
    <Stack w="100%" maw={layout === "board" ? 760 : 520} mx="auto" px="md" pt="xl" pb="md" gap="sm">
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <Breadcrumbs separator="/" miw={0} styles={{ root: { flexWrap: "nowrap" } }}>
          <Anchor href="#" c="dimmed" size="sm" onClick={(event) => event.preventDefault()}>
            Agents
          </Anchor>
          <Text size="sm" truncate="end">
            Agent inbox
          </Text>
        </Breadcrumbs>
        <SegmentedControl
          size="xs"
          variant="tray"
          value={layout}
          onChange={(value) => setLayout(value as "board" | "list")}
          aria-label="Layout"
          data={[
            {
              value: "board",
              label: (
                <Group gap={4} wrap="nowrap">
                  <IconLayoutKanban size={14} aria-hidden />
                  Board
                </Group>
              ),
            },
            {
              value: "list",
              label: (
                <Group gap={4} wrap="nowrap">
                  <IconList size={14} aria-hidden />
                  List
                </Group>
              ),
            },
          ]}
        />
      </Group>
      <TaskList
        tasks={tasks}
        layout={layout}
        withSearch={false}
        withKindFilter={false}
        renderIcon={sparkle}
        onStop={stop}
        onRetryTask={retry}
        onRemove={remove}
      />
    </Stack>
  );
}

const ROWS: BackgroundTask[] = [
  { id: "ingest", kind: "workflow", title: "Ingest pipeline", status: "running", lastActivity: "Embedding chunks", progress: { value: 2, max: 4 } },
  { id: "refund", kind: "agent", title: "Refund review", status: "running", lastActivity: "Approve a $240 refund to Acme Corp" },
  { id: "report", kind: "agent", title: "Weekly report", status: "failed", lastActivity: "The charts service timed out", progress: { value: 2, max: 5 } },
  { id: "deps", kind: "shell", title: "Dependency upgrade", status: "queued", blockedBy: ["ingest"], progress: { value: 1, max: 4 } },
  { id: "digest", kind: "agent", title: "Weekly metrics digest", status: "completed", lastActivity: "Posted to #metrics" },
];

function RowsDemo() {
  const { tasks, stop, retry } = useTasks(() => ROWS);
  const [waiting, setWaiting] = useState(["refund"]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <NarrowFrame className="p-1">
      <TaskList
        tasks={tasks}
        layout="rows"
        attentionIds={waiting}
        selectedId={selectedId}
        onSelect={(task) => {
          setSelectedId(task.id);
          setWaiting((current) => current.filter((id) => id !== task.id));
        }}
        onStop={stop}
        onRetryTask={retry}
        announceChanges={false}
      />
    </NarrowFrame>
  );
}

type PanelState = "loading" | "error" | "empty";

function PanelStates() {
  const [state, setState] = useState<PanelState>("loading");
  const frame = (value: PanelState) => (state === value ? "" : "max-lg:hidden");
  return (
    <Stack gap={0} w="100%">
      <div className="lg:hidden">
        <PreviewControls justify="flex-start">
          <SegmentedControl
            size="xs"
            value={state}
            onChange={(value) => setState(value as PanelState)}
            data={[
              { value: "loading", label: "Loading" },
              { value: "error", label: "Error" },
              { value: "empty", label: "Empty" },
            ]}
          />
        </PreviewControls>
      </div>
      <div className="grid w-full grid-cols-1 gap-4 p-4 max-sm:p-3 lg:grid-cols-3">
        <NarrowFrame height={340} className={frame("loading")}>
          <BackgroundTasksPanel tasks={[]} loading />
        </NarrowFrame>
        <NarrowFrame height={340} className={frame("error")}>
          <BackgroundTasksPanel tasks={[]} error="Could not reach the task runner" onRetry={noop} />
        </NarrowFrame>
        <NarrowFrame height={340} className={frame("empty")}>
          <BackgroundTasksPanel tasks={[]} />
        </NarrowFrame>
      </div>
    </Stack>
  );
}

function PanelSteer() {
  const { tasks, stop, retry, remove } = useTasks(createTeamTasks);
  const [sent, setSent] = useState<string | null>(null);
  return (
    <WideFrame height={600}>
      <BackgroundTasksPanel
        tasks={tasks}
        defaultSelectedId="review-agent"
        maxVisible={4}
        header={
          <Text size="sm" fw={500} truncate="end">
            {sent ? `Sent: ${sent}` : "Background tasks"}
          </Text>
        }
        onStop={stop}
        onRetryTask={retry}
        onRemove={remove}
        onSteer={async (_taskId, text) => {
          await wait(400);
          setSent(text);
        }}
      />
    </WideFrame>
  );
}

function PanelControlled() {
  const { tasks, stop, retry } = useTasks(createTeamTasks);
  const [selectedId, setSelectedId] = useState<string | null>("migration");
  return (
    <NarrowFrame height={560}>
      <BackgroundTasksPanel
        tasks={tasks}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
        onStop={stop}
        onRetryTask={retry}
      />
    </NarrowFrame>
  );
}

export function renderTasksListPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TaskList":
    case "TaskList/board":
      return (
        <ClientOnly>
          <BoardDemo />
        </ClientOnly>
      );
    case "TaskList/rows":
      return (
        <ClientOnly>
          <RowsDemo />
        </ClientOnly>
      );
    case "TaskList/team":
      return (
        <ClientOnly>
          <TaskListDemo />
        </ClientOnly>
      );
    case "TaskList/wide":
      return (
        <ClientOnly>
          <TaskListDemo create={createTasks} wide />
        </ClientOnly>
      );
    case "TaskList/max-visible":
      return (
        <ClientOnly>
          <TaskListDemo maxVisible={3} selected={null} />
        </ClientOnly>
      );
    case "TaskList/compact":
      return (
        <ClientOnly>
          <TaskListDemo create={createTasks} compact selected={null} />
        </ClientOnly>
      );
    case "TaskList/long":
      return (
        <ClientOnly>
          <TaskListDemo create={createLongTasks} selected="long-shell" />
        </ClientOnly>
      );
    case "BackgroundTasksPanel/states":
      return <PanelStates />;
    case "BackgroundTasksPanel/steer":
      return (
        <ClientOnly>
          <PanelSteer />
        </ClientOnly>
      );
    case "BackgroundTasksPanel/failed":
      return (
        <ClientOnly>
          <PanelControlled />
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
