"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box, Group, ThemeIcon, type MantineColor } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandFigma,
  IconBrandGithub,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconBrandVercel,
  IconFolder,
  IconGridDots,
  IconSparkle,
} from "@tabler/icons-react";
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

const COSTS: Record<string, number> = {
  orchestrator: 0.66,
  researcher: 0.15,
  scraper: 0.02,
  analyst: 0.03,
  writer: 0.07,
  coder: 0.1,
  tester: 0.004,
};

type Provider = "anthropic" | "google" | "openai";

const PROVIDERS: Record<string, Provider> = {
  "Opus 5.5": "anthropic",
  "Sonnet 5.5": "anthropic",
  "Gemini 3.8 Flash": "google",
  "GPT-6 Sol": "openai",
  "GPT-6 Mini": "openai",
};

const PROVIDER_MARKS: Record<Provider, ReactNode> = {
  anthropic: <IconAsterisk size={14} stroke={2.25} color="var(--mantine-color-orange-6)" />,
  google: <IconSparkle size={14} fill="var(--mantine-color-blue-6)" color="var(--mantine-color-blue-6)" />,
  openai: <IconBrandOpenai size={14} />,
};

type Source = "slack" | "notion" | "github" | "figma";

const SOURCE_ICONS: Record<Source, ReactNode> = {
  slack: <IconBrandSlack size={12} color="var(--mantine-color-grape-6)" />,
  notion: <IconBrandNotion size={12} />,
  github: <IconBrandGithub size={12} />,
  figma: <IconBrandFigma size={12} color="var(--mantine-color-red-6)" />,
};

const SOURCES: Record<string, Source[]> = {
  orchestrator: ["slack", "notion", "github"],
  researcher: ["notion", "slack"],
  scraper: ["notion"],
  analyst: ["notion"],
  writer: ["notion", "figma"],
  coder: ["github", "figma"],
  tester: ["github"],
};

function createCrew(now: number): BackgroundTask[] {
  const agent = (
    id: string,
    title: string,
    model: string,
    seconds: number,
    lastActivity: string,
    extra: Partial<BackgroundTask> = {},
  ): BackgroundTask => ({
    id,
    kind: "agent",
    title,
    status: "running",
    owner: { name: model },
    startedAt: now - seconds * 1000,
    lastActivity,
    ...extra,
  });
  return [
    agent("orchestrator", "Orchestrator", "Opus 5.5", 31, "Launch the new pricing page by Friday", {
      children: [
        agent("researcher", "Researcher", "Sonnet 5.5", 25, "Compare the pricing of five competitors", {
          children: [
            agent("scraper", "Scraper", "Gemini 3.8 Flash", 17, "Read the pricing pages of Linear, Notion and three more"),
            agent("analyst", "Analyst", "Sonnet 5.5", 11, "Summarize 120 G2 reviews that mention price"),
          ],
        }),
        agent("writer", "Writer", "Sonnet 5.5", 20, "Write the copy for the three plans"),
        agent("coder", "Coder", "GPT-6 Sol", 15, "Build the page and wire up checkout", {
          children: [
            agent("tester", "Tester", "GPT-6 Mini", 0, "Write and run the checkout tests", {
              status: "queued",
              startedAt: undefined,
            }),
          ],
        }),
      ],
    }),
  ];
}

const formatCost = (value: number) => (value < 0.01 ? "<$0.01" : `$${value.toFixed(2)}`);

function Crew() {
  const tasks = useTasks(createCrew);
  return (
    <Box w="100%" maw={820} mx="auto" px="md" py="xl">
      <AgentTree
        title={
          <Group gap={8} wrap="nowrap">
            <IconSparkle size={14} fill="var(--ae-accent)" color="var(--ae-accent)" aria-hidden />
            Agents
          </Group>
        }
        tasks={tasks}
        labels={{ summaryTotal: "agents" }}
        needsAttention={(task) => task.id === "writer"}
        summaryMeta={formatCost(Object.values(COSTS).reduce((sum, value) => sum + value, 0))}
        metaPosition="start"
        renderMeta={(task) => (COSTS[task.id] !== undefined ? formatCost(COSTS[task.id]) : null)}
        renderActivityIcons={(task) =>
          SOURCES[task.id]?.map((source) => (
            <span key={source} aria-hidden>
              {SOURCE_ICONS[source]}
            </span>
          ))
        }
        renderIcon={(task) => {
          const provider = task.owner?.name ? PROVIDERS[task.owner.name] : undefined;
          return provider ? (
            <ThemeIcon variant="default" size="sm" radius="xl" aria-hidden>
              {PROVIDER_MARKS[provider]}
            </ThemeIcon>
          ) : undefined;
        }}
      />
    </Box>
  );
}

const CHECKOUT_CREW: BackgroundTask[] = [
  {
    id: "lead",
    kind: "agent",
    title: "Lead",
    status: "running",
    owner: { name: "Claude Opus", color: "blue" },
    tokens: 44_000,
    lastActivity: "Delegating",
    children: [
      {
        id: "researcher",
        kind: "agent",
        title: "Researcher",
        status: "running",
        owner: { name: "Claude Sonnet", color: "violet" },
        tokens: 32_000,
        lastActivity: "Reading the bug report",
        children: [{ id: "web-search", kind: "agent", title: "Web search", status: "queued", tokens: 1_000 }],
      },
      {
        id: "coder",
        kind: "agent",
        title: "Coder",
        status: "queued",
        owner: { name: "Claude Sonnet", color: "cyan" },
        tokens: 12_000,
        lastActivity: "Waiting for work",
        children: [
          { id: "linter", kind: "agent", title: "Linter", status: "queued", tokens: 960 },
          { id: "test-runner", kind: "agent", title: "Test runner", status: "queued", tokens: 3_000 },
        ],
      },
      {
        id: "reviewer",
        kind: "agent",
        title: "Reviewer",
        status: "queued",
        owner: { name: "Claude Opus", color: "teal" },
        tokens: 6_000,
        lastActivity: "Waiting for work",
        children: [{ id: "docs-writer", kind: "agent", title: "Docs writer", status: "queued", tokens: 6_000 }],
      },
    ],
  },
];

const CHECKOUT_LIMITS: Record<string, number> = {
  lead: 200_000,
  researcher: 200_000,
  "web-search": 64_000,
  coder: 200_000,
  linter: 32_000,
  "test-runner": 64_000,
  reviewer: 200_000,
  "docs-writer": 128_000,
};

const CHECKOUT_TEAMS: Record<string, MantineColor> = {
  lead: "blue",
  researcher: "violet",
  "web-search": "violet",
  coder: "cyan",
  linter: "cyan",
  "test-runner": "cyan",
  reviewer: "teal",
  "docs-writer": "teal",
};

const TOOL_ICONS: Record<string, ReactNode> = {
  github: <IconBrandGithub size={12} />,
  notion: <IconBrandNotion size={12} />,
  vercel: <IconBrandVercel size={12} />,
  slack: <IconBrandSlack size={12} color="var(--mantine-color-grape-6)" />,
};

const CHECKOUT_TOOLS: Record<string, string[]> = {
  lead: ["slack", "github"],
  researcher: ["slack", "notion"],
  coder: ["github", "vercel"],
  reviewer: ["github"],
};

function CheckoutCrew() {
  return (
    <Box w="100%" maw={880} mx="auto" px="md">
      <AgentTree
        title={
          <Group gap={8} wrap="nowrap">
            <IconFolder size={14} aria-hidden />
            Fix the checkout crash
          </Group>
        }
        tasks={CHECKOUT_CREW}
        labels={{ summaryTotal: "agents", pillRunning: "working", statusRunning: "Working", statusQueued: "Idle" }}
        tokenLimit={(task) => CHECKOUT_LIMITS[task.id]}
        renderIcon={(task) => (
          <ThemeIcon variant="light" color={CHECKOUT_TEAMS[task.id]} size="sm" aria-hidden>
            <IconGridDots size={14} />
          </ThemeIcon>
        )}
        renderActivityIcons={(task) =>
          CHECKOUT_TOOLS[task.id]?.map((tool) => (
            <span key={tool} aria-hidden>
              {TOOL_ICONS[tool]}
            </span>
          ))
        }
      />
    </Box>
  );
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
    case "AgentTree/meters":
      return (
        <ClientOnly>
          <CheckoutCrew />
        </ClientOnly>
      );
    case "AgentTree":
    case "AgentTree/crew":
      return (
        <ClientOnly>
          <Crew />
        </ClientOnly>
      );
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
