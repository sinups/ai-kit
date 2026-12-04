"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AgentTree, buildTaskTree, type BackgroundTask } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, WideFrame } from "@/app/components/previews/frames";

const MINUTE = 60_000;

function createReview(now: number): BackgroundTask[] {
  return [
    {
      id: "review-agent",
      kind: "agent",
      title: "Review pull request #482",
      status: "running",
      owner: { name: "reviewer" },
      startedAt: now - 4 * MINUTE - 12_000,
      tokens: 48_230,
      toolUses: 37,
      lastActivity: "Reading src/billing/invoice.ts",
      children: [
        {
          id: "tests-agent",
          kind: "agent",
          title: "Run affected tests",
          status: "running",
          owner: { name: "tests" },
          startedAt: now - 3 * MINUTE,
          tokens: 9_120,
          toolUses: 11,
          lastActivity: "yarn jest src/billing --coverage",
          children: [
            {
              id: "tests-shell",
              kind: "shell",
              title: "yarn jest src/billing",
              status: "running",
              startedAt: now - 2 * MINUTE - 5_000,
              lastActivity: "RUNS src/billing/invoice.test.ts",
            },
          ],
        },
        {
          id: "security-agent",
          kind: "agent",
          title: "Security scan",
          status: "completed",
          owner: { name: "security" },
          startedAt: now - 3 * MINUTE,
          endedAt: now - MINUTE - 20_000,
          tokens: 12_400,
          toolUses: 8,
          lastActivity: "No secrets or injection risks found",
        },
      ],
    },
  ];
}

function createLaunch(now: number): BackgroundTask[] {
  return [
    {
      id: "lead",
      kind: "agent",
      title: "Ship the pricing page",
      status: "running",
      owner: { name: "orchestrator" },
      startedAt: now - 4 * MINUTE,
      tokens: 31_800,
      toolUses: 22,
      lastActivity: "Waiting for the copy and the checkout build before the release",
      children: [
        {
          id: "research",
          kind: "agent",
          title: "Compare the pricing of five competitors",
          status: "completed",
          owner: { name: "researcher" },
          startedAt: now - 4 * MINUTE,
          endedAt: now - 2 * MINUTE,
          tokens: 12_400,
          lastActivity: "Summarised 5 pricing pages",
        },
        {
          id: "copy",
          kind: "agent",
          title: "Write the copy",
          status: "running",
          owner: { name: "writer" },
          startedAt: now - 90_000,
          lastActivity: "Wants to publish the draft to the CMS",
        },
        {
          id: "build",
          kind: "shell",
          title: "yarn build",
          status: "failed",
          startedAt: now - MINUTE,
          endedAt: now - 40_000,
          lastActivity: "vite build",
          error: "Exit code 1: Cannot find module ./plans",
        },
        { id: "tests", kind: "shell", title: "yarn test checkout", status: "queued" },
        { id: "deploy", kind: "remote", title: "Deploy preview", status: "cancelled" },
      ],
    },
  ];
}

function createLong(now: number): BackgroundTask[] {
  return [
    {
      id: "migrate",
      kind: "agent",
      title: "Migrate every billing webhook handler from the v1 payload to the v2 payload",
      status: "running",
      owner: { name: "migration-lead-for-billing-and-invoices" },
      startedAt: now - 72 * MINUTE,
      tokens: 1_284_000,
      toolUses: 412,
      lastActivity:
        "Rewriting packages/billing/src/webhooks/handlers/subscription-updated.handler.ts and the three fixtures that cover proration",
      children: [
        {
          id: "handlers",
          kind: "agent",
          title: "Rewrite the handlers under packages/billing/src/webhooks",
          status: "running",
          owner: { name: "handlers" },
          startedAt: now - 60 * MINUTE,
          lastActivity: "subscription-updated.handler.ts",
          children: [
            {
              id: "typecheck",
              kind: "shell",
              title: "yarn tsc --noEmit -p packages/billing/tsconfig.json",
              status: "running",
              startedAt: now - 3 * MINUTE,
              lastActivity: "Checking 248 files",
              children: [
                {
                  id: "fixtures",
                  kind: "remote",
                  title: "Regenerate fixtures on the staging worker pool",
                  status: "queued",
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

function useTasks(create: (now: number) => BackgroundTask[]) {
  return useState(() => create(Date.now()))[0];
}

function Basic() {
  const tasks = useTasks(createReview);
  const [selectedId, setSelectedId] = useState<string | null>("tests-agent");
  return (
    <NarrowFrame className="p-3">
      <AgentTree
        title="Agents"
        tasks={tasks}
        selectedId={selectedId}
        onSelect={(task) => setSelectedId(task.id)}
      />
    </NarrowFrame>
  );
}

function Statuses() {
  const tasks = useTasks(createLaunch);
  return (
    <NarrowFrame className="p-3">
      <AgentTree title="Agents" tasks={tasks} needsAttention={(task) => task.id === "copy"} />
    </NarrowFrame>
  );
}

function Collapsed() {
  const tasks = useTasks(createLaunch);
  const [collapsedIds, setCollapsedIds] = useState(["lead"]);
  return (
    <NarrowFrame className="p-3">
      <AgentTree tasks={tasks} collapsedIds={collapsedIds} onCollapsedChange={setCollapsedIds} />
    </NarrowFrame>
  );
}

function Growing() {
  const [tasks, setTasks] = useState<BackgroundTask[]>([]);

  useEffect(() => {
    const now = Date.now();
    const steps: BackgroundTask[] = [
      { id: "lead", kind: "agent", title: "Ship the pricing page", status: "running", startedAt: now },
      {
        id: "research",
        parentId: "lead",
        kind: "agent",
        title: "Compare the pricing of five competitors",
        status: "running",
        startedAt: now,
        lastActivity: "Reading pricing pages",
      },
      {
        id: "copy",
        parentId: "lead",
        kind: "agent",
        title: "Write the copy",
        status: "queued",
      },
    ];
    const timers = steps.map((step, index) =>
      window.setTimeout(() => setTasks((current) => [...current, step]), 600 + index * 1200),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return (
    <NarrowFrame className="p-3">
      <AgentTree title="Agents" tasks={buildTaskTree(tasks)} />
    </NarrowFrame>
  );
}

function Long() {
  const tasks = useTasks(createLong);
  return (
    <NarrowFrame className="p-3">
      <AgentTree tasks={tasks} />
    </NarrowFrame>
  );
}

function Wide() {
  const tasks = useTasks(createReview);
  return (
    <WideFrame className="p-4">
      <AgentTree title="Agents" tasks={tasks} />
    </WideFrame>
  );
}

export function renderAgentTreePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentTree":
    case "AgentTree/basic":
      return (
        <ClientOnly>
          <Basic />
        </ClientOnly>
      );
    case "AgentTree/statuses":
      return (
        <ClientOnly>
          <Statuses />
        </ClientOnly>
      );
    case "AgentTree/collapsed":
      return (
        <ClientOnly>
          <Collapsed />
        </ClientOnly>
      );
    case "AgentTree/empty":
      return (
        <ClientOnly>
          <Growing />
        </ClientOnly>
      );
    case "AgentTree/long":
      return (
        <ClientOnly>
          <Long />
        </ClientOnly>
      );
    case "AgentTree/wide":
      return (
        <ClientOnly>
          <Wide />
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
