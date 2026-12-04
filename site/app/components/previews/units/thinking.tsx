'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Box, Button, Text } from '@mantine/core';
import { ThinkingTool, type ToolPart } from '@sinups/ai-kit';
import { PreviewControls } from '@/app/components/previews/frames';

const THOUGHT =
  '**Reading the request.** The team wants a two-day offsite in Lisbon for 14 people in late May.\n\n' +
  '**Checking the calendar.** May 21–22 is free for everyone; the 28th clashes with the release.\n\n' +
  '**Comparing options.** Flights from Berlin are cheapest on Thursday morning; two hotels near Alfama fit the budget.\n\n' +
  '**Writing the answer.** Lead with the dates, then flights, then the two hotels with prices.';

const LONG_THOUGHT = Array.from(
  { length: 9 },
  (_, index) =>
    `**Step ${index + 1}.** Checked \`src/auth/session-refresh-with-exponential-backoff-${index + 1}.ts\` against the failing test and the retry budget of the gateway; nothing blocks the next step.`
).join('\n\n');

const thinkingPart = (
  id: string,
  thought: string,
  state: 'input-streaming' | 'output-available',
  durationMs?: number
): ToolPart => ({
  type: 'tool-Thinking',
  toolCallId: id,
  state,
  input: { thought },
  ...(durationMs ? { callProviderMetadata: { custom: { startedAt: 1000, durationMs } } } : {}),
});

function Column({ children }: { children: ReactNode }) {
  return (
    <Box w="100%" maw={520} mx="auto">
      {children}
    </Box>
  );
}

function StreamingPreview() {
  const [content, setContent] = useState('');
  const [streaming, setStreaming] = useState(true);
  const [open, setOpen] = useState(true);
  const [run, setRun] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  const stream = useCallback(() => {
    let index = 0;
    const tick = () => {
      index += 2;
      setContent(THOUGHT.slice(0, index));
      if (index >= THOUGHT.length) {
        setStreaming(false);
        return;
      }
      timer.current = window.setTimeout(tick, 30);
    };
    timer.current = window.setTimeout(tick, 400);
  }, []);

  const replay = () => {
    window.clearTimeout(timer.current);
    setContent('');
    setStreaming(true);
    setOpen(true);
    setRun((value) => value + 1);
    stream();
  };

  useEffect(() => {
    stream();
    return () => window.clearTimeout(timer.current);
  }, [stream]);

  return (
    <Box w="100%" maw={520} mx="auto">
      <PreviewControls>
        <Text size="xs" c="dimmed" role="status">
          {streaming ? 'Thinking' : 'Done'}
        </Text>
        <Button size="xs" variant="default" onClick={replay}>
          Replay
        </Button>
      </PreviewControls>
      <Box pt="md">
        <ThinkingTool
          key={run}
          part={thinkingPart(
            `think-stream-${run}`,
            streaming ? content : THOUGHT,
            streaming ? 'input-streaming' : 'output-available'
          )}
          expanded={open}
          onToggleExpand={() => setOpen((value) => !value)}
        />
      </Box>
    </Box>
  );
}

export function renderThinkingPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ThinkingTool':
    case 'ThinkingTool/streaming':
      return <StreamingPreview />;
    case 'ThinkingTool/running':
      return (
        <Column>
          <ThinkingTool
            part={thinkingPart(
              'think-running',
              THOUGHT.slice(0, THOUGHT.indexOf('Comparing') + 22),
              'input-streaming'
            )}
            defaultOpen
          />
        </Column>
      );
    case 'ThinkingTool/done':
      return (
        <Column>
          <ThinkingTool
            part={thinkingPart('think-done', THOUGHT, 'output-available', 6000)}
            defaultOpen
          />
        </Column>
      );
    case 'ThinkingTool/collapsed':
      return (
        <Column>
          <ThinkingTool part={thinkingPart('think-collapsed', THOUGHT, 'output-available')} />
        </Column>
      );
    case 'ThinkingTool/single':
      return (
        <Column>
          <ThinkingTool
            part={thinkingPart(
              'think-single',
              'Reviewing component coverage and preview density before answering.',
              'output-available'
            )}
            defaultOpen
          />
        </Column>
      );
    case 'ThinkingTool/empty':
      return (
        <Column>
          <ThinkingTool part={thinkingPart('think-empty', '', 'input-streaming')} />
        </Column>
      );
    case 'ThinkingTool/long':
      return (
        <Column>
          <ThinkingTool
            part={thinkingPart('think-long', LONG_THOUGHT, 'output-available', 41000)}
            defaultOpen
          />
        </Column>
      );
    default:
      return undefined;
  }
}
