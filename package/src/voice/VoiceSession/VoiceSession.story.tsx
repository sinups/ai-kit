import React, { useState } from 'react';
import { Box, Stack } from '@mantine/core';
import {
  IconCopy,
  IconDownload,
  IconGauge,
  IconMicrophone2,
  IconRecordMail,
} from '@tabler/icons-react';
import { AiKitProvider } from '../../theme/AiKitProvider';
import type { MicState } from '../MicButton/MicButton';
import { DEMO_INITIAL_LEVELS, useVoiceCallDemo } from './fixtures';
import { VoiceSession } from './VoiceSession';

export default {
  title: 'Voice/VoiceSession',
  args: { look: 'default', width: 480 },
  argTypes: {
    look: { control: 'inline-radio', options: ['default', 'modern'] },
    width: { control: 'number' },
  },
};

type StoryArgs = { look: 'default' | 'modern'; width: number };

const AGENT = { name: 'atlas', displayName: 'Atlas', color: 'blue' };
const PERSON = { name: 'Maya' };
const STARTED_AT = Date.now() - 99_000;

function Frame({ look, width, children }: StoryArgs & { children: React.ReactNode }) {
  return (
    <AiKitProvider look={look}>
      <Box p="xl" bg="var(--ae-bg-tertiary)">
        <Box w={width} maw="100%" mx="auto" data-testid="frame">
          {children}
        </Box>
      </Box>
    </AiKitProvider>
  );
}

function LiveCall({
  startExchange = 0,
  cutAfterWords,
}: {
  startExchange?: number;
  cutAfterWords?: number;
}) {
  const [paused, setPaused] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [budget, setBudget] = useState(800);
  const call = useVoiceCallDemo({ paused, startExchange, cutAfterWords });
  return (
    <VoiceSession
      agent={AGENT}
      person={PERSON}
      subtitle="Billing support"
      status={call.status}
      turns={call.turns}
      levels={call.levels}
      initialLevels={DEMO_INITIAL_LEVELS}
      startedAt={STARTED_AT}
      budgetMs={budget}
      paused={paused}
      onPausedChange={setPaused}
      onBargeIn={call.bargeIn}
      showTranscript={showTranscript}
      settings={[
        {
          title: 'Call',
          items: [
            {
              id: 'transcript',
              label: 'Show transcript',
              icon: <IconMicrophone2 size={16} />,
              checked: showTranscript,
              onSelect: () => setShowTranscript((value) => !value),
            },
            {
              id: 'record',
              label: 'Record call',
              icon: <IconRecordMail size={16} />,
              checked: false,
            },
          ],
        },
        {
          title: 'Latency budget',
          items: [600, 800, 1000].map((value) => ({
            id: `budget-${value}`,
            label: `${value.toLocaleString('en-US')} ms`,
            icon: <IconGauge size={16} />,
            checked: budget === value,
            onSelect: () => setBudget(value),
          })),
        },
        {
          items: [
            { id: 'copy', label: 'Copy transcript', icon: <IconCopy size={16} /> },
            { id: 'download', label: 'Download recording', icon: <IconDownload size={16} /> },
          ],
        },
      ]}
    />
  );
}

export function Live(args: StoryArgs) {
  return (
    <Frame {...args}>
      <LiveCall />
    </Frame>
  );
}

export function Slow(args: StoryArgs) {
  return (
    <Frame {...args}>
      <LiveCall startExchange={1} />
    </Frame>
  );
}

export function Interrupted(args: StoryArgs) {
  return (
    <Frame {...args}>
      <LiveCall startExchange={1} cutAfterWords={9} />
    </Frame>
  );
}

export function WithMic(args: StoryArgs) {
  const [mic, setMic] = useState<MicState>('listening');
  const call = useVoiceCallDemo();
  return (
    <Frame {...args}>
      <VoiceSession
        agent={AGENT}
        person={PERSON}
        status={call.status}
        turns={call.turns}
        levels={call.levels}
        initialLevels={DEMO_INITIAL_LEVELS}
        startedAt={STARTED_AT}
        mic={{
          state: mic,
          level: call.levels.person,
          onToggle: () => setMic((value) => (value === 'listening' ? 'idle' : 'listening')),
        }}
        onBargeIn={call.bargeIn}
      />
    </Frame>
  );
}

export function States(args: StoryArgs) {
  return (
    <Frame {...args}>
      <Stack gap="md">
        <VoiceSession
          agent={AGENT}
          person={PERSON}
          subtitle="Billing support"
          status="connecting"
        />
        <VoiceSession
          agent={AGENT}
          person={PERSON}
          status="ended"
          turns={[
            { id: 'p', speaker: 'person', text: "Perfect, that's all. Thank you!" },
            {
              id: 'a',
              speaker: 'agent',
              text: 'Happy to help, Maya. Have a good day.',
              latency: { endpoint: 170, transcribe: 70, model: 240, voice: 110, network: 40 },
            },
          ]}
          initialLevels={DEMO_INITIAL_LEVELS}
          startedAt={STARTED_AT}
          onPausedChange={() => {}}
          onBargeIn={() => {}}
        />
        <VoiceSession
          agent={{
            name: 'a-very-long-agent-name',
            displayName: 'Customer success voice agent for enterprise accounts',
          }}
          person={{ name: 'Maximiliana Wolfeschlegelsteinhausen' }}
          subtitle="Billing support for the yearly plan renewal and refunds"
          status="listening"
          turns={[
            {
              id: 'p',
              speaker: 'person',
              text: 'Mycustomeridentifieris-ACCT-000193-2026-EU-WEST-supercalifragilistic and I want to know why the renewal ran twice this month and what you can do about it right now',
            },
          ]}
          error="Connection lost. Trying the backup line."
          onRetry={() => {}}
        />
      </Stack>
    </Frame>
  );
}
