"use client";

import { useState, type ReactNode } from "react";
import { Stack, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { IconAsterisk, IconBrandGoogle, IconBrandOpenai } from "@tabler/icons-react";
import { AgentFleet, type AgentFleetAgent } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, ResultBlock } from "@/app/components/previews/frames";

const MINUTE = 60_000;

const opus = <IconAsterisk color="var(--mantine-color-orange-6)" />;
const openai = <IconBrandOpenai />;
const gemini = <IconBrandGoogle color="var(--mantine-color-blue-6)" />;

const needsAttention = (task: { id: string }) => task.id === "writer" || task.id === "billing-refund";

function buildFleet(now: number): AgentFleetAgent[] {
  const ago = (minutes: number) => now - minutes * MINUTE;
  return [
    {
      id: "launch",
      kind: "agent",
      title: "Launch lead",
      model: "Opus 5.5",
      icon: opus,
      description: "Launch the new pricing page by Friday",
      status: "running",
      startedAt: ago(14),
      cost: 0.46,
      children: [
        {
          id: "researcher",
          kind: "agent",
          title: "Researcher",
          model: "Sonnet 5.5",
          description: "Compare the pricing of five competitors",
          status: "completed",
          startedAt: ago(14),
          endedAt: ago(7),
          tokens: 38_400,
          cost: 0.31,
        },
        {
          id: "writer",
          kind: "agent",
          title: "Writer",
          model: "Sonnet 5.5",
          description: "Write the copy for the three plans",
          lastActivity: "Waiting for you to pick the plan names",
          status: "running",
          startedAt: ago(12),
          tokens: 21_900,
          cost: 0.18,
        },
        {
          id: "coder",
          kind: "agent",
          title: "Coder",
          model: "GPT-6 Sol",
          description: "Build the page and wire up checkout",
          status: "running",
          startedAt: ago(11),
          tokens: 64_100,
          cost: 0.73,
          children: [
            {
              id: "tester",
              kind: "agent",
              title: "Tester",
              model: "GPT-6 Mini",
              description: "Run the checkout tests",
              status: "running",
              startedAt: ago(3),
              tokens: 8_200,
              cost: 0.09,
            },
          ],
        },
      ],
    },
    {
      id: "support",
      kind: "agent",
      title: "Support lead",
      model: "Sonnet 5.5",
      icon: opus,
      description: "Answer the 48 open tickets in the queue",
      status: "running",
      startedAt: ago(26),
      cost: 0.12,
      children: [
        { id: "triage", kind: "agent", title: "Triage", model: "Gemini 3.8 Flash", description: "Sort the tickets by product and urgency", status: "completed", startedAt: ago(26), endedAt: ago(21), cost: 0.04 },
        { id: "billing", kind: "agent", title: "Billing", model: "Sonnet 5.5", description: "Reply to 19 questions about invoices", status: "running", startedAt: ago(20), cost: 0.5 },
        { id: "bugs", kind: "agent", title: "Bug reports", model: "GPT-6 Mini", description: "Reproduce and file 11 bug reports", status: "running", startedAt: ago(18), cost: 0.3 },
        { id: "escalation", kind: "agent", title: "Escalation", model: "Sonnet 5.5", description: "Hand upset customers to a human", status: "queued" },
      ],
    },
    {
      id: "release",
      kind: "agent",
      title: "Release manager",
      model: "GPT-6 Sol",
      icon: openai,
      description: "Ship version 2.4 to the App Store",
      status: "running",
      startedAt: ago(38),
      cost: 0.33,
      children: [
        { id: "changelog", kind: "agent", title: "Changelog", model: "Sonnet 5.5", description: "Write the release notes from 42 commits", status: "completed", startedAt: ago(38), endedAt: ago(34), cost: 0.09 },
        { id: "ios", kind: "agent", title: "iOS build", model: "GPT-6 Mini", description: "Sign and upload the iOS build", status: "failed", startedAt: ago(33), endedAt: ago(30), error: "The signing certificate expired yesterday", cost: 0.06 },
        { id: "screens", kind: "agent", title: "Screenshots", model: "Gemini 3.8 Flash", description: "Render the store screenshots in six sizes", status: "completed", startedAt: ago(30), endedAt: ago(22), cost: 0.15 },
      ],
    },
    {
      id: "market",
      kind: "agent",
      title: "Market analyst",
      model: "Gemini 3.8 Pro",
      icon: gemini,
      description: "Write the weekly competitor report",
      status: "completed",
      startedAt: ago(70),
      endedAt: ago(28),
      cost: 0.41,
      children: [
        { id: "news", kind: "agent", title: "News scan", model: "Gemini 3.8 Flash", description: "Collect this week's announcements", status: "completed", startedAt: ago(70), endedAt: ago(60), cost: 0.12 },
        { id: "pricing", kind: "agent", title: "Pricing watch", model: "Sonnet 5.5", description: "Diff the competitors' price pages", status: "completed", startedAt: ago(60), endedAt: ago(45), cost: 0.17 },
        { id: "summary", kind: "agent", title: "Summary", model: "Gemini 3.8 Pro", description: "Write the report", status: "completed", startedAt: ago(45), endedAt: ago(28), cost: 0.12 },
      ],
    },
  ];
}

function useFleet() {
  const [now] = useState(() => Date.now());
  return buildFleet(now);
}

function useNarrow() {
  return useMediaQuery("(max-width: 40em)", undefined, { getInitialValueInEffect: false }) ?? false;
}

function MainPreview() {
  const agents = useFleet();
  const narrow = useNarrow();
  return (
    <AgentFleet
      key={narrow ? "narrow" : "wide"}
      agents={agents}
      defaultOpenId={narrow ? null : undefined}
      needsAttention={needsAttention}
    />
  );
}

function NeedsYouPreview() {
  const fleet = useFleet();
  const narrow = useNarrow();
  const agents = narrow ? fleet.slice(0, 1) : fleet;
  const [picked, setPicked] = useState<{ id: string; path: string } | null>(null);
  return (
    <Stack gap="md">
      <AgentFleet
        agents={agents}
        defaultOpenId="launch"
        needsAttention={needsAttention}
        selectedId={picked?.id ?? null}
        onSelect={(agent, lead) => setPicked({ id: agent.id, path: `${lead.title} › ${agent.title}` })}
      />
      <ResultBlock value={picked?.path} />
    </Stack>
  );
}

function FoldedPreview() {
  const agents = useFleet();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <Stack gap="md">
      <AgentFleet agents={agents} openId={openId} onOpenChange={setOpenId} needsAttention={needsAttention} />
      <Text size="xs" c="dimmed">
        Open: {openId ?? "none"}
      </Text>
    </Stack>
  );
}

const credits = (amount: number) => `${Math.round(amount * 100).toLocaleString("en-US")} credits`;

function CreditsPreview() {
  const agents = useFleet();
  const narrow = useNarrow();
  return (
    <AgentFleet
      key={narrow ? "narrow" : "wide"}
      agents={agents.slice(0, 3)}
      title="Launch week"
      defaultOpenId={narrow ? null : "release"}
      formatCost={credits}
      needsAttention={needsAttention}
    />
  );
}

function NarrowPreview() {
  const agents = useFleet();
  return (
    <NarrowFrame className="p-3">
      <AgentFleet agents={agents.slice(0, 3)} defaultOpenId="release" needsAttention={needsAttention} />
    </NarrowFrame>
  );
}

const LONG_FLEET: AgentFleetAgent[] = [
  {
    id: "migration",
    kind: "agent",
    title: "Database migration coordinator for the billing and invoicing services",
    model: "Claude Opus 5.5 with extended thinking, 1M context",
    icon: opus,
    description:
      "Move every customer invoice from the old Postgres cluster to the new one without downtime, then switch the reads and verify the totals match to the cent",
    status: "running",
    cost: 12.84,
    children: [
      {
        id: "schema",
        kind: "agent",
        title: "Schema compatibility checker for the legacy invoice tables",
        model: "Sonnet 5.5",
        description: "Compare 214 columns across both clusters and list every type that changes",
        status: "completed",
        cost: 1.2,
      },
      {
        id: "backfill",
        kind: "agent",
        title: "Backfill",
        model: "GPT-6 Mini",
        description: "Copy 41 million rows in batches of 50 000",
        status: "running",
        cost: 3.9,
      },
    ],
  },
  {
    id: "docs",
    kind: "agent",
    title: "Docs",
    description: "Update the runbook",
    status: "queued",
  },
];

function LongPreview() {
  return <AgentFleet agents={LONG_FLEET} defaultOpenId="migration" />;
}

function StatesPreview() {
  return (
    <Stack gap="xl">
      <AgentFleet agents={[]} loading />
      <AgentFleet agents={[]} />
      <AgentFleet agents={[]} error="Could not load the fleet: the run service did not answer." onRetry={() => {}} />
    </Stack>
  );
}

export function renderNewFleetPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentFleet":
      return (
        <ClientOnly>
          <MainPreview />
        </ClientOnly>
      );
    case "AgentFleet/needs-you":
      return (
        <ClientOnly>
          <NeedsYouPreview />
        </ClientOnly>
      );
    case "AgentFleet/folded":
      return (
        <ClientOnly>
          <FoldedPreview />
        </ClientOnly>
      );
    case "AgentFleet/credits":
      return (
        <ClientOnly>
          <CreditsPreview />
        </ClientOnly>
      );
    case "AgentFleet/narrow":
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    case "AgentFleet/long":
      return <LongPreview />;
    case "AgentFleet/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
