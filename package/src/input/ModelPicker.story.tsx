import React, { useState } from 'react';
import { Group, Stack, Switch, Text } from '@mantine/core';
import { IconSparkles } from '@tabler/icons-react';
import { expect, userEvent, waitFor, within } from '@storybook/test';
import { AiKitProvider } from '../theme/AiKitProvider';
import type { ModelOption } from '../types';
import { ModeSelector } from './ModeSelector';
import { ModelBadge, ModelPicker } from './ModelPicker';

export default { title: 'Input/ModelPicker' };

const PLAIN: ModelOption[] = [
  { id: 'llama-3.3-70b', name: 'Llama 3.3', version: '70B' },
  { id: 'qwen-2.5-coder-32b', name: 'Qwen 2.5 Coder', version: '32B' },
  { id: 'mistral-small-24b', name: 'Mistral Small', version: '24B' },
];

const RATED: ModelOption[] = [
  {
    id: 'llama-3.3-70b',
    name: 'Llama 3.3',
    description: 'Hardest problems',
    speed: 2,
    quality: 5,
    cost: 4,
  },
  {
    id: 'qwen-2.5-coder-32b',
    name: 'Qwen Coder',
    description: 'Everyday coding',
    speed: 4,
    quality: 4,
    cost: 2,
  },
  {
    id: 'mistral-small-24b',
    name: 'Mistral Small',
    description: 'Quick and light',
    speed: 5,
    quality: 3,
    cost: 1,
  },
  { id: 'auto', name: 'Auto', description: 'Picks per message', icon: <IconSparkles /> },
];

const LONG: ModelOption[] = [
  {
    id: 'long',
    name: 'Qwen 2.5 Coder Instruct Turbo Preview With Extended Context Window',
    version: '32B-Q4',
    description: 'A fine-tune for the monorepo with a description that does not fit either',
    speed: 3,
    quality: 4,
    cost: 2,
  },
  RATED[2],
];

const PRICES: Record<string, string> = {
  'llama-3.3-70b': '$0.88',
  'qwen-2.5-coder-32b': '$0.40',
  'mistral-small-24b': '$0.10',
};

function footer(model: ModelOption) {
  return PRICES[model.id] ? (
    <>
      <b>{PRICES[model.id]}</b> / M tokens
    </>
  ) : (
    'Price depends on the routed model'
  );
}

function Looks({ children }: { children: React.ReactNode }) {
  return (
    <Group p="xl" gap={48} align="flex-start" wrap="nowrap">
      <Stack gap="xs" align="flex-start" w={340} mih={420}>
        <Text size="xs" c="dimmed">
          Default
        </Text>
        {children}
      </Stack>
      <AiKitProvider look="modern">
        <Stack gap="xs" align="flex-start" w={340} mih={420}>
          <Text size="xs" c="dimmed">
            Modern
          </Text>
          {children}
        </Stack>
      </AiKitProvider>
    </Group>
  );
}

function RichPicker() {
  const [model, setModel] = useState('qwen-2.5-coder-32b');
  const [thinking, setThinking] = useState(false);
  return (
    <ModelPicker
      models={RATED}
      value={model}
      onChange={setModel}
      side="bottom"
      footer={footer}
      settings={
        <Group justify="space-between" wrap="nowrap" px={8} mih={32}>
          <Text size="sm">Extended thinking</Text>
          <Switch
            size="xs"
            aria-label="Extended thinking"
            checked={thinking}
            onChange={(event) => setThinking(event.currentTarget.checked)}
          />
        </Group>
      }
    />
  );
}

export function Rich() {
  return (
    <Looks>
      <RichPicker />
    </Looks>
  );
}

export function Plain() {
  return (
    <Looks>
      <Group gap={4}>
        <ModeSelector
          modes={[
            { id: 'agent', label: 'Agent' },
            { id: 'plan', label: 'Plan' },
          ]}
          defaultValue="agent"
        />
        <ModelPicker models={PLAIN} defaultValue="llama-3.3-70b" side="bottom" />
        <ModelBadge models={PLAIN} value="qwen-2.5-coder-32b" />
      </Group>
    </Looks>
  );
}

export function LongName() {
  return (
    <Looks>
      <Group wrap="nowrap" w={260} gap="xs">
        <ModelPicker models={LONG} defaultValue="long" side="bottom" />
        <Text size="xs" c="dimmed">
          260px
        </Text>
      </Group>
    </Looks>
  );
}

export function Empty() {
  return (
    <Looks>
      <ModelPicker models={[]} side="bottom" />
    </Looks>
  );
}

export const KeyboardFlow = {
  render: () => <ModelPicker models={PLAIN} defaultValue="llama-3.3-70b" side="bottom" />,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Select model: Llama 3.3 70B' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const option = await page.findByRole('option', { name: 'Llama 3.3 70B' });
    await waitFor(() => expect(option).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Select model: Qwen 2.5 Coder 32B' })).toHaveFocus()
    );
  },
};
