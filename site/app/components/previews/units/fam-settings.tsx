'use client';

import { useState, type ReactNode } from 'react';
import { Stack } from '@mantine/core';
import {
  CommandsHelp,
  MemoryFileDetail,
  OutputStylePicker,
  StatusPanel,
  type CommandHelpItem,
  type MemoryFile,
  type OutputStyle,
} from '@sinups/ai-kit';
import { NarrowFrame, WideFrame, noop, wait } from '@/app/components/previews/frames';

const NOW = Date.parse('2026-09-17T12:00:00Z');

const COMMANDS: CommandHelpItem[] = [
  { name: 'init', description: 'Create an AGENTS.md with project instructions' },
  { name: 'clear', description: 'Start a new conversation', shortcut: 'mod+L' },
  { name: 'rewind', description: 'Return to an earlier message' },
];

const FILE: MemoryFile = {
  id: 'project',
  scope: 'project',
  path: 'AGENTS.md',
  updatedAt: '2026-09-17T11:48:00Z',
  content: '# ai-kit\n\nUse **yarn**, not npm, in this repository.',
};

const OUTPUT_STYLES: OutputStyle[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'Concise answers focused on getting the task done',
    example: 'Fixed the retry in client.ts.',
  },
  {
    id: 'explanatory',
    name: 'Explanatory',
    description: 'Explains the choices and trade-offs behind each change',
    example: 'I added the retry in the client because the session store is shared…',
  },
  {
    id: 'learning',
    name: 'Learning',
    description: 'Leaves small parts for you to implement, with hints',
    example: 'TODO(you): handle the 401 case — hint: it should not retry.',
  },
];

function OutputStylePickerDisabled() {
  return (
    <div className="p-4">
      <OutputStylePicker
        styles={OUTPUT_STYLES}
        value="explanatory"
        onChange={noop}
        label="Output style"
        description="Applies from the next session"
        disabled
      />
    </div>
  );
}

function CommandsHelpStates() {
  return (
    <Stack className="w-full p-3">
      <CommandsHelp commands={COMMANDS} onCommandSelect={noop} />
    </Stack>
  );
}

function CommandsHelpEmpty() {
  return (
    <Stack className="w-full p-3">
      <CommandsHelp
        commands={[]}
        labels={{
          noResults: 'No commands yet',
          noResultsDescription: 'Connect a server to add some',
        }}
      />
    </Stack>
  );
}

function MemoryFileDetailStates() {
  const [editing, setEditing] = useState(true);
  return (
    <MemoryFileDetail
      file={FILE}
      editing={editing}
      now={NOW}
      onEdit={() => setEditing(true)}
      onCancelEdit={() => setEditing(false)}
      onSave={async () => {
        await wait(500);
        throw new Error('AGENTS.md is read-only on this machine');
      }}
      onSaved={() => setEditing(false)}
    />
  );
}

function MemoryFileDetailEmpty() {
  return (
    <MemoryFileDetail
      file={{
        ...FILE,
        id: 'empty',
        scope: 'agent',
        agentName: 'test-runner',
        path: '.agent/memory/agents/test-runner.md',
        content: '',
      }}
      now={NOW}
      onOpenLocation={noop}
    />
  );
}

function StatusPanelStates() {
  return (
    <Stack className="w-full p-3">
      <StatusPanel
        version="2.1.4"
        model="Qwen 2.5 Coder 32B"
        mcpServers={[]}
        memoryFiles={[]}
        actions={[
          {
            label: 'Run doctor',
            onClick: async () => {
              await wait(600);
              throw new Error('Doctor could not reach the MCP registry');
            },
          },
        ]}
      />
    </Stack>
  );
}

export function renderFamSettingsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'CommandsHelp/states':
      return (
        <NarrowFrame>
          <CommandsHelpStates />
        </NarrowFrame>
      );
    case 'CommandsHelp/empty':
      return (
        <NarrowFrame>
          <CommandsHelpEmpty />
        </NarrowFrame>
      );
    case 'MemoryFileDetail/states':
      return (
        <NarrowFrame>
          <MemoryFileDetailStates />
        </NarrowFrame>
      );
    case 'MemoryFileDetail/empty':
      return (
        <NarrowFrame>
          <MemoryFileDetailEmpty />
        </NarrowFrame>
      );
    case 'StatusPanel/states':
      return (
        <NarrowFrame>
          <StatusPanelStates />
        </NarrowFrame>
      );
    case 'OutputStylePicker/disabled':
      return (
        <WideFrame>
          <OutputStylePickerDisabled />
        </WideFrame>
      );
    default:
      return undefined;
  }
}
