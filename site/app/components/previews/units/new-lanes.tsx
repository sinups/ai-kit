"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandFigma,
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconBrandStripe,
  IconCloudUpload,
  IconSparkles,
} from "@tabler/icons-react";
import { AgentLanes, type AgentLane, type AgentLaneTask } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, ResultBlock } from "@/app/components/previews/frames";

const MIN = 60_000;

const AGENTS: AgentLane[] = [
  { id: "researcher", name: "Researcher", model: "Opus 5.5", icon: <IconAsterisk /> },
  { id: "writer", name: "Writer", model: "Sonnet 5.5", icon: <IconAsterisk /> },
  { id: "reviewer", name: "Reviewer", model: "GPT-6 Sol", icon: <IconBrandOpenai /> },
  { id: "ops", name: "Ops", model: "Gemini 3.8 Flash", icon: <IconSparkles /> },
];

function teamTasks(now: number): AgentLaneTask[] {
  return [
    {
      id: "pricing",
      agentId: "researcher",
      title: "Competitor pricing",
      status: "done",
      start: now - 26 * MIN,
      end: now - 15.5 * MIN,
      tools: [<IconBrandGoogle key="google" />, <IconBrandNotion key="notion" />],
      summary: ["Checked 6 competitors", "Collected plans and prices", "Handed the table to the Writer"],
      handoffTo: "draft",
    },
    {
      id: "interviews",
      agentId: "researcher",
      title: "Customer interviews",
      status: "running",
      start: now - 10 * MIN,
      tools: [<IconBrandNotion key="notion" />, <IconBrandSlack key="slack" />],
      summary: ["Read 14 call notes", "Tagging objections by plan"],
    },
    {
      id: "draft",
      agentId: "writer",
      title: "Draft pricing page",
      status: "running",
      start: now - 14.5 * MIN,
      tools: [<IconBrandFigma key="figma" />, <IconBrandNotion key="notion" />],
      summary: ["Hero and plan table written", "Working on the FAQ"],
    },
    {
      id: "billing",
      agentId: "reviewer",
      title: "PR #482 billing",
      status: "done",
      start: now - 31 * MIN,
      end: now - 20 * MIN,
      tools: [<IconBrandGithub key="github" />],
      summary: ["Approved with two comments"],
    },
    {
      id: "crm",
      agentId: "ops",
      title: "Sync CRM",
      status: "failed",
      start: now - 26 * MIN,
      end: now - 19.5 * MIN,
      tools: [<IconCloudUpload key="upload" />],
      summary: ["HubSpot answered 401", "The token expired yesterday"],
    },
    {
      id: "keys",
      agentId: "ops",
      title: "Rotate API keys",
      status: "waiting",
      start: now - 13 * MIN,
      tools: [<IconBrandStripe key="stripe" />, <IconBrandGithub key="github" />],
      ask: "Rotate the production Stripe and OpenAI keys? Jobs reconnect in ~30 s.",
    },
  ];
}

function useMountTime() {
  const [now] = useState(() => Date.now());
  return now;
}

function MainPreview() {
  const now = useMountTime();
  const [tasks] = useState(() => teamTasks(now));
  return <AgentLanes agents={AGENTS} tasks={tasks} />;
}

const PIPELINE_AGENTS = AGENTS.slice(0, 3);
const PIPELINE_RANGE = 3 * MIN;
const PIPELINE_LOOP = 150_000;
const PIPELINE_LEAD = 70_000;

function pipelineAt(elapsed: number, start: number): AgentLaneTask[] {
  const at = (ms: number) => start + ms;
  const tasks: AgentLaneTask[] = [
    {
      id: "research",
      agentId: "researcher",
      title: "Research the market",
      status: elapsed < 50_000 ? "running" : "done",
      start: at(0),
      end: elapsed < 50_000 ? undefined : at(50_000),
      tools: [<IconBrandGoogle key="google" />],
      summary: ["Read 9 reports", "Wrote the key numbers to Notion"],
      handoffTo: "write",
    },
  ];
  if (elapsed >= 52_000) {
    tasks.push({
      id: "write",
      agentId: "writer",
      title: "Write the brief",
      status: elapsed < 105_000 ? "running" : "done",
      start: at(52_000),
      end: elapsed < 105_000 ? undefined : at(105_000),
      tools: [<IconBrandNotion key="notion" />],
      summary: ["Two pages, five sections"],
      handoffTo: "review",
    });
  }
  if (elapsed >= 107_000) {
    tasks.push({
      id: "review",
      agentId: "reviewer",
      title: "Review the brief",
      status: "running",
      start: at(107_000),
      tools: [<IconBrandGithub key="github" />],
    });
  }
  return tasks;
}

function HandoffPreview() {
  const [start, setStart] = useState(() => Date.now() - PIPELINE_LEAD);
  const [now, setNow] = useState(() => start + PIPELINE_LEAD);
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = Date.now();
      if (current - start > PIPELINE_LOOP) {
        setStart(current - PIPELINE_LEAD);
      }
      setNow(current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [start]);
  return (
    <AgentLanes
      agents={PIPELINE_AGENTS}
      tasks={pipelineAt(now - start, start)}
      now={now}
      range={PIPELINE_RANGE}
      title="Brief pipeline"
    />
  );
}

function ApprovalsPreview() {
  const now = useMountTime();
  const [tasks, setTasks] = useState(() => teamTasks(now));
  const [log, setLog] = useState<string>();
  const settle = (task: AgentLaneTask, status: AgentLaneTask["status"], word: string) => {
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id
          ? { ...item, status, end: status === "cancelled" ? Date.now() : undefined }
          : item,
      ),
    );
    setLog(`${word}: ${task.title}`);
  };
  return (
    <Stack gap="md">
      <AgentLanes
        agents={AGENTS}
        tasks={tasks}
        onApprove={(task) => settle(task, "running", "Approved")}
        onReject={(task) => settle(task, "cancelled", "Rejected")}
        onOpenTask={(task) => setLog(`Open the run of ${task.title}`)}
      />
      <ResultBlock value={log} />
    </Stack>
  );
}

const DAY_AGENTS: AgentLane[] = [
  { id: "triage", name: "Triage", model: "Haiku 5", color: "blue" },
  { id: "coder", name: "Coder", model: "Opus 5.5", color: "violet" },
  { id: "docs", name: "Docs", model: "Sonnet 5.5", color: "green" },
];

function LongWindowPreview() {
  const now = useMountTime();
  const tasks: AgentLaneTask[] = [
    { id: "t1", agentId: "triage", title: "Sort 42 issues", status: "done", start: now - 230 * MIN, end: now - 190 * MIN, handoffTo: "c1" },
    { id: "t2", agentId: "triage", title: "Sort 17 issues", status: "done", start: now - 95 * MIN, end: now - 70 * MIN },
    { id: "c1", agentId: "coder", title: "Fix sign-up after the key rotation", status: "done", start: now - 185 * MIN, end: now - 110 * MIN, handoffTo: "d1" },
    { id: "c2", agentId: "coder", title: "CSV export for billing", status: "running", start: now - 60 * MIN },
    { id: "d1", agentId: "docs", title: "Release notes", status: "done", start: now - 105 * MIN, end: now - 80 * MIN },
  ];
  return <AgentLanes agents={DAY_AGENTS} tasks={tasks} range={4 * 60 * MIN} title="Today" />;
}

function NarrowPreview() {
  const now = useMountTime();
  const [tasks] = useState(() => teamTasks(now));
  return (
    <NarrowFrame>
      <AgentLanes agents={AGENTS} tasks={tasks} onApprove={() => {}} onReject={() => {}} />
    </NarrowFrame>
  );
}

function LongPreview() {
  const now = useMountTime();
  return (
    <AgentLanes
      agents={[
        {
          id: "migrator",
          name: "Database migration coordinator",
          model: "Opus 5.5 with extended thinking",
          color: "indigo",
        },
        { id: "qa", name: "QA", color: "teal" },
      ]}
      tasks={[
        {
          id: "copy",
          agentId: "migrator",
          title: "Copy 48 million invoice rows to the new Postgres cluster in batches of ten thousand",
          status: "running",
          start: now - 70 * MIN,
        },
        {
          id: "switch",
          agentId: "qa",
          title: "Checksums",
          status: "waiting",
          start: now - 20 * MIN,
          ask: "All checksums match. Switch reads to the new cluster?",
        },
      ]}
    />
  );
}

function StatesPreview() {
  return (
    <Stack gap="lg">
      <AgentLanes agents={[]} tasks={[]} loading />
      <AgentLanes agents={[]} tasks={[]} />
      <AgentLanes
        agents={[]}
        tasks={[]}
        error="Could not load the agents: the server did not answer."
        onRetry={() => {}}
      />
    </Stack>
  );
}

export function renderNewLanesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentLanes":
      return (
        <ClientOnly>
          <MainPreview />
        </ClientOnly>
      );
    case "AgentLanes/handoff":
      return (
        <ClientOnly>
          <HandoffPreview />
        </ClientOnly>
      );
    case "AgentLanes/approvals":
      return (
        <ClientOnly>
          <ApprovalsPreview />
        </ClientOnly>
      );
    case "AgentLanes/window":
      return (
        <ClientOnly>
          <LongWindowPreview />
        </ClientOnly>
      );
    case "AgentLanes/narrow":
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    case "AgentLanes/long":
      return (
        <ClientOnly>
          <LongPreview />
        </ClientOnly>
      );
    case "AgentLanes/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
