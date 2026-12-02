import React, { useState } from 'react';
import { Box, Stack, Text } from '@mantine/core';
import { IconBrandGithub, IconBrandSlack, IconKey, IconPlug } from '@tabler/icons-react';
import { expect, userEvent, within } from '@storybook/test';
import { ProgressTracker, type ProgressTrackerStep } from './ProgressTracker';

export default { title: 'Onboarding/ProgressTracker' };

const STEPS: ProgressTrackerStep[] = [
  { id: 'mcp', label: 'Add an MCP server', done: true, icon: <IconPlug size={16} /> },
  { id: 'key', label: 'Add an API key', icon: <IconKey size={16} /> },
  { id: 'repo', label: 'Connect a repository', icon: <IconBrandGithub size={16} /> },
  { id: 'slack', label: 'Send results to a channel', icon: <IconBrandSlack size={16} /> },
];

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <Box maw={420} p="xl">
      {children}
    </Box>
  );
}

export function Usage() {
  const [done, setDone] = useState<string[]>(['mcp']);
  return (
    <Frame>
      <Stack gap="sm" align="flex-start">
        <ProgressTracker steps={STEPS} done={done} onChange={(next) => setDone(next)} />
        <Text size="xs" c="dimmed">
          Done: {done.join(', ') || 'nothing'}
        </Text>
      </Stack>
    </Frame>
  );
}

export const AutoPlay = {
  parameters: { visual: { skip: true } },
  render: () => (
    <Frame>
      <ProgressTracker steps={STEPS} autoPlay />
    </Frame>
  ),
};

export function Localized() {
  return (
    <Frame>
      <ProgressTracker
        steps={[
          { id: 'mcp', label: 'Добавьте MCP-сервер', done: true },
          { id: 'key', label: 'Добавьте ключ API' },
          { id: 'agent', label: 'Создайте первого агента' },
        ]}
        labels={{ title: 'Первые шаги', progress: 'Готово {done} из {total}' }}
        locale="ru-RU"
      />
    </Frame>
  );
}

export const TickFlow = {
  parameters: { visual: { skip: true } },
  render: () => <Usage />,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Add an API key' }));
    await expect(canvas.getByText('Done: mcp, key')).toBeInTheDocument();
  },
};
