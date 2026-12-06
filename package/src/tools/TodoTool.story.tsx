import React from 'react';
import { expect, userEvent, within } from '@storybook/test';
import { Group, Stack } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import { TodoTool, type TodoItem } from './TodoTool';

export default { title: 'Tools/TodoTool' };

const todos: TodoItem[] = [
  { content: 'Read the brief and foundation files', status: 'completed' },
  {
    content: 'Port tool cards to Mantine',
    status: 'in_progress',
    activeForm: 'Porting tool cards',
  },
  { content: 'Write stories and tests', status: 'pending' },
  { content: 'Run lint, format and typecheck', status: 'pending' },
];

export function Usage() {
  return (
    <Stack p={40} maw={420} gap={32}>
      <TodoTool
        part={{ type: 'tool-TodoWrite', toolCallId: 't1', state: 'input-streaming', input: {} }}
        chatStatus="streaming"
      />
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 't2',
          state: 'input-available',
          input: { todos },
        }}
        chatStatus="streaming"
      />
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 't3',
          state: 'output-available',
          input: { todos },
          output: { oldTodos: todos.map((t) => ({ ...t, status: 'pending' })), newTodos: todos },
        }}
        chatStatus="ready"
      />
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 't4',
          state: 'input-available',
          input: { todos: [] },
          output: { oldTodos: todos },
        }}
        chatStatus="ready"
      />
    </Stack>
  );
}

const TEAM_TODOS: TodoItem[] = [
  {
    id: 'brief',
    content: 'Read the brief',
    status: 'completed',
    owner: { name: 'lead', color: 'blue' },
  },
  {
    id: 'api',
    content: 'Add the discounts API',
    status: 'in_progress',
    owner: { name: 'backend', color: 'teal' },
  },
  {
    id: 'ui',
    content: 'Discount field in the invoice form',
    status: 'in_progress',
    owner: { name: 'ui', color: 'grape' },
  },
  { id: 'tests', content: 'Integration tests', status: 'pending', blockedBy: ['api', 'ui'] },
  { id: 'docs', content: 'Update API docs', status: 'pending', blockedBy: ['api'] },
  { id: 'deploy', content: 'Deploy preview', status: 'pending', blockedBy: ['tests'] },
  { id: 'lint', content: 'Fix lint warnings', status: 'completed' },
];

export function TeamWithLimit() {
  return (
    <Stack p={40} maw={420} gap={32}>
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 'team',
          state: 'input-available',
          input: { todos: TEAM_TODOS },
        }}
      />
      <TodoTool
        maxVisible={3}
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 'team-limited',
          state: 'input-available',
          input: { todos: TEAM_TODOS },
        }}
      />
    </Stack>
  );
}

export const MaxVisibleFlow = {
  render: () => (
    <Stack p={40} maw={420}>
      <TodoTool
        maxVisible={3}
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 'team-flow',
          state: 'input-available',
          input: { todos: TEAM_TODOS },
        }}
      />
    </Stack>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+2 pending, 2 completed')).toBeInTheDocument();
    await expect(canvas.queryByText('Read the brief')).not.toBeInTheDocument();
    await expect(
      canvas.getByText('Blocked by Add the discounts API, Discount field in the invoice form')
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Show all' }));
    await expect(canvas.getByText('Read the brief')).toBeInTheDocument();
    await expect(canvas.getByText('Fix lint warnings')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Show less' }));
    await expect(canvas.queryByText('Read the brief')).not.toBeInTheDocument();
  },
};

export function TitleAndStates() {
  return (
    <Stack p={40} maw={420} gap={32}>
      <TodoTool
        title="Port the kit"
        chatStatus="streaming"
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 'titled',
          state: 'input-available',
          input: { todos },
        }}
      />
      <TodoTool
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 'failed',
          state: 'output-error',
          input: { todos },
          errorText: 'Could not write the to-do file: it is locked by another session',
        }}
      />
      <TodoTool
        chatStatus="ready"
        part={{
          type: 'tool-TodoWrite',
          toolCallId: 'interrupted',
          state: 'input-available',
          input: { todos },
        }}
      />
    </Stack>
  );
}

const trail: TodoItem[] = [
  { id: 'read', content: 'Read the bug report', status: 'completed', durationMs: 8000 },
  { id: 'repro', content: 'Reproduce the crash', status: 'completed', durationMs: 34000 },
  {
    id: 'patch',
    content: 'Patch the checkout form',
    status: 'in_progress',
    activeForm: 'Editing',
    durationMs: 24000,
    substeps: [
      { id: 'found', content: 'Found the empty-cart case', meta: 'cart.ts:142' },
      { id: 'guard', content: 'Added a guard and 2 tests', meta: '+18 −3' },
      { id: 'suite', content: 'Running the test suite', status: 'in_progress', meta: '182/214' },
    ],
  },
  {
    id: 'note',
    content: 'Write the release note',
    description: 'Changelog entry and a line in the PR',
    status: 'pending',
  },
  { id: 'pr', content: 'Open a pull request', status: 'pending', needsApproval: true },
];

function Glyph({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-label={label}>
      <circle cx="8" cy="8" r="6" fill="currentColor" />
    </svg>
  );
}

function TrailCard() {
  return (
    <TodoTool
      title="Fix the checkout crash"
      agent={{ name: 'Claude Code', icon: <Glyph label="agent" /> }}
      renderIcon={(todo) => (todo.id === 'note' ? null : <Glyph label={todo.content} />)}
      chatStatus="streaming"
      part={{
        type: 'tool-TodoWrite',
        toolCallId: 'trail',
        state: 'input-available',
        input: { todos: trail },
      }}
    />
  );
}

export function TrailInBothLooks() {
  return (
    <Group p={24} gap={32} align="flex-start">
      {(['default', 'modern'] as const).map((look) => (
        <AiKitProvider key={look} look={look}>
          <Stack w={360} data-look={look}>
            <TrailCard />
          </Stack>
        </AiKitProvider>
      ))}
    </Group>
  );
}

export function ExistingInBothLooks() {
  return (
    <Group p={24} gap={32} align="flex-start">
      {(['default', 'modern'] as const).map((look) => (
        <AiKitProvider key={look} look={look}>
          <Stack w={360} data-look={look}>
            <TodoTool
              title="Port the kit"
              part={{
                type: 'tool-TodoWrite',
                toolCallId: 'existing',
                state: 'input-available',
                input: { todos },
              }}
            />
          </Stack>
        </AiKitProvider>
      ))}
    </Group>
  );
}
