"use client";

import { useState, type ReactNode } from "react";
import { Box, Button, Stack } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandGithub,
  IconBrandGoogleDrive,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
  IconCircleCheck,
  IconFile,
  IconGitPullRequest,
  IconLink,
  IconMessage,
  IconSparkles,
  IconTarget,
} from "@tabler/icons-react";
import {
  ScheduledRuns,
  type ScheduledPart,
  type ScheduledRunsMode,
  type ScheduledTask,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, ResultBlock } from "@/app/components/previews/frames";

const files = (value: number) => ({ label: "Files", value, icon: <IconFile /> });
const prs = (value: number) => ({ label: "Pull requests", value, icon: <IconGitPullRequest /> });
const tests = (value: number) => ({ label: "Tests", value, icon: <IconCircleCheck /> });
const comments = (value: number) => ({ label: "Comments", value, icon: <IconMessage /> });
const links = (value: number) => ({ label: "Links", value, icon: <IconLink /> });
const issues = (value: number) => ({ label: "Issues", value, icon: <IconTarget /> });

const TASKS: ScheduledTask[] = [
  {
    id: "react",
    title: "Upgrade to React 19",
    agent: "Claude Code",
    description: "Bump every package and fix the breaking changes across the app",
    usage: 30,
    icon: <IconBrandGithub />,
    stats: [files(48), prs(1)],
    at: { day: 0, session: 0 },
  },
  {
    id: "triage",
    title: "Triage 120 open issues",
    agent: "Codex",
    description: "Label, size and route every issue older than 30 days",
    usage: 25,
    icon: <IconBrandOpenai />,
    stats: [issues(120)],
    at: { day: 1, session: 0 },
  },
  {
    id: "release",
    title: "Ship the v3.0 release",
    agent: "Claude Code",
    description: "Changelog, migration guide, tags and the npm publish",
    usage: 60,
    icon: <IconBrandGithub />,
    stats: [prs(14), files(22)],
    at: { day: 2, session: 0 },
  },
  {
    id: "q4",
    title: "Q4 metrics report",
    agent: "Claude Code",
    description: "Signups, activation and churn with a one-page summary for the board",
    usage: 40,
    icon: <IconBrandGoogleDrive />,
    stats: [{ label: "Sheets", value: 6, icon: <IconFile /> }, comments(3)],
    at: { day: 0, session: 1 },
  },
  {
    id: "help",
    title: "Rebuild help center search",
    agent: "Gemini CLI",
    description: "Index 340 articles and tune ranking on the top 50 queries",
    usage: 20,
    icon: <IconBrandNotion />,
    stats: [files(340), links(50)],
    at: { day: 1, session: 2 },
  },
  {
    id: "oauth",
    title: "Migrate auth to OAuth 2.1",
    agent: "Claude Code",
    description: "Move every login to PKCE and keep the old tokens working",
    usage: 140,
    icon: <IconBrandGithub />,
    stats: [files(63), tests(210)],
  },
  {
    id: "api",
    title: "Public API reference",
    agent: "Codex",
    description: "Every endpoint with a curl and an SDK example",
    usage: 45,
    icon: <IconBrandNotion />,
    stats: [files(38), links(52)],
  },
  {
    id: "flaky",
    title: "Fix the flaky checkout suite",
    agent: "Claude Code",
    description: "Find why 12 tests fail one run in twenty and fix them",
    usage: 35,
    icon: <IconBrandGithub />,
    stats: [tests(12), prs(1)],
  },
  {
    id: "themes",
    title: "Support themes for October",
    agent: "Gemini CLI",
    description: "Cluster 480 tickets into themes, with quotes for each",
    usage: 25,
    icon: <IconBrandSlack />,
    stats: [comments(480)],
  },
  {
    id: "billing",
    title: "Split billing into a service",
    agent: "Claude Code",
    description: "Move invoices, usage and webhooks out of the monolith",
    usage: 90,
    icon: <IconBrandOpenai />,
    stats: [files(112), prs(3)],
  },
  {
    id: "changelog",
    title: "November changelog",
    agent: "Gemini CLI",
    description: "Everything merged since November 1, grouped for skimmers",
    usage: 20,
    icon: <IconBrandNotion />,
    stats: [prs(46)],
  },
];

const AGENTS = [
  { name: "Claude Code", icon: <IconAsterisk /> },
  { name: "Codex", icon: <IconBrandOpenai /> },
  { name: "Gemini CLI", icon: <IconSparkles /> },
];

const DAYS = [
  { name: "Tue", date: 27 },
  { name: "Wed", date: 28 },
  { name: "Thu", date: 29 },
];

const NOW = { day: 0, session: 1 };

function MainPreview() {
  return (
    <ScheduledRuns
      tasks={TASKS}
      agents={AGENTS}
      days={DAYS}
      now={NOW}
      note="5-hour sessions"
      defaultMode="manual"
    />
  );
}

function AutoPreview() {
  const [mode, setMode] = useState<ScheduledRunsMode>("manual");
  return (
    <Stack gap="md">
      <PreviewControls>
        <Button size="xs" variant="default" onClick={() => setMode(mode === "auto" ? "manual" : "auto")}>
          {mode === "auto" ? "Back to the stack" : "Sort in"}
        </Button>
      </PreviewControls>
      <ScheduledRuns
        tasks={TASKS}
        agents={AGENTS}
        days={DAYS}
        now={NOW}
        note="5-hour sessions"
        mode={mode}
        onModeChange={setMode}
      />
    </Stack>
  );
}

const describe = (parts: ScheduledPart[]) =>
  parts.map((part) => `${part.task.id} → day ${part.day}, session ${part.session} (${part.usage}%)`);

function SavePreview() {
  const [log, setLog] = useState<string[]>();
  return (
    <Stack gap="md">
      <ScheduledRuns
        tasks={TASKS.slice(0, 8)}
        agents={AGENTS}
        days={DAYS}
        now={NOW}
        defaultMode="manual"
        onPlace={(task, to, parts) => setLog([`onPlace ${task.id} at day ${to.day}, session ${to.session}`, ...describe(parts)])}
      />
      <ResultBlock value={log} />
    </Stack>
  );
}

const WEEK_TASKS: ScheduledTask[] = TASKS.map((task) =>
  task.at ? { ...task, at: { day: task.at.day + 1, session: task.at.session } } : task,
);

function WeekPreview() {
  return (
    <ScheduledRuns
      tasks={WEEK_TASKS}
      agents={AGENTS}
      days={["Mon", "Tue", "Wed", "Thu", "Fri"]}
      sessions={["06:00", "11:00", "16:00", "21:00"]}
      now={{ day: 1, session: 2 }}
      note="5-hour sessions"
    />
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame>
      <Box p="sm">
        <ScheduledRuns tasks={TASKS} agents={AGENTS} days={DAYS} now={NOW} note="5-hour sessions" />
      </Box>
    </NarrowFrame>
  );
}

function EdgePreview() {
  return (
    <ScheduledRuns
      title="Next week"
      days={DAYS}
      tasks={[
        { id: "engine", title: "Rewrite the billing engine", agent: "Codex", usage: 900, icon: <IconBrandOpenai /> },
        { id: "estimate", title: "Estimate missing", agent: "Codex", usage: Number.NaN, icon: <IconBrandOpenai /> },
        {
          id: "copy",
          title: "Copy 48 million invoice rows to the new Postgres cluster in batches of ten thousand",
          description: "Throttled to keep the primary under 40% CPU, with a checksum after every batch",
          agent: "Database migration coordinator",
          usage: 70,
          icon: <IconAsterisk />,
          stats: [files(48_000_000)],
        },
      ]}
    />
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl">
      <ScheduledRuns tasks={[]} loading />
      <ScheduledRuns tasks={[]} />
      <ScheduledRuns
        tasks={[]}
        error="Could not load the plan: the server did not answer."
        onRetry={() => {}}
      />
    </Stack>
  );
}

export function renderNewSchedulePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ScheduledRuns":
      return <MainPreview />;
    case "ScheduledRuns/auto":
      return <AutoPreview />;
    case "ScheduledRuns/save":
      return <SavePreview />;
    case "ScheduledRuns/week":
      return <WeekPreview />;
    case "ScheduledRuns/narrow":
      return <NarrowPreview />;
    case "ScheduledRuns/edge":
      return <EdgePreview />;
    case "ScheduledRuns/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
