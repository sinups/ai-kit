'use client';

import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  Badge,
  Box,
  Divider,
  Group,
  Paper,
  ScrollArea,
  SegmentedControl,
  Stack,
  Switch,
  Text,
} from '@mantine/core';
import {
  CommandsHelp,
  formatMemoryUpdatedAt,
  MEMORY_SCOPE_LABELS,
  MEMORY_SCOPE_ORDER,
  MemoryFileDetail,
  MemoryPanel,
  OutputStylePicker,
  StatusPanel,
  type CommandHelpItem,
  type MemoryFile,
  type MemoryScope,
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

const MEMORY_FILES: MemoryFile[] = [
  {
    id: 'user',
    scope: 'user',
    path: '~/.agent/AGENTS.md',
    updatedAt: '2026-09-15T09:30:00Z',
    content: '# Preferences\n\n- Keep answers short\n- Prefer small pull requests with one change each',
  },
  {
    id: 'project',
    scope: 'project',
    path: 'AGENTS.md',
    updatedAt: '2026-09-17T11:48:00Z',
    content:
      '# upload-service\n\nUse **yarn**, not npm.\n\n## Checks\n\n- `yarn jest <path>` for a single module\n- `yarn tsc --noEmit` before a pull request',
  },
  {
    id: 'project-docs',
    scope: 'project',
    path: 'docs/AGENTS.md',
    updatedAt: '2026-09-16T15:05:00Z',
    content: '# Docs\n\nWrite headings in sentence case.',
  },
  {
    id: 'local',
    scope: 'local',
    path: 'AGENTS.local.md',
    updatedAt: '2026-09-17T08:12:00Z',
    content: 'The local database runs on port 5433.',
  },
  {
    id: 'agent-reviewer',
    scope: 'agent',
    agentName: 'code-reviewer',
    path: '.agent/memory/agents/code-reviewer.md',
    updatedAt: '2026-09-16T18:40:00Z',
    content: '# Review notes\n\n- `any` is accepted only in test fixtures',
  },
];


function MemoryPanelStates() {
  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
      <NarrowFrame height={300}>
        <MemoryPanel files={[]} loading style={{ height: '100%' }} />
      </NarrowFrame>
      <NarrowFrame height={300}>
        <MemoryPanel
          files={[]}
          error="Could not read ~/.agent/AGENTS.md: permission denied"
          onRetry={noop}
          onCreate={noop}
          style={{ height: '100%' }}
        />
      </NarrowFrame>
      <NarrowFrame height={300}>
        <MemoryPanel files={[]} onCreate={noop} style={{ height: '100%' }} />
      </NarrowFrame>
    </div>
  );
}

function MemoryPanelCard() {
  const [files, setFiles] = useState(MEMORY_FILES);
  const [enabled, setEnabled] = useState(true);
  const [scope, setScope] = useState<'all' | MemoryScope>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const shown = scope === 'all' ? files : files.filter((file) => file.scope === scope);
  const latest = files.reduce<string | undefined>(
    (last, file) => (file.updatedAt && (!last || file.updatedAt > last) ? file.updatedAt : last),
    undefined
  );
  const count = (value: 'all' | MemoryScope) =>
    value === 'all' ? files.length : files.filter((file) => file.scope === value).length;
  return (
    <Paper variant="card" w={440} maw="100%" mx="auto" className="overflow-hidden">
      <Stack gap="sm" px="md" pt="md" pb="sm">
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Group gap={8} wrap="nowrap">
            <Text component="h2" size="md" fw={500}>
              Memory
            </Text>
            <Badge variant="light" color="gray" size="sm" circle>
              {files.length}
            </Badge>
          </Group>
          <Switch
            label="Use memory"
            labelPosition="left"
            checked={enabled}
            onChange={(event) => setEnabled(event.currentTarget.checked)}
          />
        </Group>
        {!enabled && (
          <Text size="xs" c="dimmed">
            The agent will not read or save memory in new chats
          </Text>
        )}
        <ScrollArea type="never" scrollbars="x">
          <SegmentedControl
            size="xs"
            value={scope}
            onChange={(value) => {
              setScope(value as 'all' | MemoryScope);
              setSelectedId(null);
            }}
            data={[
              { value: 'all', label: `All ${count('all')}` },
              ...MEMORY_SCOPE_ORDER.map((value) => ({
                value,
                label: `${MEMORY_SCOPE_LABELS[value]} ${count(value)}`,
              })),
            ]}
          />
        </ScrollArea>
      </Stack>
      <Divider />
      <Box h={410}>
        <MemoryPanel
          files={shown}
          now={NOW}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          onSave={async (file, content) => {
            await wait(600);
            setFiles((items) => items.map((item) => (item.id === file.id ? { ...item, content } : item)));
          }}
          onOpenLocation={noop}
          onCreate={noop}
          style={{ height: '100%' }}
        />
      </Box>
      <Divider />
      <Text size="xs" c="dimmed" px="md" py={12}>
        <Text span inherit c="var(--mantine-color-text)" fw={500}>
          {files.length}
        </Text>{' '}
        files · updated {formatMemoryUpdatedAt(latest, NOW, 'en')}
      </Text>
    </Paper>
  );
}

type Fact = NonNullable<ComponentProps<typeof MemoryPanel>['facts']>[number];

const FACTS: Fact[] = [
  {
    id: 'short-answers',
    text: 'Likes short answers first, details only when asked',
    source: 'You added',
    createdAt: '2026-09-02T12:00:00Z',
    category: 'Preferences',
    paused: true,
  },
  {
    id: 'inter',
    text: 'Designs with Inter and a 4px spacing grid',
    source: 'From Figma',
    createdAt: '2026-09-07T12:00:00Z',
    category: 'Preferences',
  },
  {
    id: 'role',
    text: 'Product designer and front-end developer at a small studio',
    source: 'From chat',
    createdAt: '2026-08-28T12:00:00Z',
    category: 'Work',
  },
  {
    id: 'stack',
    text: 'Ships with React, Vite and Tailwind; deploys on Vercel',
    source: 'From chat',
    createdAt: '2026-09-03T12:00:00Z',
    category: 'Work',
  },
  {
    id: 'typescript',
    text: 'Prefers TypeScript examples over plain JavaScript',
    source: 'From chat',
    createdAt: '2026-09-10T12:00:00Z',
    category: 'Work',
  },
  {
    id: 'lumen',
    text: 'Lumen is a booking site for yoga studios, launching in spring',
    source: 'From chat',
    createdAt: '2026-09-12T12:00:00Z',
    category: 'Projects',
  },
];

function MemoryFactsCard() {
  const [facts, setFacts] = useState(FACTS);
  const [enabled, setEnabled] = useState(true);
  const replace = (id: string, patch: Partial<Fact>) =>
    setFacts((items) => items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  return (
    <Paper variant="card" w={400} maw="100%" mx="auto" className="overflow-hidden">
      <Group justify="space-between" wrap="nowrap" gap="sm" px="md" pt="md" pb="xs">
        <Group gap={8} wrap="nowrap">
          <Text component="h2" size="md" fw={500}>
            Memory
          </Text>
          <Badge variant="light" color="gray" size="sm" circle>
            {facts.length}
          </Badge>
        </Group>
        <Switch
          label="Use memory"
          labelPosition="left"
          checked={enabled}
          onChange={(event) => setEnabled(event.currentTarget.checked)}
        />
      </Group>
      <Box h={500}>
        <MemoryPanel
          files={[]}
          facts={facts}
          now={NOW}
          style={{ height: '100%' }}
          onAddFact={async (text) => {
            await wait(400);
            setFacts((items) => [
              ...items,
              { id: `fact-${items.length + 1}-${text.length}`, text, source: 'You added', createdAt: new Date(NOW).toISOString() },
            ]);
          }}
          onEditFact={async (fact, text) => {
            await wait(400);
            replace(fact.id, { text });
          }}
          onForgetFact={(fact) => setFacts((items) => items.filter((item) => item.id !== fact.id))}
          onRestoreFact={(fact) =>
            setFacts((items) => {
              const at = FACTS.findIndex((item) => item.id === fact.id);
              const next = items.filter((item) => item.id !== fact.id);
              next.splice(at < 0 ? next.length : Math.min(at, next.length), 0, fact);
              return next;
            })
          }
          onPauseFact={(fact, paused) => replace(fact.id, { paused })}
        />
      </Box>
    </Paper>
  );
}

export function renderFamSettingsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'MemoryPanel':
    case 'MemoryPanel/card':
      return <MemoryPanelCard />;
    case 'MemoryPanel/states':
      return <MemoryPanelStates />;
    case 'MemoryPanel/facts':
      return <MemoryFactsCard />;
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
