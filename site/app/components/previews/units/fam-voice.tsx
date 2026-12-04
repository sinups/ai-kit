'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button, Group, Paper, Stack, Text } from '@mantine/core';
import { InputBar, MicButton, SpeakingIndicator, VoiceLevel, type MicState } from '@sinups/ai-kit';
import { noop } from '@/app/components/previews/frames';

function useWobble(active: boolean, bars: number): number[] {
  const [levels, setLevels] = useState<number[]>(() => Array(bars).fill(0));
  useEffect(() => {
    if (!active) return undefined;
    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      setLevels(
        Array.from({ length: bars }, (_, index) => 0.5 + 0.45 * Math.sin(tick / 2 + index * 1.3))
      );
    }, 120);
    return () => window.clearInterval(timer);
  }, [active, bars]);
  return active ? levels : Array(bars).fill(0);
}

const MIC_STATES: MicState[] = [
  'idle',
  'requesting',
  'listening',
  'processing',
  'error',
  'unsupported',
];

function MicStatesPreview() {
  const [level] = useWobble(true, 1);
  return (
    <Group gap="lg" justify="center" p="md">
      {MIC_STATES.map((state) => (
        <Stack key={state} gap={6} align="center">
          <MicButton state={state} level={level} error="Permission denied" onToggle={noop} />
          <Text size="xs" c="dimmed">
            {state}
          </Text>
        </Stack>
      ))}
    </Group>
  );
}

const TRANSCRIPT = 'Summarize the failing checks on the release branch';

function MicComposerPreview() {
  const [state, setState] = useState<MicState>('idle');
  const [draft, setDraft] = useState('');
  const levels = useWobble(state === 'listening', 5);

  useEffect(() => {
    if (state === 'requesting') {
      const timer = window.setTimeout(() => setState('listening'), 500);
      return () => window.clearTimeout(timer);
    }
    if (state === 'processing') {
      const timer = window.setTimeout(() => {
        setDraft(TRANSCRIPT);
        setState('idle');
      }, 1200);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [state]);

  const toggle = () => {
    if (state === 'listening') setState('processing');
    else if (state === 'idle' || state === 'error') setState('requesting');
    else if (state === 'requesting') setState('idle');
  };

  return (
    <Stack gap="sm" p="md" w="100%" maw={560} mx="auto">
      <InputBar
        status="ready"
        onSend={() => setDraft('')}
        onStop={noop}
        value={draft}
        onChange={setDraft}
        contentWidth="100%"
        placeholder="Ask, or press the microphone and speak"
        rightActions={
          <Group gap={8} wrap="nowrap">
            {state === 'listening' && <VoiceLevel levels={levels} />}
            <MicButton state={state} level={levels[2]} onToggle={toggle} />
          </Group>
        }
      />
      <Group gap="xs" justify="center">
        <Button size="compact-xs" variant="default" onClick={() => setState('error')}>
          Simulate a denied microphone
        </Button>
        <Button size="compact-xs" variant="default" onClick={() => setState('unsupported')}>
          Simulate an unsupported browser
        </Button>
        <Button size="compact-xs" variant="default" onClick={() => setState('idle')}>
          Reset
        </Button>
      </Group>
    </Stack>
  );
}

function VoiceLevelPreview() {
  const input = useWobble(true, 5);
  const output = useWobble(true, 3);
  return (
    <Group gap="xl" justify="center" p="md">
      <VoiceLevel levels={input} />
      <VoiceLevel levels={output} source="assistant" />
      <VoiceLevel levels={0.7} size="xs" />
    </Group>
  );
}

function VoiceLevelStatesPreview() {
  const input = useWobble(true, 5);
  const output = useWobble(true, 5);
  const rows: { label: string; node: ReactNode }[] = [
    { label: 'Microphone, source user', node: <VoiceLevel levels={input} /> },
    {
      label: 'Speech the app plays, source assistant',
      node: <VoiceLevel levels={output} source="assistant" />,
    },
    { label: 'One number, size xs', node: <VoiceLevel levels={input[1]} size="xs" /> },
    { label: 'Paused, active false', node: <VoiceLevel levels={input} active={false} /> },
    { label: 'Before the first level, an empty array', node: <VoiceLevel levels={[]} /> },
  ];
  return (
    <Stack gap="sm" p="md" maw={420} mx="auto" w="100%">
      {rows.map((row) => (
        <Group key={row.label} justify="space-between" wrap="nowrap" gap="md">
          <Text size="sm" c="dimmed">
            {row.label}
          </Text>
          {row.node}
        </Group>
      ))}
    </Stack>
  );
}

function SpeakingPreview() {
  const [speaking, setSpeaking] = useState(true);
  const levels = useWobble(speaking, 3);
  return (
    <Stack gap="sm" p="md" align="center">
      <Paper withBorder radius="md" px="sm" py="xs" miw={200}>
        <Group gap="xs" wrap="nowrap">
          <SpeakingIndicator
            speaking={speaking}
            levels={levels}
            onStop={() => setSpeaking(false)}
          />
          {!speaking && (
            <Text size="sm" c="dimmed">
              Stopped
            </Text>
          )}
        </Group>
      </Paper>
      <Button size="compact-xs" variant="default" onClick={() => setSpeaking((value) => !value)}>
        {speaking ? 'End speech' : 'Speak again'}
      </Button>
    </Stack>
  );
}

function SpeakingStatesPreview() {
  const levels = useWobble(true, 3);
  return (
    <Stack gap="sm" p="md" maw={420} mx="auto" w="100%">
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm" c="dimmed">
          With a stop button
        </Text>
        <SpeakingIndicator speaking levels={levels} onStop={noop} />
      </Group>
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm" c="dimmed">
          Without onStop
        </Text>
        <SpeakingIndicator speaking levels={levels} />
      </Group>
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm" c="dimmed">
          Translated labels
        </Text>
        <SpeakingIndicator
          speaking
          levels={levels}
          onStop={noop}
          labels={{
            speaking: 'Говорит',
            stop: 'Остановить речь',
            stopCaption: 'Остановить',
            region: 'Голос ассистента',
          }}
        />
      </Group>
    </Stack>
  );
}

export function renderFamVoicePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'MicButton':
    case 'MicButton/composer':
      return <MicComposerPreview />;
    case 'MicButton/states':
      return <MicStatesPreview />;
    case 'VoiceLevel':
    case 'VoiceLevel/basic':
      return <VoiceLevelPreview />;
    case 'VoiceLevel/states':
      return <VoiceLevelStatesPreview />;
    case 'SpeakingIndicator':
    case 'SpeakingIndicator/basic':
      return <SpeakingPreview />;
    case 'SpeakingIndicator/states':
      return <SpeakingStatesPreview />;
    default:
      return undefined;
  }
}
