import React from 'react';
import { Badge, Group, Stack } from '@mantine/core';
import { NARROW_WIDTH, WIDE_WIDTH, WidthFrame } from '../../_stories/WidthFrame';
import { AiKitProvider } from '../../theme/AiKitProvider';
import { createTaskFixtures } from '../fixtures';
import type { AgentMessageData } from '../types';
import { AgentMessage } from './AgentMessage';

export default { title: 'Sessions & tasks/AgentMessage' };

const MESSAGES: AgentMessageData[] = [
  ...(createTaskFixtures()[0].messages ?? []),
  { id: 'm3', from: { name: 'lead', color: 'blue' }, summary: 'Wrap up and report in 5 minutes' },
];

function Demo() {
  return (
    <Stack gap="lg">
      {MESSAGES.map((message, index) => (
        <AgentMessage key={message.id} message={message} defaultExpanded={index === 0} />
      ))}
    </Stack>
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

const STREAM: { message: AgentMessageData; quote?: string }[] = [
  {
    message: {
      id: 's1',
      from: { name: 'Writer', color: 'cyan' },
      to: { name: 'Orchestrator', color: 'blue' },
      summary: 'Copy for the three plans is ready in Notion',
      timestamp: new Date(2026, 8, 17, 14, 6),
    },
    quote: 'Draft the copy for Free, Pro and Team – short, one line per plan.',
  },
  {
    message: {
      id: 's2',
      from: { name: 'Researcher', color: 'violet' },
      to: { name: 'Writer', color: 'cyan' },
      summary: 'None cap seats on the free tier',
      timestamp: new Date(2026, 8, 17, 14, 5),
    },
  },
  {
    message: {
      id: 's3',
      from: { name: 'Orchestrator', color: 'blue' },
      summary: 'Wrap up in five minutes',
      timestamp: new Date(2026, 8, 17, 14, 7),
    },
  },
];

function Mark({ color }: { color?: string }) {
  return (
    <svg width={10} height={10} viewBox="0 0 10 10" aria-hidden>
      <rect width={10} height={10} rx={2} fill={`var(--mantine-color-${color ?? 'gray'}-6)`} />
    </svg>
  );
}

function StreamDemo() {
  return (
    <Stack gap="xs" w={560}>
      {STREAM.map(({ message, quote }) => (
        <AgentMessage
          key={message.id}
          message={message}
          quote={quote}
          withSurface
          recipientPrefix="label"
          renderAgentMark={(agent, role) =>
            role === 'recipient' ? <Mark color={agent.color} /> : null
          }
          renderSummary={(item) => (
            <>
              <Badge size="xs" variant="light" component="span">
                N
              </Badge>{' '}
              {item.summary}
            </>
          )}
        />
      ))}
    </Stack>
  );
}

export function Stream() {
  return (
    <Group p={40} gap={40} align="flex-start">
      <AiKitProvider look="default">
        <StreamDemo />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <StreamDemo />
      </AiKitProvider>
    </Group>
  );
}
