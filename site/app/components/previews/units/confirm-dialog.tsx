'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActionIcon, Box, Button, Code, Divider, Group, Paper, Stack, Text } from '@mantine/core';
import { IconArrowRight, IconRefresh, IconTrash } from '@tabler/icons-react';
import { AgentAvatar, ConfirmDialog, type ConfirmDialogProps } from '@sinups/ai-kit';
import { heights } from '@/app/data/units/confirm-dialog';
import { wait } from '../frames';

const INLINE_MODAL = {
  withinPortal: false,
  lockScroll: false,
  trapFocus: false,
  returnFocus: false,
  closeOnEscape: false,
  yOffset: 16,
  xOffset: 16,
  zIndex: 1,
  styles: { content: { maxHeight: '100%' } },
};

const PANEL_PADDING_BLOCK = '90px';

function frameHeight(previewId: string) {
  return `calc(${heights[previewId] ?? heights['confirm-dialog']} - ${PANEL_PADDING_BLOCK})`;
}

const LONG_PATH =
  '.agent/sessions/2026-12-04T10-22-31Z-export-of-the-billing-migration-review-final.jsonl';

type AutoRun = 'pending' | 'error';

type InlineConfirmProps = Omit<
  ConfirmDialogProps,
  'opened' | 'onClose' | 'onConfirm' | 'modalProps'
> & {
  previewId: string;
  onConfirm: () => void | Promise<void>;
  trigger: string;
  danger?: boolean;
  done: string;
  autoRun?: AutoRun;
};

function useAutoRun(autoRun: AutoRun | undefined) {
  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!autoRun) return;
    let frame = 0;
    let attempts = 0;
    const run = () => {
      const buttons =
        frameRef.current?.querySelectorAll<HTMLButtonElement>('[role="dialog"] button');
      const confirm = buttons?.[buttons.length - 1];
      if (!confirm) {
        attempts += 1;
        if (attempts < 30) frame = window.requestAnimationFrame(run);
        return;
      }
      confirm.click();
    };
    frame = window.requestAnimationFrame(run);
    return () => window.cancelAnimationFrame(frame);
  }, [autoRun]);
  return frameRef;
}

function InlineConfirm({
  previewId,
  trigger,
  danger = false,
  done,
  autoRun,
  onConfirm,
  ...props
}: InlineConfirmProps) {
  const [opened, setOpened] = useState(true);
  const [result, setResult] = useState('');
  const frameRef = useAutoRun(autoRun);
  return (
    <div
      ref={frameRef}
      className="relative w-full overflow-hidden [transform:translateZ(0)]"
      style={{ height: frameHeight(previewId) }}
    >
      <Stack align="center" justify="center" gap="xs" className="h-full">
        <Button
          color={danger ? 'red' : undefined}
          variant={danger ? 'light' : 'default'}
          leftSection={danger ? <IconTrash size={14} /> : <IconArrowRight size={14} />}
          onClick={() => {
            setResult('');
            setOpened(true);
          }}
        >
          {trigger}
        </Button>
        {result && <Text size="sm">{result}</Text>}
      </Stack>
      <ConfirmDialog
        {...props}
        danger={danger}
        opened={opened}
        onClose={() => setOpened(false)}
        onConfirm={async () => {
          await onConfirm();
          setResult(done);
        }}
        modalProps={INLINE_MODAL}
      />
    </div>
  );
}

const RULE_MESSAGE = (
  <>
    <Code>Bash(npm run test:*)</Code> will be removed from the project settings.
  </>
);

const AGENTS = [
  {
    name: 'Release notes writer',
    detail: 'Sums up merged pull requests every Monday',
    color: 'blue',
  },
  { name: 'Triage agent', detail: 'Labels new issues and asks for missing steps', color: 'violet' },
];

function AgentsBehind() {
  const [opened, setOpened] = useState(true);
  const [target, setTarget] = useState(AGENTS[0].name);
  const [result, setResult] = useState('');
  return (
    <div
      className="relative mx-auto w-full max-w-[560px] overflow-hidden rounded-xl [transform:translateZ(0)]"
      style={{ height: frameHeight('ConfirmDialog') }}
    >
      <Paper withBorder h="100%">
        <Group gap={6} px="md" mih="2.5rem">
          <Text size="xs" fw={500} c="dimmed" tt="uppercase">
            Agents
          </Text>
          <Text size="xs" c="dimmed">
            {AGENTS.length}
          </Text>
        </Group>
        <Divider />
        {AGENTS.map((agent) => (
          <Group key={agent.name} wrap="nowrap" gap="sm" px="md" py="sm">
            <AgentAvatar agent={agent} size={28} />
            <Box miw={0} flex={1}>
              <Text size="sm" fw={500} truncate>
                {agent.name}
              </Text>
              <Text size="xs" c="dimmed" truncate>
                {agent.detail}
              </Text>
            </Box>
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={`Restart ${agent.name}`}
              onClick={() => {
                setTarget(agent.name);
                setResult('');
                setOpened(true);
              }}
            >
              <IconRefresh size={16} />
            </ActionIcon>
          </Group>
        ))}
        {result && (
          <Text size="xs" c="dimmed" px="md" role="status">
            {result}
          </Text>
        )}
      </Paper>
      <ConfirmDialog
        opened={opened}
        onClose={() => setOpened(false)}
        title={`Restart ${target}?`}
        message="Its current run stops and starts again from the last checkpoint."
        labels={{ confirm: 'Restart' }}
        onConfirm={async () => {
          await wait(600);
          setResult(`${target} restarted`);
        }}
        modalProps={INLINE_MODAL}
      />
    </div>
  );
}

function DestructivePreview({ previewId }: { previewId: string }) {
  return (
    <InlineConfirm
      previewId={previewId}
      trigger="Delete rule"
      done="Deleted"
      danger
      title="Delete rule"
      message={RULE_MESSAGE}
      labels={{ confirm: 'Delete' }}
      onConfirm={() => wait(600)}
    />
  );
}

export function renderConfirmDialogPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ConfirmDialog':
      return <AgentsBehind />;
    case 'ConfirmDialog/basic':
      return <DestructivePreview previewId={previewId} />;
    case 'ConfirmDialog/neutral':
      return (
        <InlineConfirm
          previewId={previewId}
          trigger="Move rule"
          done="Moved to user settings"
          title="Move rule to user settings"
          message="The rule will apply in every project on this machine."
          labels={{ confirm: 'Move' }}
          onConfirm={() => wait(600)}
        />
      );
    case 'ConfirmDialog/pending':
      return (
        <InlineConfirm
          previewId={previewId}
          trigger="Delete rule"
          done="Deleted"
          danger
          autoRun="pending"
          title="Delete rule"
          message={RULE_MESSAGE}
          labels={{ confirm: 'Delete' }}
          onConfirm={() => new Promise<void>(() => {})}
        />
      );
    case 'ConfirmDialog/rejected':
      return (
        <InlineConfirm
          previewId={previewId}
          trigger="Delete rule"
          done="Deleted"
          danger
          autoRun="error"
          title="Delete rule"
          message={RULE_MESSAGE}
          labels={{ confirm: 'Delete' }}
          onConfirm={async () => {
            await wait(600);
            throw new Error('.agent/settings.json is read-only');
          }}
        />
      );
    case 'ConfirmDialog/title-only':
      return (
        <InlineConfirm
          previewId={previewId}
          trigger="Clear conversation"
          done="Cleared"
          danger
          title="Clear this conversation?"
          labels={{ confirm: 'Clear' }}
          onConfirm={() => wait(600)}
        />
      );
    case 'ConfirmDialog/long':
      return (
        <InlineConfirm
          previewId={previewId}
          trigger="Delete session export"
          done="Deleted"
          danger
          autoRun="error"
          title="Delete the export of the billing migration review session and every attachment in it"
          message={
            <>
              <Code>{LONG_PATH}</Code> and 14 attachments will be removed from the workspace. Agents
              that still read this file will fail on their next run.
            </>
          }
          labels={{ confirm: 'Delete export' }}
          onConfirm={async () => {
            await wait(600);
            throw new Error(`EACCES: permission denied, unlink '${LONG_PATH}'`);
          }}
        />
      );
    default:
      return undefined;
  }
}
