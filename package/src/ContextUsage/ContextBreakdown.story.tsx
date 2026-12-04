import React, { useState } from 'react';
import { expect, fn, userEvent, within } from '@storybook/test';
import { Group, Paper, Stack, Text } from '@mantine/core';
import { IconArrowsMinimize } from '@tabler/icons-react';
import { AiKitProvider } from '../theme/AiKitProvider';
import { NARROW_WIDTH, WIDE_WIDTH, WidthFrame } from '../_stories/WidthFrame';
import { InputBar } from '../input/InputBar';
import { ContextBreakdown } from './ContextBreakdown';
import { ContextUsage } from './ContextUsage';
import type { ContextBreakdownGroup } from './context-breakdown';
import { CONTEXT_GROUPS, CONTEXT_SUGGESTIONS } from './fixtures';

export default { title: 'Status/ContextBreakdown' };

function Page() {
  return (
    <Paper withBorder radius="md" p="md">
      <ContextBreakdown
        groups={CONTEXT_GROUPS}
        total={200_000}
        suggestions={CONTEXT_SUGGESTIONS}
        defaultExpanded={['mcpTools']}
      />
    </Paper>
  );
}

export function Usage() {
  return (
    <Stack p="xl" maw={640}>
      <Page />
    </Stack>
  );
}

export function Narrow() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Page />
    </WidthFrame>
  );
}

export function Wide() {
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Page />
    </WidthFrame>
  );
}

export function Compact() {
  return (
    <WidthFrame width={340}>
      <Paper withBorder radius="md" p="sm">
        <ContextBreakdown
          variant="compact"
          groups={CONTEXT_GROUPS}
          total={200_000}
          suggestions={CONTEXT_SUGGESTIONS}
        />
      </Paper>
    </WidthFrame>
  );
}

export function WithoutSuggestions() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Paper withBorder radius="md" p="md">
        <ContextBreakdown groups={CONTEXT_GROUPS.slice(0, 3)} total={200_000} used={34_000} />
      </Paper>
    </WidthFrame>
  );
}

export function InContextUsagePopover() {
  return (
    <Stack p={80} gap="xl">
      <Group gap="xl">
        <ContextUsage
          used={139_750}
          total={200_000}
          breakdown={CONTEXT_GROUPS}
          suggestions={CONTEXT_SUGGESTIONS}
          withLabel
        />
        <ContextUsage
          used={176_000}
          total={200_000}
          breakdown={CONTEXT_GROUPS}
          suggestions={CONTEXT_SUGGESTIONS}
          withLabel
          onCompact={() => {}}
        />
      </Group>
      <WidthFrame width={WIDE_WIDTH}>
        <InputBar
          status="ready"
          onSend={() => {}}
          onStop={() => {}}
          contentWidth="100%"
          rightActions={
            <ContextUsage
              used={139_750}
              total={200_000}
              breakdown={CONTEXT_GROUPS}
              suggestions={CONTEXT_SUGGESTIONS}
            />
          }
        />
      </WidthFrame>
    </Stack>
  );
}

export const ExpandFlow = {
  args: { onReview: fn() },
  render: ({ onReview }: { onReview: () => void }) => (
    <Stack p="xl" maw={520}>
      <ContextBreakdown
        groups={CONTEXT_GROUPS}
        total={200_000}
        suggestions={CONTEXT_SUGGESTIONS.map((suggestion) =>
          suggestion.action?.label === 'Review servers'
            ? { ...suggestion, action: { label: 'Review servers', onClick: onReview } }
            : suggestion
        )}
      />
    </Stack>
  ),
  play: async ({
    canvasElement,
    args,
  }: {
    canvasElement: HTMLElement;
    args: { onReview: () => void };
  }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('140k / 200k tokens · 70%')).toBeInTheDocument();
    const mcp = canvas.getByRole('button', { name: /MCP tools/ });
    await userEvent.click(mcp);
    await expect(mcp).toHaveAttribute('aria-expanded', 'true');
    await expect(await canvas.findByText('git')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Review servers' }));
    await expect(args.onReview).toHaveBeenCalledTimes(1);
  },
};

export const InUsagePopoverFlow = {
  render: () => (
    <Group p="xl">
      <ContextUsage
        used={139_800}
        total={200_000}
        breakdown={CONTEXT_GROUPS}
        suggestions={CONTEXT_SUGGESTIONS}
        withLabel
      />
    </Group>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Context usage/ }));
    const page = within(canvasElement.ownerDocument.body);
    await expect(await page.findByText('140k / 200k tokens · 70%')).toBeInTheDocument();
    await expect(page.getByRole('button', { name: /Memory files/ })).toBeInTheDocument();
    await expect(page.getByText('Disable 3 unused MCP servers')).toBeInTheDocument();
  },
};

const WINDOW_GROUPS: ContextBreakdownGroup[] = [
  { id: 'system', label: 'System prompt', tokens: 4_200 },
  { id: 'tools', label: 'Tools', tokens: 12_800 },
  {
    id: 'files',
    label: 'Files',
    items: [
      { id: 'schema', label: 'schema.prisma', tokens: 9_400 },
      { id: 'billing', label: 'billing.ts', tokens: 21_300 },
      { id: 'notes', label: 'meeting-notes.md', tokens: 15_400 },
    ],
  },
  { id: 'conversation', label: 'Conversation', tokens: 108_600 },
  { id: 'memory', label: 'Memory', tokens: 3_900 },
];

function ContextWindow({ compact = false }: { compact?: boolean }) {
  const [groups, setGroups] = useState(WINDOW_GROUPS);
  const withAction = groups.map((group) =>
    group.id === 'conversation' && (group.tokens ?? 0) > 40_000
      ? {
          ...group,
          action: {
            label: 'Compact',
            icon: <IconArrowsMinimize size={12} />,
            onClick: () =>
              new Promise<void>((resolve) => {
                window.setTimeout(() => {
                  setGroups((current) =>
                    current.map((item) =>
                      item.id === 'conversation' ? { ...item, tokens: 33_600 } : item
                    )
                  );
                  resolve();
                }, 1600);
              }),
          },
        }
      : group
  );
  return (
    <Paper variant="card" p={compact ? 4 : 'md'} w={360} maw="100%">
      <ContextBreakdown
        variant={compact ? 'compact' : 'full'}
        title="Context window"
        model="sonnet-4"
        groups={withAction}
        total={200_000}
        defaultExpanded={['files']}
        onRemoveItem={(groupId, itemId) =>
          setGroups((current) =>
            current.map((group) =>
              group.id === groupId
                ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
                : group
            )
          )
        }
        action={{ label: 'New chat', onClick: () => setGroups(WINDOW_GROUPS) }}
      />
    </Paper>
  );
}

export function Window() {
  return (
    <Group p="xl" align="flex-start" gap="xl">
      {(['default', 'modern'] as const).map((look) => (
        <AiKitProvider key={look} look={look}>
          <Stack gap="xs">
            <Text size="xs" c="dimmed">
              {look}
            </Text>
            <ContextWindow />
            <ContextWindow compact />
          </Stack>
        </AiKitProvider>
      ))}
    </Group>
  );
}

export function Looks() {
  return (
    <Group p="xl" align="flex-start" gap="xl">
      {(['default', 'modern'] as const).map((look) => (
        <AiKitProvider key={look} look={look}>
          <Stack gap="xs" w={360}>
            <Text size="xs" c="dimmed">
              {look}
            </Text>
            <Paper variant="card" p="md">
              <ContextBreakdown
                groups={CONTEXT_GROUPS}
                total={200_000}
                suggestions={CONTEXT_SUGGESTIONS}
                defaultExpanded={['mcpTools']}
              />
            </Paper>
            <Paper variant="card" p="md">
              <ContextBreakdown groups={CONTEXT_GROUPS} total={200_000} used={193_000} />
            </Paper>
            <Paper variant="card" p="md">
              <ContextBreakdown groups={[]} total={200_000} />
            </Paper>
            <Group>
              <ContextUsage
                used={139_750}
                total={200_000}
                breakdown={CONTEXT_GROUPS}
                suggestions={CONTEXT_SUGGESTIONS}
                withLabel
              />
              <ContextUsage used={176_000} total={200_000} withLabel onCompact={() => {}} />
              <ContextUsage used={194_000} total={200_000} withLabel onCompact={() => {}} />
            </Group>
          </Stack>
        </AiKitProvider>
      ))}
    </Group>
  );
}

const LONG_GROUPS: ContextBreakdownGroup[] = [
  {
    id: 'system',
    label: 'System prompt with the organisation policy and the style guide',
    tokens: 18_400,
  },
  {
    id: 'files',
    label: 'Files attached to this conversation by the reviewer',
    action: { label: 'Clear', onClick: () => {} },
    items: [
      {
        id: 'a',
        label: 'packages/billing/src/invoices/recurring-invoice-generator.service.ts',
        tokens: 31_200,
        description: 'attached 2 turns ago',
      },
      { id: 'b', label: 'docs/architecture/billing-migration-decision-record.md', tokens: 12_750 },
    ],
  },
  { id: 'messages', label: 'Messages', tokens: 1_204_300 },
];

export function LongAndNarrow() {
  return (
    <Group p="xl" align="flex-start" gap="xl">
      {(['default', 'modern'] as const).map((look) => (
        <AiKitProvider key={look} look={look}>
          <Paper variant="card" p="sm" w={296}>
            <ContextBreakdown
              title="Context window of the long-running migration agent"
              model="sonnet-4-extended-1m"
              groups={LONG_GROUPS}
              total={1_000_000}
              defaultExpanded={['files']}
              onRemoveItem={() => {}}
              action={{ label: 'New chat', onClick: () => {} }}
            />
          </Paper>
        </AiKitProvider>
      ))}
    </Group>
  );
}
