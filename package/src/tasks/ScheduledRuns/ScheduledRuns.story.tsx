import React, { useState } from 'react';
import { Box, Stack } from '@mantine/core';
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
} from '@tabler/icons-react';
import { AiKitProvider } from '../../theme/AiKitProvider';
import { NARROW_WIDTH, WidthFrame } from '../../_stories/WidthFrame';
import type { ScheduledRunsMode, ScheduledTask } from './scheduled-runs';
import { ScheduledRuns } from './ScheduledRuns';

export default { title: 'Sessions & tasks/ScheduledRuns' };

const files = (value: number) => ({ label: 'Files', value, icon: <IconFile /> });
const prs = (value: number) => ({ label: 'Pull requests', value, icon: <IconGitPullRequest /> });
const tests = (value: number) => ({ label: 'Tests', value, icon: <IconCircleCheck /> });
const comments = (value: number) => ({ label: 'Comments', value, icon: <IconMessage /> });
const links = (value: number) => ({ label: 'Links', value, icon: <IconLink /> });
const issues = (value: number) => ({ label: 'Issues', value, icon: <IconTarget /> });

const DEMO_TASKS: ScheduledTask[] = [
  {
    id: 'react',
    title: 'Upgrade to React 19',
    agent: 'Claude Code',
    description: 'Bump every package and fix the breaking changes across the app',
    usage: 30,
    icon: <IconBrandGithub />,
    stats: [files(48), prs(1)],
    at: { day: 0, session: 0 },
  },
  {
    id: 'triage',
    title: 'Triage 120 open issues',
    agent: 'Codex',
    description: 'Label, size and route every issue older than 30 days',
    usage: 25,
    icon: <IconBrandOpenai />,
    stats: [issues(120)],
    at: { day: 1, session: 0 },
  },
  {
    id: 'release',
    title: 'Ship the v3.0 release',
    agent: 'Claude Code',
    description: 'Changelog, migration guide, tags and the npm publish',
    usage: 60,
    icon: <IconBrandGithub />,
    stats: [prs(14), files(22)],
    at: { day: 2, session: 0 },
  },
  {
    id: 'q4',
    title: 'Q4 metrics report',
    agent: 'Claude Code',
    description: 'Signups, activation and churn with a one-page summary for the board',
    usage: 40,
    icon: <IconBrandGoogleDrive />,
    stats: [{ label: 'Sheets', value: 6, icon: <IconFile /> }, comments(3)],
    at: { day: 0, session: 1 },
  },
  {
    id: 'help',
    title: 'Rebuild help center search',
    agent: 'Gemini CLI',
    description: 'Index 340 articles and tune ranking on the top 50 queries',
    usage: 20,
    icon: <IconBrandNotion />,
    stats: [files(340), links(50)],
    at: { day: 1, session: 2 },
  },
  {
    id: 'oauth',
    title: 'Migrate auth to OAuth 2.1',
    agent: 'Claude Code',
    description: 'Move every login to PKCE and keep the old tokens working',
    usage: 140,
    icon: <IconBrandGithub />,
    stats: [files(63), tests(210)],
  },
  {
    id: 'api',
    title: 'Public API reference',
    agent: 'Codex',
    description: 'Every endpoint with a curl and an SDK example',
    usage: 45,
    icon: <IconBrandNotion />,
    stats: [files(38), links(52)],
  },
  {
    id: 'flaky',
    title: 'Fix the flaky checkout suite',
    agent: 'Claude Code',
    description: 'Find why 12 tests fail one run in twenty and fix them',
    usage: 35,
    icon: <IconBrandGithub />,
    stats: [tests(12), prs(1)],
  },
  {
    id: 'themes',
    title: 'Support themes for October',
    agent: 'Gemini CLI',
    description: 'Cluster 480 tickets into themes, with quotes for each',
    usage: 25,
    icon: <IconBrandSlack />,
    stats: [comments(480)],
  },
  {
    id: 'billing',
    title: 'Split billing into a service',
    agent: 'Claude Code',
    description: 'Move invoices, usage and webhooks out of the monolith',
    usage: 90,
    icon: <IconBrandOpenai />,
    stats: [files(112), prs(3)],
  },
  {
    id: 'changelog',
    title: 'November changelog',
    agent: 'Gemini CLI',
    description: 'Everything merged since November 1, grouped for skimmers',
    usage: 20,
    icon: <IconBrandNotion />,
    stats: [prs(46)],
  },
];

const DEMO_AGENTS = [
  { name: 'Claude Code', icon: <IconAsterisk /> },
  { name: 'Codex', icon: <IconBrandOpenai /> },
  { name: 'Gemini CLI', icon: <IconSparkles /> },
];

const DEMO_DAYS = [
  { name: 'Tue', date: 27 },
  { name: 'Wed', date: 28 },
  { name: 'Thu', date: 29 },
];

function Demo({ mode: initial = 'manual' }: { mode?: ScheduledRunsMode }) {
  const [mode, setMode] = useState<ScheduledRunsMode>(initial);
  return (
    <ScheduledRuns
      tasks={DEMO_TASKS}
      agents={DEMO_AGENTS}
      days={DEMO_DAYS}
      now={{ day: 0, session: 1 }}
      note="5-hour sessions"
      mode={mode}
      onModeChange={setMode}
    />
  );
}

export function Usage() {
  return (
    <Box p="xl" maw={900}>
      <Demo />
    </Box>
  );
}

export function Sorted() {
  return (
    <Box p="xl" maw={900}>
      <Demo mode="auto" />
    </Box>
  );
}

export function Modern() {
  return (
    <AiKitProvider look="modern">
      <Box p="xl" maw={900}>
        <Demo />
      </Box>
    </AiKitProvider>
  );
}

export function ModernSorted() {
  return (
    <AiKitProvider look="modern">
      <Box p="xl" maw={900}>
        <Demo mode="auto" />
      </Box>
    </AiKitProvider>
  );
}

export function Narrow() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Demo mode="auto" />
    </WidthFrame>
  );
}

export function ModernNarrow() {
  return (
    <AiKitProvider look="modern">
      <WidthFrame width={NARROW_WIDTH}>
        <Demo mode="auto" />
      </WidthFrame>
    </AiKitProvider>
  );
}

export function States() {
  return (
    <Stack p="xl" gap="xl" maw={900}>
      <ScheduledRuns tasks={[]} loading />
      <ScheduledRuns tasks={[]} />
      <ScheduledRuns
        tasks={[]}
        error="Could not load the plan: the server did not answer."
        onRetry={() => {}}
      />
      <ScheduledRuns
        tasks={[
          { id: 'huge', title: 'Rewrite the billing engine', usage: 900, agent: 'Codex' },
          { id: 'broken', title: 'Estimate missing', usage: Number.NaN, agent: 'Codex' },
        ]}
      />
    </Stack>
  );
}
