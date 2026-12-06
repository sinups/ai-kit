'use client';

import { useState, type ReactNode } from 'react';
import { Badge, Box, Group, SegmentedControl, Stack, Text } from '@mantine/core';
import { IconCode, IconFile } from '@tabler/icons-react';
import {
  AgentAvatar,
  AgentMessage,
  InputBar,
  StatusBadge,
  type AgentMessageData,
} from '@sinups/ai-kit';
import { NarrowFrame, WideFrame } from '@/app/components/previews/frames';

const MODERN_STAGE = '[.ae-look-modern_&]:border-transparent [.ae-look-modern_&]:bg-transparent';

const AT = Date.UTC(2026, 8, 17, 11, 59);
const MINUTE = 60_000;

const formatTime = (date: Date) => date.toISOString().slice(11, 16);

const FEED: AgentMessageData[] = [
  {
    id: 'm1',
    from: { name: 'planner', color: 'violet' },
    to: { name: 'test-runner', color: 'teal' },
    summary: 'Run the upload queue tests after the retry change',
    content:
      'The retry logic moved into upload-queue.ts. Run `yarn jest upload-queue` and report failing cases with the first assertion message only.',
    timestamp: AT - 3 * MINUTE,
  },
  {
    id: 'm2',
    from: { name: 'test-runner', color: 'teal' },
    to: { name: 'planner', color: 'violet' },
    summary: '12 passed, 1 failed: backoff exceeds the limit',
    timestamp: AT - MINUTE,
  },
  {
    id: 'm3',
    from: { name: 'planner', color: 'violet' },
    summary: 'Pausing edits until the failing test is fixed',
    content: 'All agents: do not touch upload-queue.ts until the backoff test is green.',
    timestamp: AT,
  },
];

const LONG: AgentMessageData[] = [
  {
    id: 'l1',
    from: { name: 'competitor-pricing-researcher', color: 'orange' },
    to: { name: 'pricing-launch-orchestrator', color: 'blue' },
    summary: 'Saved to research/competitors/linear-notion-figma-per-seat-pricing-2026-final-v3.csv',
    content:
      'Linear $10, Notion $12, Figma $15 per seat.\nAll three keep a free tier; none of them caps seats on it.\nSources are in the second sheet.',
    timestamp: AT - 2 * MINUTE,
  },
  {
    id: 'l2',
    from: { name: 'copywriter', color: 'grape' },
    summary: 'Draft for Free, Pro and Team is ready – one line per plan, no prices in the copy',
    timestamp: AT,
  },
];

const RESEARCHER = { name: 'Researcher', color: 'violet' };
const WRITER = { name: 'Writer', color: 'cyan' };
const ORCHESTRATOR = { name: 'Orchestrator', color: 'blue' };

type StreamItem =
  | { kind: 'system'; id: string; text: string; agent: string }
  | {
      kind: 'message';
      message: AgentMessageData;
      quote?: string;
      chips?: { icon: ReactNode; label: string }[];
    };

const STREAM: StreamItem[] = [
  { kind: 'system', id: 's1', text: 'Orchestrator started', agent: 'Researcher' },
  { kind: 'system', id: 's2', text: 'Orchestrator started', agent: 'Writer' },
  {
    kind: 'message',
    message: {
      id: 'c1',
      from: RESEARCHER,
      to: ORCHESTRATOR,
      summary: 'Linear $10, Notion $12, Figma $15 per seat. All three keep a free tier.',
      timestamp: AT - 2 * MINUTE,
    },
    quote:
      'Find out what Linear, Notion and Figma charge per seat, and what their free tiers allow.',
    chips: [
      { icon: <IconCode size={12} />, label: 'web_search ×6' },
      { icon: <IconFile size={12} />, label: 'pricing-table.csv' },
    ],
  },
  {
    kind: 'message',
    message: {
      id: 'c2',
      from: WRITER,
      to: ORCHESTRATOR,
      summary: "Do any of them cap seats on the free tier? I'd like to say ours doesn't.",
      timestamp: AT - MINUTE,
    },
    quote: 'Draft the copy for Free, Pro and Team – short, one line per plan.',
  },
  {
    kind: 'message',
    message: {
      id: 'c3',
      from: RESEARCHER,
      to: WRITER,
      summary:
        'None of them caps seats on the free tier – Notion limits blocks, Figma limits files.',
      content:
        'Linear: unlimited members, 250 issues.\nNotion: unlimited members, limited block history.\nFigma: 3 design files, unlimited viewers.',
      timestamp: AT,
    },
  },
];

const FILTERS = ['Everyone', 'Researcher', 'Writer'];

function Stream() {
  const [filter, setFilter] = useState('Everyone');
  const [draft, setDraft] = useState('');
  const items = STREAM.filter(
    (item) =>
      filter === 'Everyone' ||
      (item.kind === 'message' &&
        (item.message.from.name === filter || item.message.to?.name === filter))
  );
  return (
    <Stack gap="sm" p="sm" w="100%" maw={600} mx="auto">
      <Group justify="space-between" wrap="nowrap" gap="sm">
        <SegmentedControl size="xs" data={FILTERS} value={filter} onChange={setFilter} />
        <StatusBadge status="running" variant="dot" size="xs" label="Live" />
      </Group>
      <Stack gap="xs" role="log" aria-live="polite">
        {items.map((item) =>
          item.kind === 'system' ? (
            <Text key={item.id} size="xs" c="dimmed" pl={40}>
              {item.text}{' '}
              <Text span size="xs" fw={500} c="var(--ae-fg)">
                {item.agent}
              </Text>
            </Text>
          ) : (
            <Group key={item.message.id} align="flex-start" wrap="nowrap" gap="sm">
              <AgentAvatar agent={item.message.from} size={28} />
              <Box miw={0} flex={1}>
                <AgentMessage
                  message={item.message}
                  formatTime={formatTime}
                  quote={item.quote}
                  withSurface
                >
                  {item.chips?.map((chip) => (
                    <Badge key={chip.label} leftSection={chip.icon}>
                      {chip.label}
                    </Badge>
                  ))}
                </AgentMessage>
              </Box>
            </Group>
          )
        )}
      </Stack>
      <InputBar
        value={draft}
        onChange={setDraft}
        status="ready"
        contentWidth="100%"
        placeholder="Message the agents – @ to name one"
        onSend={() => setDraft('')}
        onStop={() => {}}
      />
    </Stack>
  );
}

function Feed({ messages, openId }: { messages: AgentMessageData[]; openId?: string }) {
  return (
    <Stack gap="xs" p="sm">
      {messages.map((message) => (
        <AgentMessage
          key={message.id}
          message={message}
          formatTime={formatTime}
          defaultExpanded={message.id === openId}
          withSurface
        />
      ))}
    </Stack>
  );
}

function OneOpen() {
  const [openId, setOpenId] = useState<string | null>('m1');
  return (
    <Stack gap="xs" p="sm">
      {[...FEED, LONG[0]].map((message) => (
        <AgentMessage
          key={message.id}
          message={message}
          formatTime={formatTime}
          withSurface
          expanded={openId === message.id}
          onExpandedChange={(open: boolean) => setOpenId(open ? message.id : null)}
        />
      ))}
    </Stack>
  );
}

export function renderAgentMessagePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'AgentMessage':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Stream />
        </WideFrame>
      );
    case 'AgentMessage/wide':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={FEED} />
        </WideFrame>
      );
    case 'AgentMessage/open':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={FEED} openId="m1" />
        </WideFrame>
      );
    case 'AgentMessage/controlled':
      return (
        <WideFrame className={MODERN_STAGE}>
          <OneOpen />
        </WideFrame>
      );
    case 'AgentMessage/long':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={LONG} openId="l1" />
        </WideFrame>
      );
    case 'AgentMessage/narrow':
      return (
        <NarrowFrame className={MODERN_STAGE}>
          <Feed messages={[...FEED, LONG[0]]} />
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
