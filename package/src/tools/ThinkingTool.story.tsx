import React from 'react';
import { expect, waitFor, within } from '@storybook/test';
import { Group, Stack } from '@mantine/core';
import { IconBrandSlack, IconBrandWikipedia } from '@tabler/icons-react';
import { AiKitProvider } from '../theme/AiKitProvider';
import { ThinkingTool } from './ThinkingTool';

export default { title: 'Tools/ThinkingTool' };

const thought = `The user wants the tool cards ported one to one.
First I should check which tokens exist in vars.module.css, then map every Tailwind
utility to a token. Diff rendering needs a custom component since @pierre/diffs is banned.`;

export function Usage() {
  return (
    <Stack p={40} maw={420} gap={16}>
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'th-1',
          state: 'input-available',
          input: { thought },
        }}
      />
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'th-2',
          state: 'output-available',
          input: { thought },
          output: thought,
        }}
        defaultOpen
      />
      <ThinkingTool
        part={{ type: 'tool-Thinking', toolCallId: 'th-3', state: 'output-available', input: {} }}
      />
    </Stack>
  );
}

export function Streaming() {
  const [content, setContent] = React.useState('');
  const [isStreaming, setIsStreaming] = React.useState(false);

  const runStream = () => {
    setContent('');
    setIsStreaming(true);
    let i = 0;
    const tick = () => {
      i += 1;
      setContent(thought.slice(0, i));
      if (i >= thought.length) {
        setIsStreaming(false);
        return;
      }
      window.setTimeout(tick, 16);
    };
    window.setTimeout(tick, 120);
  };

  React.useEffect(() => {
    runStream();
  }, []);

  return (
    <Stack p={40} maw={420} gap={16}>
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'th-stream',
          state: isStreaming ? 'input-streaming' : 'output-available',
          input: { thought: content },
        }}
        defaultOpen
      />
      <button type="button" onClick={runStream} disabled={isStreaming}>
        Replay
      </button>
    </Stack>
  );
}

// The thought streams for a few seconds; the snapshot waits for the finished card.
Streaming.play = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  const canvas = within(canvasElement);
  await waitFor(
    () => {
      expect(canvas.getAllByText(/is banned\./).length).toBeGreaterThan(0);
      expect(canvas.getByRole('button', { name: 'Replay' })).toBeEnabled();
    },
    { timeout: 10000 }
  );
};

const SOURCES = [
  { title: 'Slack – #team-offsite', icon: <IconBrandSlack /> },
  {
    title: 'Wikipedia – Lisbon',
    href: 'https://en.wikipedia.org/wiki/Lisbon',
    icon: <IconBrandWikipedia />,
  },
  { title: 'Notion – Offsite plan' },
  { title: 'X – @lisbonguide' },
  { title: 'Booking – Alfama hotels' },
  { title: 'Google Flights – BER to LIS' },
];

const SHORT =
  'Reading 7 sources about the trip\n\nComparing flights and hotels\n\nChecking dates against the team calendar';

function SourcesColumn() {
  return (
    <Stack w={460} gap={24}>
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'th-src-live',
          state: 'input-streaming',
          input: { thought: SHORT },
        }}
        sources={SOURCES}
        defaultOpen
      />
      <ThinkingTool
        part={{
          type: 'tool-Thinking',
          toolCallId: 'th-src-done',
          state: 'output-available',
          input: { thought: SHORT },
          callProviderMetadata: { custom: { startedAt: 1000, durationMs: 6000 } },
        }}
        sources={SOURCES}
        defaultOpen
      />
    </Stack>
  );
}

export function Sources() {
  return (
    <Group p={40} gap={40} align="flex-start" wrap="nowrap" data-story-looks>
      <AiKitProvider look="default">
        <SourcesColumn />
      </AiKitProvider>
      <AiKitProvider look="modern">
        <SourcesColumn />
      </AiKitProvider>
    </Group>
  );
}
