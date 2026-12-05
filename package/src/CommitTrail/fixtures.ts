import type { CommitAuthor, TrailCommit } from './commit-trail';

const MINUTE = 60_000;

export const COMMIT_TRAIL_NOW = Date.parse('2026-12-05T12:00:00Z');

const ago = (minutes: number) => COMMIT_TRAIL_NOW - minutes * MINUTE;

export const CLAUDE: CommitAuthor = { name: 'Claude', agent: true, color: 'orange' };
export const MARA: CommitAuthor = { name: 'Mara Lind' };
export const TOMAS: CommitAuthor = { name: 'Tomás Reyes' };
export const KAI: CommitAuthor = { name: 'Kai Brandt' };
export const YUKI: CommitAuthor = { name: 'Yuki Sato' };

export const COMMIT_TRAIL_PENDING: TrailCommit = {
  id: '0e8f2ad41b7c',
  message: 'Retry failed webhooks in `queue.ts`',
  author: CLAUDE,
  kind: 'fix',
  pending: true,
  files: 3,
  additions: 72,
  deletions: 11,
  body: 'Up to five tries, 2s to 32s apart with a little jitter, then the event goes to the dead-letter queue.',
};

export const COMMIT_TRAIL_FIXTURE: TrailCommit[] = [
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
    commits: [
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
    ],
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
    commits: [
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
    ],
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
];

export const COMMIT_TRAIL_REFS: Record<string, string> = {
  'queue.ts': 'src/webhooks/queue.ts',
  'package.json': 'package.json',
  'invoice-pdf': '3 commits, merged by Tomás Reyes',
  'proration.ts': 'src/billing/proration.ts',
  'routes.ts': 'src/invoices/routes.ts',
  'tax-rates': '2 commits, merged by Yuki Sato',
};
