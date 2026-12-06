import React, { useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from '@storybook/test';
import { Group, Paper, Stack } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import { prepareFlow } from '../_stories/flow-helpers';
import { NARROW_WIDTH, WIDE_WIDTH, WidthFrame } from '../_stories/WidthFrame';
import { MemoryNotice } from '../message-actions/MemoryNotice/MemoryNotice';
import { MEMORY_FILES_FIXTURE, MEMORY_NOW } from './fixtures';
import { MemoryPanel, type MemoryPanelProps } from './MemoryPanel';
import type { MemoryFact, MemoryFile } from './types';

export default { title: 'Settings/MemoryPanel' };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo({
  initialSelectedId = 'project',
  ...props
}: Partial<MemoryPanelProps> & { initialSelectedId?: string | null }) {
  const [files, setFiles] = useState<MemoryFile[]>(MEMORY_FILES_FIXTURE);
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  return (
    <Paper withBorder radius="md" h={640} style={{ overflow: 'hidden' }}>
      <MemoryPanel
        files={files}
        now={MEMORY_NOW}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
        onSave={async (file, content) => {
          await wait(600);
          setFiles((items) =>
            items.map((item) =>
              item.id === file.id
                ? { ...item, content, updatedAt: new Date(MEMORY_NOW).toISOString() }
                : item
            )
          );
        }}
        onOpenLocation={() => {}}
        onCreate={() => {}}
        {...props}
      />
    </Paper>
  );
}

export function Usage() {
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Demo />
    </WidthFrame>
  );
}

export function Narrow() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Demo initialSelectedId={null} />
    </WidthFrame>
  );
}

export function Wide() {
  return (
    <WidthFrame width={1200}>
      <Demo listWidth={380} />
    </WidthFrame>
  );
}

export function SaveError() {
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Demo
        onSave={async () => {
          await wait(600);
          throw new Error('AGENTS.md is read-only');
        }}
      />
    </WidthFrame>
  );
}

export function Loading() {
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Demo files={[]} loading initialSelectedId={null} />
    </WidthFrame>
  );
}

export function LoadError() {
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Demo
        files={[]}
        error="Could not read ~/.agent/AGENTS.md: permission denied"
        onRetry={() => {}}
        initialSelectedId={null}
      />
    </WidthFrame>
  );
}

export function Empty() {
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Demo files={[]} initialSelectedId={null} />
    </WidthFrame>
  );
}

export function OpenedFromNotice() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Stack gap="md">
        <MemoryNotice
          content="Use **yarn**, not npm, in this repository."
          target="AGENTS.md"
          onOpen={() => setSelectedId('project')}
        />
        <Paper withBorder radius="md" h={560} style={{ overflow: 'hidden' }}>
          <MemoryPanel
            files={MEMORY_FILES_FIXTURE}
            now={MEMORY_NOW}
            selectedId={selectedId}
            onSelectedIdChange={setSelectedId}
          />
        </Paper>
      </Stack>
    </WidthFrame>
  );
}

type MemoryFlowArgs = Required<Pick<MemoryPanelProps, 'onSave' | 'onSelectedIdChange'>>;

function MemoryFlowDemo({
  failFirstSave = false,
  ...args
}: MemoryFlowArgs & { failFirstSave?: boolean }) {
  const attempts = useRef(0);
  const [files, setFiles] = useState<MemoryFile[]>(MEMORY_FILES_FIXTURE);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <WidthFrame width={WIDE_WIDTH}>
      <Paper withBorder radius="md" h={640} style={{ overflow: 'hidden' }}>
        <MemoryPanel
          files={files}
          now={MEMORY_NOW}
          selectedId={selectedId}
          onSelectedIdChange={(id) => {
            args.onSelectedIdChange(id);
            setSelectedId(id);
          }}
          onSave={async (file, content) => {
            await args.onSave(file, content);
            await wait(150);
            attempts.current += 1;
            if (failFirstSave && attempts.current === 1) {
              throw new globalThis.Error('AGENTS.md is read-only');
            }
            setFiles((items) =>
              items.map((item) => (item.id === file.id ? { ...item, content } : item))
            );
          }}
        />
      </Paper>
    </WidthFrame>
  );
}

async function fileOption(canvasElement: HTMLElement, path: string) {
  const options = await within(canvasElement).findAllByRole('option');
  const match = options.find((option) => option.textContent?.includes(path));
  await expect(match).toBeDefined();
  return match!;
}

export const EditFlow = {
  args: { onSave: fn(), onSelectedIdChange: fn() },
  render: (args: MemoryFlowArgs) => <MemoryFlowDemo {...args} />,
  play: async ({ canvasElement, args }: { canvasElement: HTMLElement; args: MemoryFlowArgs }) => {
    prepareFlow();
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(await fileOption(canvasElement, 'AGENTS.local.md'));
    await expect(args.onSelectedIdChange).toHaveBeenCalledWith('local');
    await expect(await canvas.findByText(/Local Ollama tunnel/)).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'Edit' }));
    const editor = await canvas.findByRole('textbox', { name: 'Content' });
    await userEvent.type(editor, '{Control>}{End}{/Control}\n\nRestart the tunnel after sleep.');

    await userEvent.click(await fileOption(canvasElement, 'site/AGENTS.md'));
    const dialog = await body.findByRole('dialog', { name: 'Discard changes?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }));
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(
      (canvas.getByRole('textbox', { name: 'Content' }) as HTMLTextAreaElement).value
    ).toContain('Restart the tunnel after sleep.');

    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(args.onSave).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'local' }),
        expect.stringContaining('Restart the tunnel after sleep.')
      )
    );
    await waitFor(() =>
      expect(canvas.queryByRole('textbox', { name: 'Content' })).not.toBeInTheDocument()
    );
    await expect(canvas.getByText('Restart the tunnel after sleep.')).toBeVisible();
  },
};

export const SaveErrorFlow = {
  args: { onSave: fn(), onSelectedIdChange: fn() },
  render: (args: MemoryFlowArgs) => <MemoryFlowDemo {...args} failFirstSave />,
  play: async ({ canvasElement, args }: { canvasElement: HTMLElement; args: MemoryFlowArgs }) => {
    prepareFlow();
    const canvas = within(canvasElement);

    await userEvent.click(await fileOption(canvasElement, '.agent/memory/agents/code-reviewer'));
    await userEvent.click(await canvas.findByRole('button', { name: 'Edit' }));
    const editor = await canvas.findByRole('textbox', { name: 'Content' });
    await userEvent.clear(editor);
    await userEvent.type(editor, '# Review notes{Enter}{Enter}- Prefer early returns');

    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(await canvas.findByText('AGENTS.md is read-only')).toBeVisible();
    await expect(canvas.getByRole('textbox', { name: 'Content' })).toHaveValue(
      '# Review notes\n\n- Prefer early returns'
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(args.onSave).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(canvas.queryByRole('textbox', { name: 'Content' })).not.toBeInTheDocument()
    );
    await expect(canvas.getByText('Prefer early returns')).toBeVisible();
    await expect(canvas.queryByText('AGENTS.md is read-only')).not.toBeInTheDocument();
  },
};

const FACTS: MemoryFact[] = [
  {
    id: 'short',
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
    id: 'lumen',
    text: 'Lumen is a booking site for yoga studios',
    source: 'From chat',
    createdAt: '2025-12-12T12:00:00Z',
    category: 'Projects',
  },
];

function FactsCard() {
  const [facts, setFacts] = useState(FACTS);
  return (
    <Paper variant="card" w={400} h={520} style={{ overflow: 'hidden' }}>
      <MemoryPanel
        facts={facts}
        now={MEMORY_NOW}
        style={{ height: '100%' }}
        onAddFact={async (text) => {
          await wait(300);
          setFacts((items) => [...items, { id: `new-${items.length}`, text, source: 'You added' }]);
        }}
        onEditFact={async (fact, text) => {
          await wait(300);
          setFacts((items) =>
            items.map((item) => (item.id === fact.id ? { ...item, text } : item))
          );
        }}
        onForgetFact={(fact) => setFacts((items) => items.filter((item) => item.id !== fact.id))}
        onRestoreFact={(fact) => setFacts((items) => [...items, fact])}
        onPauseFact={(fact, paused) =>
          setFacts((items) =>
            items.map((item) => (item.id === fact.id ? { ...item, paused } : item))
          )
        }
      />
    </Paper>
  );
}

export function Facts() {
  return (
    <Group p="md" align="flex-start">
      <FactsCard />
      <AiKitProvider look="modern">
        <FactsCard />
      </AiKitProvider>
    </Group>
  );
}
