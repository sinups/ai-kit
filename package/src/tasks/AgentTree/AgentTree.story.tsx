import React, { useState } from 'react';
import { expect, fn, userEvent, within } from '@storybook/test';
import { Group, Paper, Stack, Text } from '@mantine/core';
import { NARROW_WIDTH, WIDE_WIDTH, WidthFrame } from '../../_stories/WidthFrame';
import { AiKitProvider } from '../../theme/AiKitProvider';
import { useSimulatedTasks } from '../_stories/use-simulated-tasks';
import { createTaskFixtures } from '../fixtures';
import type { BackgroundTask } from '../types';
import { AgentTree } from './AgentTree';

export default { title: 'Sessions & tasks/AgentTree' };

function Demo() {
  const { tasks } = useSimulatedTasks();
  const [selectedId, setSelectedId] = useState<string | null>('tests-agent');
  return (
    <Paper withBorder radius="md" p="xs">
      <AgentTree
        tasks={tasks.filter((task) => task.kind === 'agent')}
        selectedId={selectedId}
        onSelect={(task) => setSelectedId(task.id)}
      />
    </Paper>
  );
}

export function Usage() {
  return (
    <Stack p="xl" maw={520}>
      <Demo />
    </Stack>
  );
}

export function Narrow() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Demo />
    </WidthFrame>
  );
}

export function Wide() {
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Demo />
    </WidthFrame>
  );
}

const STATES_NOW = Date.now();

const STATES: BackgroundTask[] = [
  {
    id: 'lead',
    kind: 'agent',
    title: 'Ship the pricing page',
    status: 'running',
    owner: { name: 'orchestrator' },
    startedAt: STATES_NOW - 252_000,
    tokens: 48_230,
    toolUses: 37,
    lastActivity: 'Waiting for the copy and the checkout build before the release',
    children: [
      {
        id: 'research',
        kind: 'agent',
        title: 'Compare the pricing of five competitors and every plan they list',
        status: 'completed',
        owner: { name: 'researcher' },
        startedAt: STATES_NOW - 240_000,
        endedAt: STATES_NOW - 120_000,
        tokens: 12_400,
        lastActivity: 'Summarised 5 pricing pages',
        children: [
          {
            id: 'scrape',
            kind: 'remote',
            title: 'Read the pricing pages',
            status: 'completed',
            startedAt: STATES_NOW - 230_000,
            endedAt: STATES_NOW - 180_000,
            lastActivity: 'Fetched 5 pages',
          },
        ],
      },
      {
        id: 'copy',
        kind: 'agent',
        title: 'Write the copy',
        status: 'running',
        owner: { name: 'writer' },
        startedAt: STATES_NOW - 90_000,
        lastActivity: 'Wants to publish the draft to the CMS',
      },
      {
        id: 'build',
        kind: 'shell',
        title: 'yarn build',
        status: 'failed',
        startedAt: STATES_NOW - 60_000,
        endedAt: STATES_NOW - 40_000,
        lastActivity: 'vite build',
        error: 'Exit code 1: Cannot find module ./plans',
      },
      { id: 'tests', kind: 'shell', title: 'yarn test checkout', status: 'queued' },
      { id: 'deploy', kind: 'remote', title: 'Deploy preview', status: 'cancelled' },
    ],
  },
];

function StatesTree({ collapsed }: { collapsed?: boolean }) {
  const [selectedId, setSelectedId] = useState<string | null>('copy');
  return (
    <AgentTree
      title="Agents"
      tasks={STATES}
      selectedId={selectedId}
      onSelect={(task) => setSelectedId(task.id)}
      needsAttention={(task) => task.id === 'copy'}
      defaultCollapsedIds={collapsed ? ['lead'] : ['research']}
    />
  );
}

export function States() {
  return (
    <Group p="xl" align="flex-start" gap="xl" wrap="wrap">
      {(['default', 'modern'] as const).map((look) => (
        <Stack key={look} w={360} gap="md" data-look-column={look}>
          <Text size="xs" c="dimmed">
            {look}
          </Text>
          <AiKitProvider look={look}>
            <Stack gap="xl">
              <StatesTree />
              <StatesTree collapsed />
              <AgentTree tasks={[]} />
            </Stack>
          </AiKitProvider>
        </Stack>
      ))}
    </Group>
  );
}

type TreeArgs = { onSelect: (task: BackgroundTask) => void };
type FlowContext<A> = { canvasElement: HTMLElement; args: A };

function FlowTree({ onSelect }: TreeArgs) {
  const [tasks] = useState(() => createTaskFixtures().slice(0, 1));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <Stack p="xl" maw={520}>
      <Paper withBorder radius="md" p="xs">
        <AgentTree
          tasks={tasks}
          selectedId={selectedId}
          onSelect={(task) => {
            setSelectedId(task.id);
            onSelect(task);
          }}
        />
      </Paper>
    </Stack>
  );
}

export const SelectFlow = {
  args: { onSelect: fn() },
  render: (args: TreeArgs) => <FlowTree {...args} />,
  play: async ({ canvasElement, args }: FlowContext<TreeArgs>) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(4);
    await userEvent.click(canvas.getByText('Security scan'));
    await expect(args.onSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'security-agent' })
    );
    const selected = canvas
      .getAllByRole('treeitem')
      .find((item) => item.getAttribute('aria-selected') === 'true');
    await expect(selected).toHaveAttribute('data-value', 'security-agent');

    const [collapseRoot] = canvas.getAllByRole('button', { name: 'Collapse' });
    await userEvent.click(collapseRoot);
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Expand' }));
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(4);
  },
};

export const KeyboardFlow = {
  args: { onSelect: fn() },
  render: (args: TreeArgs) => <FlowTree {...args} />,
  play: async ({ canvasElement, args }: FlowContext<TreeArgs>) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole('treeitem');
    items[0].focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(items[1]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'tests-agent' })
    );
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(3);
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getAllByRole('treeitem')).toHaveLength(4);
  },
};

function CrewTree() {
  const now = Date.now();
  const tasks: BackgroundTask[] = [
    {
      id: 'lead',
      kind: 'agent',
      title: 'Orchestrator',
      status: 'running',
      owner: { name: 'Opus 5.5' },
      startedAt: now - 39_000,
      lastActivity: 'Launch the new pricing page by Friday',
      children: [
        {
          id: 'writer',
          kind: 'agent',
          title: 'Writer',
          status: 'running',
          owner: { name: 'Sonnet 5.5' },
          startedAt: now - 28_000,
          lastActivity: 'Write the copy for the three plans',
        },
        { id: 'build', kind: 'shell', title: 'yarn build', status: 'queued' },
      ],
    },
  ];
  return (
    <Paper w={420} p="md">
      <AgentTree
        title="Agents"
        tasks={tasks}
        labels={{ summaryTotal: 'agents' }}
        summaryMeta="$0.90"
        renderMeta={(task) => (task.id === 'lead' ? '$0.90' : undefined)}
        renderIcon={(task) =>
          task.kind === 'agent' ? (
            <Text size="xs" fw={600}>
              A
            </Text>
          ) : undefined
        }
      />
    </Paper>
  );
}

export function Crew() {
  return (
    <Group p={40} gap={40} align="flex-start" wrap="nowrap">
      <AiKitProvider look="default">
        <CrewTree />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <CrewTree />
      </AiKitProvider>
    </Group>
  );
}

const CHART_SOURCES: Record<string, string[]> = {
  lead: ['S', 'N'],
  research: ['N'],
  writer: ['N', 'F'],
  coder: ['G'],
};

function ChartTree() {
  const now = Date.now();
  const agent = (
    id: string,
    title: string,
    seconds: number,
    lastActivity: string,
    extra: Partial<BackgroundTask> = {}
  ): BackgroundTask => ({
    id,
    kind: 'agent',
    title,
    status: 'running',
    owner: { name: 'Sonnet 5.5' },
    startedAt: now - seconds * 1000,
    lastActivity,
    ...extra,
  });
  const tasks: BackgroundTask[] = [
    agent('lead', 'Orchestrator', 31, 'Launch the new pricing page by Friday', {
      children: [
        agent('research', 'Researcher', 25, 'Compare the pricing of five competitors', {
          children: [agent('scraper', 'Scraper', 17, 'Read the pricing pages of Linear')],
        }),
        agent('writer', 'Writer', 20, 'Write the copy for the three plans'),
        agent('coder', 'Coder', 15, 'Build the page and wire up checkout', {
          children: [
            agent('tester', 'Tester', 0, 'Write and run the checkout tests', {
              status: 'queued',
              startedAt: undefined,
            }),
          ],
        }),
      ],
    }),
  ];
  return (
    <Paper w={820} maw="100%" p="md">
      <AgentTree
        title="Agents"
        tasks={tasks}
        labels={{ summaryTotal: 'agents' }}
        summaryMeta="$0.66"
        metaPosition="start"
        renderMeta={(task) => (task.id === 'tester' ? '<$0.01' : '$0.15')}
        renderActivityIcons={(task) =>
          CHART_SOURCES[task.id]?.map((source) => (
            <Text key={source} span size="xs" fw={700} aria-hidden>
              {source}
            </Text>
          ))
        }
      />
    </Paper>
  );
}

export function Chart() {
  return (
    <Stack p={40} gap={40}>
      <AiKitProvider look="default">
        <ChartTree />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <ChartTree />
      </AiKitProvider>
    </Stack>
  );
}

function MetersTree() {
  const agent = (
    id: string,
    title: string,
    color: string,
    tokens: number,
    extra: Partial<BackgroundTask> = {}
  ): BackgroundTask => ({
    id,
    kind: 'agent',
    title,
    status: 'queued',
    owner: { name: '', color },
    tokens,
    ...extra,
  });
  const tasks: BackgroundTask[] = [
    agent('lead', 'Lead', 'blue', 44_000, {
      owner: { name: 'Claude Opus', color: 'blue' },
      status: 'running',
      lastActivity: 'Delegating',
      children: [
        agent('researcher', 'Researcher', 'violet', 32_000, {
          owner: { name: 'Claude Sonnet', color: 'violet' },
          status: 'running',
          lastActivity: 'Reading the bug report',
          children: [agent('web-search', 'Web search', 'violet', 1_000)],
        }),
        agent('coder', 'Coder', 'cyan', 12_000, {
          owner: { name: 'Claude Sonnet', color: 'cyan' },
          lastActivity: 'Waiting for work',
          children: [
            agent('linter', 'Linter', 'cyan', 960),
            agent('test-runner', 'Test runner', 'cyan', 64_000),
          ],
        }),
        agent('reviewer', 'Reviewer', 'teal', 6_000, {
          owner: { name: 'Claude Opus', color: 'teal' },
          lastActivity: 'Waiting for work',
          children: [agent('docs-writer', 'Docs writer', 'teal', 6_000)],
        }),
      ],
    }),
  ];
  const limits: Record<string, number> = {
    linter: 32_000,
    'web-search': 64_000,
    'test-runner': 64_000,
  };
  return (
    <Paper w={880} maw="100%" p="md">
      <AgentTree
        title="Fix the checkout crash"
        tasks={tasks}
        labels={{
          summaryTotal: 'agents',
          pillRunning: 'working',
          statusRunning: 'Working',
          statusQueued: 'Idle',
        }}
        tokenLimit={(task) => limits[task.id] ?? 200_000}
      />
    </Paper>
  );
}

export function Meters() {
  return (
    <Stack p={40} gap={40}>
      <AiKitProvider look="default">
        <MetersTree />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <MetersTree />
      </AiKitProvider>
    </Stack>
  );
}
