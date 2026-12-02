import React, { useState } from 'react';
import { Box, Button, Stack, Text } from '@mantine/core';
import { expect, userEvent, within } from '@storybook/test';
import { SetupGuide, type SetupGuideGroup } from './SetupGuide';

export default { title: 'Onboarding/SetupGuide' };

const GROUPS: SetupGuideGroup[] = [
  {
    id: 'tools',
    title: 'Connect your tools',
    tasks: [
      { id: 'mcp', label: 'Add an MCP server', done: true },
      { id: 'key', label: 'Add an API key' },
    ],
  },
  {
    id: 'agent',
    title: 'Create your first agent',
    tasks: [
      { id: 'name', label: 'Name the agent' },
      { id: 'prompt', label: 'Write the instructions' },
      { id: 'run', label: 'Run a test conversation' },
    ],
  },
  {
    id: 'team',
    title: 'Invite your team',
    tasks: [{ id: 'invite', label: 'Send an invite' }],
  },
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
  const [closed, setClosed] = useState(false);
  return (
    <Frame>
      <Stack gap="sm" align="flex-start">
        {closed ? (
          <Button variant="default" size="xs" onClick={() => setClosed(false)}>
            Show the guide
          </Button>
        ) : (
          <SetupGuide
            groups={GROUPS}
            done={done}
            onChange={setDone}
            onEdit={() => {}}
            onClose={() => setClosed(true)}
          />
        )}
        <Text size="xs" c="dimmed">
          Done: {done.join(', ') || 'nothing'}
        </Text>
      </Stack>
    </Frame>
  );
}

export function Minimized() {
  return (
    <Frame>
      <SetupGuide groups={GROUPS} defaultMinimized onClose={() => {}} />
    </Frame>
  );
}

export function Finished() {
  return (
    <Frame>
      <SetupGuide
        groups={GROUPS}
        defaultDone={['mcp', 'key', 'name', 'prompt', 'run', 'invite']}
        defaultOpened={['team']}
      />
    </Frame>
  );
}

export function Localized() {
  return (
    <Frame>
      <SetupGuide
        groups={[
          {
            id: 'tools',
            title: 'Подключите инструменты',
            tasks: [
              { id: 'mcp', label: 'Добавьте MCP-сервер', done: true },
              { id: 'key', label: 'Добавьте ключ API' },
            ],
          },
          {
            id: 'agent',
            title: 'Создайте первого агента',
            tasks: [{ id: 'name', label: 'Дайте агенту имя' }],
          },
        ]}
        labels={{
          title: 'Настройка',
          edit: 'Изменить',
          minimize: 'Свернуть',
          expand: 'Развернуть',
          close: 'Закрыть',
          progress: 'Готово {done} из {total}',
        }}
        onEdit={() => {}}
        onClose={() => {}}
      />
    </Frame>
  );
}

export const TickFlow = {
  parameters: { visual: { skip: true } },
  render: () => <Usage />,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Add an API key' }));
    await expect(canvas.getByText('Done: mcp, key')).toBeInTheDocument();
  },
};
