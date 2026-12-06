import React from 'react';
import { Group, Stack } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import { PlanTool } from './PlanTool';

export default { title: 'Tools/PlanTool' };

const summary = `## Goal

Port the tool cards from the Tailwind reference to Mantine.

1. Read the brief and the foundation (\`types.ts\`, utils, hooks).
2. Port each card keeping labels and behavior **1:1**.
3. Replace \`@pierre/diffs\` with an in-house unified diff view.
4. Add stories for pending, success, error and interrupted states.
5. Run tsc, oxlint, oxfmt and stylelint.`;

export function Usage() {
  return (
    <Stack p={40} maw={420} gap={16}>
      <PlanTool
        part={{
          type: 'tool-PlanWrite',
          toolCallId: 'p1',
          state: 'input-available',
          input: { plan: { id: 'tools-port', title: 'Port tool cards to Mantine', summary } },
        }}
        chatStatus="streaming"
      />
      <PlanTool
        part={{
          type: 'tool-PlanWrite',
          toolCallId: 'p2',
          state: 'output-available',
          input: {
            plan: { id: 'tools-port', title: 'Port tool cards to Mantine', summary },
            onApprove: () => console.log('approved'),
          },
          output: { success: true },
        }}
        chatStatus="ready"
      />
      <PlanTool
        part={{
          type: 'tool-PlanWrite',
          toolCallId: 'p3',
          state: 'output-available',
          input: { plan: { title: 'Plan without summary' }, approved: true },
          output: { success: true },
        }}
        chatStatus="ready"
      />
    </Stack>
  );
}

const done = (input: Record<string, unknown>, id: string) => ({
  type: 'tool-PlanWrite',
  toolCallId: id,
  state: 'output-available' as const,
  input,
  output: { success: true },
});

function States() {
  return (
    <Stack gap={16} w={420}>
      <PlanTool
        part={done(
          { plan: { id: 'tools-port', title: 'Port tool cards to Mantine', summary } },
          's1'
        )}
      />
      <PlanTool
        defaultExpanded
        part={done(
          { plan: { id: 'tools-port', title: 'Port tool cards to Mantine', summary } },
          's2'
        )}
      />
      <PlanTool
        part={{
          type: 'tool-PlanWrite',
          toolCallId: 's3',
          state: 'input-streaming',
          input: { plan: { id: 'tools-port', title: 'Port tool cards to Mantine', summary } },
        }}
        chatStatus="streaming"
      />
      <PlanTool
        part={done(
          {
            approved: true,
            plan: {
              id: 'rollout',
              title: 'Gateway rollout',
              summary: 'Plan approved and ready to execute.',
            },
          },
          's4'
        )}
      />
      <PlanTool
        part={done(
          {
            plan: {
              id: 'a-very-long-plan-identifier-that-does-not-fit-the-header-of-the-card',
              title:
                'Rename useVeryLongInternalHookNameThatNeverEndsAndKeepsGoingForeverAndEverWithoutASpace',
            },
          },
          's5'
        )}
      />
    </Stack>
  );
}

export function Looks() {
  return (
    <Group p={40} gap={40} align="flex-start" wrap="nowrap">
      <AiKitProvider look="default">
        <States />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <States />
      </AiKitProvider>
    </Group>
  );
}

const STEPS = [
  {
    id: 'collect',
    title: 'Collect the merged pull requests',
    detail: 'Everything since v2.3',
    tool: 'github.search',
  },
  {
    id: 'group',
    title: 'Group the changes by area',
    detail: 'Features, fixes and breaking changes',
    tool: 'notes.group',
  },
  {
    id: 'draft',
    title: 'Draft the release notes',
    detail: 'One page with upgrade steps',
    tool: 'docs.write',
  },
  {
    id: 'links',
    title: 'Check every link in the draft',
    detail: 'Docs, issues and migration guide',
    tool: 'http.check',
  },
  { id: 'post', title: 'Post the draft to #releases for review', tool: 'slack.post' },
];

const stepsPart = (steps: typeof STEPS, id: string) => ({
  type: 'tool-PlanWrite',
  toolCallId: id,
  state: 'output-available' as const,
  input: {
    plan: { id: 'release', title: 'Prepare the v2.4 release notes', steps },
    onApprove: () => {},
  },
});

function StepStates() {
  const startedAt = React.useMemo(() => Date.now() - 600, []);
  const at = (running: number, failed = false) =>
    STEPS.map((step, index) =>
      index < running
        ? { ...step, status: 'done' as const, durationMs: 1100 + index * 200 }
        : index === running
          ? failed
            ? { ...step, status: 'failed' as const, durationMs: 4200 }
            : { ...step, status: 'running' as const, startedAt }
          : step
    );
  return (
    <Stack w={440} gap={24}>
      <PlanTool part={stepsPart(STEPS, 'a')} />
      <PlanTool part={stepsPart(at(2), 'b')} />
      <PlanTool part={stepsPart(at(3, true), 'c')} />
      <PlanTool part={stepsPart(at(5), 'd')} />
    </Stack>
  );
}

export function StepView() {
  return (
    <Group p={40} gap={40} align="flex-start" wrap="nowrap">
      <AiKitProvider look="default">
        <StepStates />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <StepStates />
      </AiKitProvider>
    </Group>
  );
}
