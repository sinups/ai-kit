import React, { useState } from 'react';
import { Button, Stack } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import type { TrailCommit } from './commit-trail';
import { CommitTrail } from './CommitTrail';
import {
  COMMIT_TRAIL_FIXTURE,
  COMMIT_TRAIL_NOW,
  COMMIT_TRAIL_PENDING,
  COMMIT_TRAIL_REFS,
} from './fixtures';

export default { title: 'Diff/CommitTrail' };

const BRANCHES = ['main', 'invoice-pdf', 'tax-rates'];

function Frame({
  look,
  width,
  children,
}: {
  look: 'default' | 'modern';
  width: number;
  children: React.ReactNode;
}) {
  return (
    <AiKitProvider look={look}>
      <Stack p="lg" w={width + 48}>
        {children}
      </Stack>
    </AiKitProvider>
  );
}

function Trail({
  look = 'default',
  width = 440,
  ...props
}: { look?: 'default' | 'modern'; width?: number } & Partial<
  React.ComponentProps<typeof CommitTrail>
>) {
  return (
    <Frame look={look} width={width}>
      <CommitTrail
        commits={[COMMIT_TRAIL_PENDING, ...COMMIT_TRAIL_FIXTURE]}
        branches={BRANCHES}
        refs={COMMIT_TRAIL_REFS}
        now={COMMIT_TRAIL_NOW}
        defaultExpanded={['9b7e01c3aa52']}
        hasMore
        total={42}
        {...props}
      />
    </Frame>
  );
}

export function DefaultLook() {
  return <Trail />;
}

export function ModernLook() {
  return <Trail look="modern" />;
}

export function DefaultOpen() {
  return <Trail defaultOpen="e02c6d9f4a17" />;
}

export function ModernOpen() {
  return <Trail look="modern" defaultOpen="e02c6d9f4a17" />;
}

export function ModernOpenBranchCommit() {
  return <Trail look="modern" defaultOpen="53f1b8a2c7e0" />;
}

export function DefaultNarrow() {
  return <Trail width={312} defaultOpen="a41c7e2b9d01" />;
}

export function ModernNarrow() {
  return <Trail look="modern" width={312} defaultOpen="a41c7e2b9d01" />;
}

function States({ look }: { look: 'default' | 'modern' }) {
  return (
    <Frame look={look} width={440}>
      <CommitTrail commits={[]} branch="main" loading />
      <CommitTrail commits={[]} branch="main" />
      <CommitTrail
        commits={[]}
        branch="main"
        error="Could not load the history of main."
        onRetry={() => undefined}
      />
    </Frame>
  );
}

export function DefaultStates() {
  return <States look="default" />;
}

export function ModernStates() {
  return <States look="modern" />;
}

function LiveTrail({ look }: { look: 'default' | 'modern' }) {
  const [commits, setCommits] = useState<TrailCommit[]>([
    COMMIT_TRAIL_PENDING,
    ...COMMIT_TRAIL_FIXTURE,
  ]);
  return (
    <Frame look={look} width={440}>
      <Button
        size="xs"
        variant="default"
        onClick={() =>
          setCommits([
            { ...COMMIT_TRAIL_PENDING, pending: false, at: COMMIT_TRAIL_NOW },
            ...COMMIT_TRAIL_FIXTURE,
          ])
        }
      >
        Land
      </Button>
      <CommitTrail
        commits={commits}
        branch="main"
        refs={COMMIT_TRAIL_REFS}
        now={COMMIT_TRAIL_NOW}
      />
    </Frame>
  );
}

export function DefaultLive() {
  return <LiveTrail look="default" />;
}

export function ModernLive() {
  return <LiveTrail look="modern" />;
}
