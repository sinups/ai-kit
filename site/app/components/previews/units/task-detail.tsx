"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Paper } from "@mantine/core";
import {
  IconBrandGithub,
  IconBrandNotion,
  IconBrandSlack,
  IconBug,
  IconSparkles,
} from "@tabler/icons-react";
import { TaskDetail, type BackgroundTask } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, WideFrame, wait } from "../frames";
import { createTasks } from "../tasks";

const ACTIVITY = [
  "Reading src/billing/invoice.ts",
  "Running yarn jest src/billing",
  "Drafting a comment on invoice.ts:42",
  "Reading src/billing/tax.ts",
];

function findTask(tasks: BackgroundTask[], id: string): BackgroundTask | undefined {
  for (const task of tasks) {
    if (task.id === id) return task;
    const child = task.children && findTask(task.children, id);
    if (child) return child;
  }
  return undefined;
}

function updateTask(
  tasks: BackgroundTask[],
  id: string,
  update: (task: BackgroundTask) => BackgroundTask,
): BackgroundTask[] {
  return tasks.map((task) => {
    if (task.id === id) return update(task);
    return task.children ? { ...task, children: updateTask(task.children, id, update) } : task;
  });
}

function withExtras(tasks: BackgroundTask[]): BackgroundTask[] {
  return updateTask(
    updateTask(tasks, "deploy", (task) => ({ ...task, blockedBy: ["review-agent"] })),
    "review-agent",
    (task) => ({
      ...task,
      messages: [
        {
          id: "m1",
          from: { name: "tests", color: "teal" },
          to: { name: "reviewer", color: "grape" },
          summary: "2 tests fail in invoice.test.ts",
          content:
            "Expected total 129.6, received 132. The rounding moved from line items to the invoice total.",
        },
        {
          id: "m2",
          from: { name: "security", color: "blue" },
          to: { name: "reviewer", color: "grape" },
          summary: "No secrets or injection risks found",
        },
      ],
    }),
  );
}

function useTaskRunner(live: boolean) {
  const [tasks, setTasks] = useState(() => withExtras(createTasks()));

  useEffect(() => {
    if (!live) return;
    let tick = 0;
    const id = window.setInterval(() => {
      tick += 1;
      setTasks((current) =>
        updateTask(current, "review-agent", (task) =>
          task.status === "running"
            ? {
                ...task,
                tokens: (task.tokens ?? 0) + 420,
                toolUses: (task.toolUses ?? 0) + 1,
                lastActivity: ACTIVITY[tick % ACTIVITY.length],
              }
            : task,
        ),
      );
    }, 2600);
    return () => window.clearInterval(id);
  }, [live]);

  const stop = async (target: BackgroundTask) => {
    await wait(600);
    setTasks((current) =>
      updateTask(current, target.id, (task) => ({
        ...task,
        status: "cancelled",
        endedAt: Date.now(),
        lastActivity: "Stopped by the user",
      })),
    );
  };

  const retry = async (target: BackgroundTask) => {
    await wait(600);
    setTasks((current) =>
      updateTask(current, target.id, (task) => ({
        ...task,
        status: "running",
        startedAt: Date.now(),
        endedAt: undefined,
        error: undefined,
        lastActivity: "Restarted",
      })),
    );
  };

  const steer = async () => {
    await wait(500);
  };

  return { tasks, stop, retry, steer };
}

function Detail({
  taskId,
  narrow = false,
  card = false,
  live = false,
  steer = false,
  outputLines,
}: {
  taskId: string;
  narrow?: boolean;
  card?: boolean;
  live?: boolean;
  steer?: boolean;
  outputLines?: number;
}) {
  const runner = useTaskRunner(live);
  const [selectedId, setSelectedId] = useState(taskId);
  const task = findTask(runner.tasks, selectedId) ?? findTask(runner.tasks, taskId)!;
  const detail = (
    <TaskDetail
      task={task}
      allTasks={runner.tasks}
      onStop={runner.stop}
      onRetryTask={runner.retry}
      onSteer={steer ? runner.steer : undefined}
      onSelectSubtask={(subtask) => setSelectedId(subtask.id)}
      outputLines={card ? 6 : outputLines}
      outputHeight={card ? 160 : 220}
    />
  );
  return (
    <ClientOnly>
      {card ? (
        <Paper variant="card" p="md" w={380} maw="100%" mx="auto">
          {detail}
        </Paper>
      ) : narrow ? (
        <NarrowFrame>{detail}</NarrowFrame>
      ) : (
        <WideFrame className="p-4">{detail}</WideFrame>
      )}
    </ClientOnly>
  );
}

const STEP_ICONS: Record<string, ReactNode> = {
  commits: <IconBrandGithub />,
  issues: <IconBug color="var(--mantine-color-indigo-6)" />,
  notes: <IconBrandNotion />,
  announce: <IconBrandSlack color="var(--mantine-color-grape-6)" />,
};

const RELEASE_STEPS = [
  { id: "commits", title: "Compared 38 commits", ms: 2300 },
  { id: "issues", title: "Collected 14 issues", ms: 1700 },
  { id: "notes", title: "Drafting the release notes", ms: 5200 },
  { id: "changelog", title: "Updated the changelog", ms: 1400 },
  { id: "tag", title: "Tagged v2.4.0", ms: 900 },
  { id: "announce", title: "Posted to #releases", ms: 1100 },
];

function createReleaseTask(done: number, now = Date.now()): BackgroundTask {
  let start = now - 4000;
  const finished = RELEASE_STEPS.slice(0, done);
  for (const step of finished) start -= step.ms;
  const startedAt = start;
  const children: BackgroundTask[] = RELEASE_STEPS.map((step, index) => {
    if (index < done) {
      const stepStart = start;
      start += step.ms;
      return { id: step.id, kind: "agent", title: step.title, status: "completed", startedAt: stepStart, endedAt: start };
    }
    if (index === done) {
      return { id: step.id, kind: "agent", title: step.title, status: "running", startedAt: start };
    }
    return { id: step.id, kind: "agent", title: step.title, status: "queued" };
  });
  const current = RELEASE_STEPS[done];
  return {
    id: "release-agent",
    kind: "agent",
    title: "Claude Opus 5.5",
    status: current ? "running" : "completed",
    startedAt,
    endedAt: current ? undefined : now,
    lastActivity: current?.title,
    children,
  };
}

function Monitor() {
  const [done, setDone] = useState(2);
  const [stopped, setStopped] = useState(false);
  const [task, setTask] = useState(() => createReleaseTask(2));

  useEffect(() => {
    if (stopped) return;
    const id = window.setTimeout(() => {
      const next = done >= RELEASE_STEPS.length ? 1 : done + 1;
      setDone(next);
      setTask(createReleaseTask(next));
    }, done >= RELEASE_STEPS.length ? 5000 : 3200);
    return () => window.clearTimeout(id);
  }, [done, stopped]);

  const cost = (0.006 + done * 0.005).toFixed(3);

  return (
    <ClientOnly>
      <Paper variant="card" w={340} maw="100%" mx="auto">
        <TaskDetail
          task={task}
          variant="compact"
          icon={<IconSparkles color="var(--mantine-color-orange-6)" />}
          meta={`$${cost}`}
          subtitle="Release agent · web-app"
          getStepIcon={(step) => STEP_ICONS[step.id]}
          onStop={async () => {
            await wait(400);
            setStopped(true);
            setTask((current) => ({
              ...current,
              status: "cancelled",
              endedAt: Date.now(),
              lastActivity: undefined,
              children: current.children?.map((step) =>
                step.status === "running" ? { ...step, status: "cancelled", endedAt: Date.now() } : step,
              ),
            }));
          }}
          onRetryTask={async () => {
            await wait(400);
            setStopped(false);
            setDone(1);
            setTask(createReleaseTask(1));
          }}
          onOpenLog={() => undefined}
        />
      </Paper>
    </ClientOnly>
  );
}

function Empty() {
  return (
    <WideFrame className="p-4">
      <TaskDetail
        task={{ id: "smoke", kind: "workflow", title: "Smoke tests", status: "queued" }}
      />
    </WideFrame>
  );
}

export function renderTaskDetailPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TaskDetail":
    case "TaskDetail/compact":
      return <Monitor />;
    case "TaskDetail/card":
      return <Detail taskId="review-agent" live card />;
    case "TaskDetail/running":
      return <Detail taskId="review-agent" live />;
    case "TaskDetail/failed":
      return <Detail taskId="migration" />;
    case "TaskDetail/queued":
      return <Detail taskId="deploy" />;
    case "TaskDetail/completed":
      return <Detail taskId="lint" />;
    case "TaskDetail/steer":
      return <Detail taskId="review-agent" steer />;
    case "TaskDetail/long":
      return <Detail taskId="dev-server" outputLines={8} />;
    case "TaskDetail/narrow":
      return <Detail taskId="review-agent" narrow live />;
    case "TaskDetail/empty":
      return <Empty />;
    default:
      return undefined;
  }
}
