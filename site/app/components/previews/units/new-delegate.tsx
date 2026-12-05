"use client";

import { useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandFigma,
  IconBrandGithub,
  IconBrandGmail,
  IconBrandGoogle,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconBrandStripe,
  IconBrandVercel,
} from "@tabler/icons-react";
import {
  DelegateBoard,
  type DelegateAgent,
  type DelegateMode,
  type DelegateSuggestion,
  type DelegateTask,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const MIN = 60_000;
const NOW = new Date(2026, 11, 5, 23, 30).getTime();
const ORANGE = "var(--mantine-color-orange-6)";

const AGENTS: DelegateAgent[] = [
  {
    id: "researcher",
    name: "Researcher",
    model: { id: "opus", name: "Opus", version: "5.5", icon: <IconAsterisk color={ORANGE} /> },
    rate: 0.08,
    remaining: 12 * MIN,
  },
  {
    id: "writer",
    name: "Writer",
    model: { id: "sonnet", name: "Sonnet", version: "5.5", icon: <IconAsterisk color={ORANGE} /> },
    rate: 0.03,
    remaining: 18 * MIN,
  },
  {
    id: "coder",
    name: "Coder",
    model: { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> },
    rate: 0.06,
    remaining: 16 * MIN,
  },
  {
    id: "ops",
    name: "Ops",
    model: { id: "gemini", name: "Gemini 3.8 Flash", icon: <IconBrandGoogle /> },
    rate: 0.01,
  },
];

const GITHUB = { name: "GitHub", icon: <IconBrandGithub /> };
const SLACK = { name: "Slack", icon: <IconBrandSlack /> };
const NOTION = { name: "Notion", icon: <IconBrandNotion /> };
const FIGMA = { name: "Figma", icon: <IconBrandFigma /> };
const STRIPE = { name: "Stripe", icon: <IconBrandStripe /> };
const GMAIL = { name: "Gmail", icon: <IconBrandGmail /> };
const VERCEL = { name: "Vercel", icon: <IconBrandVercel /> };

const TASKS: DelegateTask[] = [
  { id: "scan", title: "Competitor scan", estimate: 30 * MIN, agentId: "researcher" },
  { id: "notes", title: "Write release notes", estimate: 25 * MIN, agentId: "writer", tools: [NOTION] },
  { id: "auth", title: "Refactor auth", estimate: 30 * MIN, agentId: "coder", tools: [GITHUB] },
  {
    id: "stripe",
    title: "Upgrade Stripe SDK",
    estimate: 12 * MIN,
    agentId: "coder",
    tools: [STRIPE, GITHUB],
  },
  { id: "flaky", title: "Fix flaky checkout test", estimate: 20 * MIN, tools: [GITHUB] },
  { id: "churn", title: "Summarize churn calls", estimate: 15 * MIN, tools: [SLACK, NOTION] },
  { id: "pricing", title: "Update pricing page", estimate: 10 * MIN, tools: [FIGMA] },
  { id: "crm", title: "Clean up CRM duplicates", estimate: 18 * MIN, tools: [GMAIL] },
];

const LONG_QUEUE: DelegateTask[] = [
  ...TASKS.slice(0, 4),
  { id: "deploy", title: "Ship preview deploy", estimate: 8 * MIN, agentId: "coder", tools: [VERCEL] },
  { id: "types", title: "Tighten API types", estimate: 14 * MIN, agentId: "coder", tools: [GITHUB] },
  { id: "flaky", title: "Fix flaky checkout test", estimate: 20 * MIN, tools: [GITHUB] },
];

function moveTask(tasks: DelegateTask[], taskId: string, agentId: string | null) {
  const task = tasks.find((item) => item.id === taskId);
  return task ? [...tasks.filter((item) => item.id !== taskId), { ...task, agentId }] : tasks;
}

function LivePreview() {
  const [tasks, setTasks] = useState(TASKS);
  const [mode, setMode] = useState<DelegateMode>("manual");
  return (
    <Stack gap="sm" p="md" maw={760} mx="auto">
      <PreviewControls justify="flex-end">
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setTasks(TASKS);
            setMode("manual");
          }}
        >
          Reset
        </Button>
      </PreviewControls>
      <DelegateBoard
        agents={AGENTS}
        tasks={tasks}
        now={NOW}
        mode={mode}
        onModeChange={setMode}
        onAssign={(taskId, agentId) => setTasks((current) => moveTask(current, taskId, agentId))}
      />
    </Stack>
  );
}

function SuggestionPreview() {
  const [tasks, setTasks] = useState(TASKS);
  const [suggestion, setSuggestion] = useState<DelegateSuggestion | null>({
    taskId: "churn",
    agentId: "ops",
  });
  return (
    <Stack gap="sm" p="md" maw={760} mx="auto">
      <PreviewControls>
        <Text size="xs" c="var(--ae-fg-muted)">
          {suggestion ? "Router suggests: Summarize churn calls → Ops" : "Suggestion applied"}
        </Text>
        <Button
          size="xs"
          variant="default"
          disabled={!suggestion}
          onClick={() => {
            if (suggestion) {
              setTasks((current) => moveTask(current, suggestion.taskId, suggestion.agentId));
              setSuggestion(null);
            }
          }}
        >
          Accept
        </Button>
      </PreviewControls>
      <DelegateBoard
        agents={AGENTS}
        tasks={tasks}
        now={NOW}
        suggestion={suggestion}
        onAssign={(taskId, agentId) => {
          setTasks((current) => moveTask(current, taskId, agentId));
          setSuggestion(null);
        }}
      />
    </Stack>
  );
}

function UncontrolledPreview() {
  return (
    <Stack gap="sm" p="md" maw={760} mx="auto">
      <DelegateBoard
        title="Sprint hand-off"
        agents={[...AGENTS.slice(0, 3), { ...AGENTS[3], available: false }]}
        defaultTasks={LONG_QUEUE}
        now={NOW}
        defaultMode="manual"
      />
    </Stack>
  );
}

function StatesPreview() {
  return (
    <Stack gap="lg" p="md" maw={760} mx="auto">
      <DelegateBoard agents={[]} tasks={[]} loading />
      <DelegateBoard agents={AGENTS} defaultTasks={TASKS.slice(0, 4)} now={NOW} />
      <DelegateBoard agents={[]} defaultTasks={TASKS.slice(4, 6)} now={NOW} />
      <DelegateBoard
        agents={[]}
        tasks={[]}
        error="Could not load the agents of this workspace."
        onRetry={() => undefined}
      />
    </Stack>
  );
}

function NarrowPreview() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <NarrowFrame>
      <DelegateBoard
        agents={AGENTS}
        tasks={tasks}
        now={NOW}
        onAssign={(taskId, agentId) => setTasks((current) => moveTask(current, taskId, agentId))}
      />
    </NarrowFrame>
  );
}

export function renderNewDelegatePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "DelegateBoard":
      return <LivePreview />;
    case "DelegateBoard/suggestion":
      return <SuggestionPreview />;
    case "DelegateBoard/uncontrolled":
      return <UncontrolledPreview />;
    case "DelegateBoard/states":
      return <StatesPreview />;
    case "DelegateBoard/narrow":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
