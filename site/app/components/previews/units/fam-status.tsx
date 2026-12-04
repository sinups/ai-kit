'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button, Group, Stack, Text } from '@mantine/core';
import {
  ContextEventRow,
  HookActivity,
  TextShimmer,
  type HookActivityStatus,
} from '@sinups/ai-kit';
import { NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const DIAGNOSTICS = [
  "TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'",
  "TS7006: Parameter 'attempt' implicitly has an 'any' type",
];

function ContextDiagnosticsPreview() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap={2}>
        <ContextEventRow
          kind="diagnostics"
          label="src/upload/retry.ts"
          detail="2 errors"
          items={DIAGNOSTICS}
          defaultExpanded
        />
        <ContextEventRow
          kind="file"
          label="packages/upload-queue/src/internal/persistence/indexed-db-store.ts"
          detail="412 lines"
        />
      </Stack>
    </NarrowFrame>
  );
}

const GUARD = [{ name: './hooks/guard-paths.sh', durationMs: 35 }];

function HookActivityLivePreview() {
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState<HookActivityStatus>('running');

  useEffect(() => {
    const id = window.setTimeout(() => setStatus('blocked'), 1600);
    return () => window.clearTimeout(id);
  }, [run]);

  return (
    <Stack gap="md" className="w-full">
      <PreviewControls justify="flex-start">
        <Button
          size="compact-sm"
          variant="default"
          onClick={() => {
            setStatus('running');
            setRun((value) => value + 1);
          }}
          disabled={status === 'running'}
        >
          Run the hook again
        </Button>
      </PreviewControls>
      <NarrowFrame className="p-3">
        <HookActivity
          key={run}
          event="PreToolUse"
          status={status}
          reason={
            status === 'blocked'
              ? 'Writes outside the workspace are not allowed: /etc/hosts'
              : undefined
          }
          hooks={GUARD}
        />
      </NarrowFrame>
    </Stack>
  );
}

export function renderFamStatusPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ContextEventRow/diagnostics':
      return <ContextDiagnosticsPreview />;
    case 'HookActivity/live':
      return <HookActivityLivePreview />;
    case 'TextShimmer/inline':
      return (
        <Group gap={8}>
          <Text size="sm" c="dimmed">
            Status
          </Text>
          <Text size="sm" span>
            <TextShimmer as="span" duration={1.4}>
              Syncing metadata
            </TextShimmer>
          </Text>
        </Group>
      );
    case 'TextShimmer/delayed':
      return (
        <Text size="sm">
          <TextShimmer as="span" duration={2.2} delay={0.6}>
            Calculating risk score
          </TextShimmer>
        </Text>
      );
    case 'TextShimmer/fast':
      return (
        <Text size="sm">
          <TextShimmer as="span" duration={0.9}>
            Rapid sync
          </TextShimmer>
        </Text>
      );
    default:
      return undefined;
  }
}
