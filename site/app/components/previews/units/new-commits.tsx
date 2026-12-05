'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Stack } from '@mantine/core';
import { CommitTrail, type CommitAuthor, type TrailCommit } from '@sinups/ai-kit';
import { ClientOnly, NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const MINUTE = 60_000;

const CLAUDE: CommitAuthor = { name: 'Claude', agent: true, color: 'orange' };
const MARA: CommitAuthor = { name: 'Mara Lind' };
const TOMAS: CommitAuthor = { name: 'Tomás Reyes' };
const KAI: CommitAuthor = { name: 'Kai Brandt' };
const YUKI: CommitAuthor = { name: 'Yuki Sato' };

const REFS: Record<string, string> = {
  'queue.ts': 'src/webhooks/queue.ts',
  'invoice-pdf': '3 commits, merged by Tomás Reyes',
  'tax-rates': '2 commits, merged by Yuki Sato',
  'proration.ts': 'src/billing/proration.ts',
  'routes.ts': 'src/invoices/routes.ts',
  'pdf.ts': 'src/invoices/pdf.ts',
};

function useStartTime() {
  const [now] = useState(() => Date.now());
  return now;
}

function invoiceCommits(now: number): TrailCommit[] {
  const ago = (minutes: number) => now - minutes * MINUTE;
  return [
    {
      id: 'd7a90c4e11f8',
      message: 'Render line items as a PDF table',
      author: CLAUDE,
      at: ago(41),
      kind: 'feat',
      files: 4,
      additions: 286,
      deletions: 22,
      body: 'Columns size to the longest amount; long descriptions wrap inside their cell.',
    },
    {
      id: '53f1b8a2c7e0',
      message: 'Embed fonts in invoice exports',
      author: TOMAS,
      coAuthor: CLAUDE,
      at: ago(43),
      files: 3,
      additions: 98,
      deletions: 31,
    },
    {
      id: '2c81e4d90b3a',
      message: 'Add the PDF route in `routes.ts`',
      author: TOMAS,
      at: ago(46),
      files: 2,
      additions: 41,
      deletions: 0,
    },
  ];
}

function taxCommits(now: number): TrailCommit[] {
  const ago = (minutes: number) => now - minutes * MINUTE;
  return [
    {
      id: '1f9d3a6c52e8',
      message: 'Cache tax rates per region',
      author: CLAUDE,
      at: ago(51),
      kind: 'perf',
      files: 3,
      additions: 121,
      deletions: 17,
    },
    {
      id: 'c3a5e91b7d40',
      message: 'Look up VAT by billing address',
      author: YUKI,
      at: ago(56),
      kind: 'feat',
      files: 4,
      additions: 164,
      deletions: 8,
    },
  ];
}

function mainCommits(now: number): TrailCommit[] {
  const ago = (minutes: number) => now - minutes * MINUTE;
  return [
    {
      id: 'a41c7e2b9d01',
      message: 'Bump version in `package.json`',
      author: MARA,
      at: ago(26),
      kind: 'release',
      tag: 'v3.1.0',
      files: 2,
      additions: 14,
      deletions: 3,
      body: 'Bumps the version and closes the 3.1 milestone.',
    },
    {
      id: '9b7e01c3aa52',
      message: 'Merge `invoice-pdf` into `main`',
      author: TOMAS,
      at: ago(38),
      commits: invoiceCommits(now),
    },
    {
      id: 'e02c6d9f4a17',
      message: 'Fix rounding in `proration.ts`',
      author: KAI,
      at: ago(44),
      kind: 'fix',
      files: 2,
      additions: 18,
      deletions: 9,
      body: 'Prorations now round half to even, so a mid-month upgrade never charges a cent too much.',
    },
    {
      id: '7c2d4be08f19',
      message: 'Merge `tax-rates` into `main`',
      author: YUKI,
      at: ago(48),
      commits: taxCommits(now),
    },
    {
      id: '4be7a10c93d5',
      message: 'Document the webhook retry policy',
      author: MARA,
      coAuthor: CLAUDE,
      at: ago(70),
      kind: 'docs',
      files: 1,
      additions: 36,
      deletions: 4,
    },
    {
      id: '8d1f6c2e7a30',
      message: 'Split billing tests by plan',
      author: KAI,
      at: ago(95),
      kind: 'test',
      files: 6,
      additions: 212,
      deletions: 140,
    },
  ];
}

function commitsOf(branch: string, now: number): TrailCommit[] {
  if (branch === 'invoice-pdf') return invoiceCommits(now);
  if (branch === 'tax-rates') return taxCommits(now);
  return mainCommits(now);
}

const BRANCHES = ['main', 'invoice-pdf', 'tax-rates'];

function MainPreview() {
  const now = useStartTime();
  const [branch, setBranch] = useState('main');
  return (
    <div className="mx-auto max-w-[460px]">
      <CommitTrail
        commits={commitsOf(branch, now)}
        branches={BRANCHES}
        branch={branch}
        onBranchChange={setBranch}
        refs={REFS}
        defaultExpanded={['9b7e01c3aa52']}
      />
    </div>
  );
}

const LIVE_MESSAGES = [
  { message: 'Retry failed webhooks in `queue.ts`', kind: 'fix', files: 3, additions: 72, deletions: 11 },
  { message: 'Stream invoice PDFs from `pdf.ts`', kind: 'perf', files: 2, additions: 48, deletions: 30 },
  { message: 'Explain retries in the webhook docs', kind: 'docs', files: 1, additions: 22, deletions: 2 },
];

function LivePreview() {
  const now = useStartTime();
  const [commits, setCommits] = useState<TrailCommit[]>(() => mainCommits(now).slice(0, 4));
  const [running, setRunning] = useState(false);
  const step = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const commit = () => {
    const next = LIVE_MESSAGES[step.current % LIVE_MESSAGES.length];
    const id = `live${step.current}${Date.now().toString(16)}`;
    step.current += 1;
    setRunning(true);
    setCommits((current) =>
      [{ id, author: CLAUDE, pending: true, ...next }, ...current].slice(0, 5)
    );
    timer.current = window.setTimeout(() => {
      setCommits((current) =>
        current.map((item) => (item.id === id ? { ...item, pending: false, at: Date.now() } : item))
      );
      setRunning(false);
    }, 2400);
  };

  return (
    <>
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" disabled={running} onClick={commit}>
          Agent commits
        </Button>
        <Button
          size="xs"
          variant="subtle"
          onClick={() => {
            window.clearTimeout(timer.current);
            step.current = 0;
            setRunning(false);
            setCommits(mainCommits(Date.now()).slice(0, 4));
          }}
        >
          Reset
        </Button>
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <div className="mx-auto max-w-[460px]">
          <CommitTrail commits={commits} branch="main" refs={REFS} />
        </div>
      </div>
    </>
  );
}

function BranchesPreview() {
  const now = useStartTime();
  const [branch, setBranch] = useState('invoice-pdf');
  return (
    <div className="mx-auto max-w-[460px]">
      <CommitTrail
        commits={commitsOf(branch, now)}
        branches={BRANCHES}
        branch={branch}
        onBranchChange={setBranch}
        refs={REFS}
        defaultOpen="d7a90c4e11f8"
      />
    </div>
  );
}

function ScrollingPreview() {
  const now = useStartTime();
  return (
    <div className="mx-auto max-w-[460px]">
      <CommitTrail
        commits={mainCommits(now)}
        branch="main"
        refs={REFS}
        defaultExpanded={['9b7e01c3aa52', '7c2d4be08f19']}
        maxHeight={360}
        hasMore
        total={128}
      />
    </div>
  );
}

function StatesPreview() {
  return (
    <Stack gap="md" className="mx-auto max-w-[460px]">
      <CommitTrail commits={[]} branch="main" loading />
      <CommitTrail commits={[]} branch="release/3.2" />
      <CommitTrail
        commits={[]}
        branch="main"
        error="Could not load the history of main."
        onRetry={() => {}}
      />
    </Stack>
  );
}

function NarrowPreview() {
  const now = useStartTime();
  const commits: TrailCommit[] = [
    {
      id: '5e0a9c71d2b4',
      message:
        'Move the proration math out of `subscription-billing-calculations.ts` into its own module',
      author: { name: 'Ines Okoro' },
      coAuthor: CLAUDE,
      at: now - 3 * MINUTE,
      kind: 'refactor',
      files: 7,
      additions: 340,
      deletions: 296,
      body: 'No behaviour change. The new module has no imports from the request layer, so it can run in the worker as well.',
    },
    ...mainCommits(now).slice(0, 3),
  ];
  return (
    <NarrowFrame>
      <div className="p-3">
        <CommitTrail
          commits={commits}
          branch="feature/proration-module-extraction"
          refs={REFS}
          defaultOpen="5e0a9c71d2b4"
        />
      </div>
    </NarrowFrame>
  );
}

export function renderNewCommitsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'CommitTrail':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <MainPreview />
          </div>
        </ClientOnly>
      );
    case 'CommitTrail/live':
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case 'CommitTrail/branches':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <BranchesPreview />
          </div>
        </ClientOnly>
      );
    case 'CommitTrail/scrolling':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <ScrollingPreview />
          </div>
        </ClientOnly>
      );
    case 'CommitTrail/states':
      return (
        <div className="p-4 max-sm:p-3">
          <StatesPreview />
        </div>
      );
    case 'CommitTrail/narrow':
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
