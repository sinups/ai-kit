'use client';

import { useState, type ReactNode } from 'react';
import { Button, Text } from '@mantine/core';
import { ReviewQueue, type ReviewQueueItem, type ReviewQueueResult } from '@sinups/ai-kit';
import { previewHighlighter } from '@/app/components/landing/preview-highlighter';
import { PreviewControls } from '@/app/components/previews/frames';

const MINUTE = 60_000;

const CODER = { name: 'coder', displayName: 'Coder', color: 'blue' };
const LEGAL = { name: 'legal', displayName: 'Legal agent', color: 'orange' };
const DATA = { name: 'data', displayName: 'Data agent', color: 'grape' };
const SUPPORT = { name: 'support', displayName: 'Support agent', color: 'teal' };
const OPS = { name: 'ops', displayName: 'Ops agent', color: 'gray' };

const DELIVER_BEFORE = `  const endpoint = await getEndpoint(event.accountId);
  if (!endpoint) return;
  const body = JSON.stringify(event.payload);
  for (let i = 0; i < 3; i++) {
    const res = await post(endpoint.url, body);
    if (res.ok) return;
  }`;

const DELIVER_AFTER = `  const endpoint = await getEndpoint(event.accountId);
  // endpoint is always set for active accounts
  const body = JSON.stringify(event.payload);
  for (let i = 0; i < 10; i++) {
    const res = await post(endpoint.url, body);
    if (res.ok) return;
    await sleep(250 * 2 ** i);
  }`;

type Seed = Omit<ReviewQueueItem, 'createdAt'> & { waited: number };

const SEEDS: Seed[] = [
  {
    id: 'merge-511',
    title: 'Merge #511 – retries for webhook delivery',
    kind: 'Code change',
    agent: CODER,
    model: 'GPT-6 Sol',
    risk: 'high',
    confidence: 0.41,
    waited: 28,
    reason: 'Deliveries time out under load – I added retries with backoff. Tests pass.',
    files: [
      {
        path: 'src/webhooks/deliver.ts',
        status: 'modified',
        language: 'ts',
        startLine: 38,
        oldContent: DELIVER_BEFORE,
        newContent: DELIVER_AFTER,
      },
      {
        path: 'src/webhooks/deliver.test.ts',
        status: 'modified',
        additions: 14,
        deletions: 0,
      },
      {
        path: 'src/queue/config.ts',
        status: 'modified',
        language: 'ts',
        oldContent: 'export const workerTimeout = 60;\n',
        newContent: 'export const workerTimeout = 90;\n',
      },
    ],
    flags: [
      {
        text: 'if (!endpoint) return;',
        note: 'Removed the null check – paused accounts have no endpoint, so this now throws for them.',
        source: 'accounts.paused · 214 rows',
      },
      {
        text: 'i < 10',
        note: "Retries went from 3 to 10 with backoff – the last wait is over 2 minutes, longer than the worker's 60s timeout.",
      },
    ],
    sources: [
      { label: 'PR #511', href: 'https://github.com' },
      { label: 'CI run 1204', href: 'https://github.com' },
    ],
  },
  {
    id: 'redline-72',
    title: 'Redline §7.2 Limitation of liability',
    kind: 'Contract clause',
    agent: LEGAL,
    model: 'Opus 5.5',
    risk: 'high',
    confidence: 0.58,
    waited: 18,
    reason:
      'Northwind asked for unlimited liability. The playbook caps it at 12 months of fees, so I kept the cap and added the carve-outs they usually accept.',
    body: [
      "Each party's total liability under this Agreement is limited to the fees paid in the ",
      {
        text: '12 months',
        note: 'The playbook says 12 months; their last two deals were signed at 24.',
        source: 'Legal playbook §4',
      },
      ' before the claim, except for breaches of confidentiality, ',
      {
        text: 'gross negligence',
        note: "Not in our standard carve-outs – I added it because Northwind's redline asked for it.",
      },
      ' and indemnity obligations.',
    ],
    sources: [
      { label: 'Northwind MSA v3' },
      { label: 'Legal playbook' },
      { label: 'Deal · $240k' },
    ],
  },
  {
    id: 'split-name',
    title: 'Split customers.name into first and last name',
    kind: 'Migration',
    agent: DATA,
    risk: 'medium',
    confidence: 0.64,
    waited: 14,
    reason:
      'Billing needs the last name on invoices. Names with one word keep it as the first name.',
    files: [
      {
        path: 'db/migrations/2026_12_05_split_name.sql',
        status: 'added',
        language: 'sql',
        newContent: `ALTER TABLE customers ADD COLUMN first_name text;
ALTER TABLE customers ADD COLUMN last_name text;
UPDATE customers SET first_name = split_part(name, ' ', 1),
  last_name = nullif(substr(name, length(split_part(name, ' ', 1)) + 2), '');`,
      },
    ],
    flags: [
      {
        text: "split_part(name, ' ', 1)",
        note: 'Names like “Mary Ann Smith” get “Mary” as the first name.',
        source: '1,212 names with three words',
      },
    ],
  },
  {
    id: 'rotate-keys',
    title: 'Rotate the Stripe API keys',
    kind: 'Plan',
    agent: OPS,
    risk: 'medium',
    confidence: 0.72,
    waited: 11,
    reason: 'The current key was shared in a support ticket.',
    body: '1. Create a new restricted key in Stripe\n2. Store it in the vault as stripe/live\n3. Restart billing-worker and checkout\n4. Revoke the old key after one hour',
  },
  {
    id: 'refund-4821',
    title: 'Refund order #4821 for Maya Chen',
    kind: 'Refund',
    agent: SUPPORT,
    risk: 'medium',
    confidence: 0.62,
    waited: 9,
    reason: 'The parcel came back to the warehouse damaged.',
    body: [
      'Refund ',
      {
        text: '$129.00',
        note: 'Includes shipping – the policy refunds shipping only for our mistakes.',
      },
      ' to the original card and email Maya the confirmation.',
    ],
    sources: [{ label: 'Order #4821' }, { label: 'Ticket 88213' }],
  },
  {
    id: 'tag-billing',
    title: 'Tag 14 tickets as Billing',
    kind: 'Triage',
    agent: SUPPORT,
    risk: 'low',
    confidence: 0.97,
    waited: 6,
    body: 'Tag tickets 4410–4423 as Billing and move them to the Billing queue.',
  },
  {
    id: 'bump-stripe',
    title: 'Bump @stripe/stripe-js to 4.2.1',
    kind: 'Code change',
    agent: CODER,
    risk: 'low',
    confidence: 0.95,
    waited: 4,
    files: [
      {
        path: 'package.json',
        status: 'modified',
        language: 'json',
        oldContent: '    "@stripe/stripe-js": "4.1.0",',
        newContent: '    "@stripe/stripe-js": "4.2.1",',
      },
    ],
  },
  {
    id: 'release-notes',
    title: 'Post release notes to #announcements',
    kind: 'Slack message',
    agent: OPS,
    risk: 'low',
    confidence: 0.91,
    waited: 2,
    body: 'Release 2026.12 is out: faster webhook delivery, invoices with last names, and the new refund flow.',
  },
];

function seed(seeds: Seed[], base: number): ReviewQueueItem[] {
  return seeds.map(({ waited, ...item }) => ({ ...item, createdAt: base - waited * MINUTE }));
}

function useSeeded(seeds: Seed[]) {
  const [base] = useState(() => Date.now());
  const [items] = useState(() => seed(seeds, base));
  return items;
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-[960px] flex-col gap-3 pb-4">{children}</div>;
}

function MainPreview() {
  const items = useSeeded(SEEDS);
  return (
    <Frame>
      <ReviewQueue items={items} reviewed={24} highlighter={previewHighlighter} />
    </Frame>
  );
}

function TextPreview() {
  const items = useSeeded(SEEDS);
  return (
    <Frame>
      <ReviewQueue items={items} reviewed={24} defaultSelectedId="redline-72" />
    </Frame>
  );
}

function HighRiskPreview() {
  const items = useSeeded(SEEDS);
  return (
    <Frame>
      <ReviewQueue items={items} reviewed={24} defaultFilter="high" highlighter={previewHighlighter} />
    </Frame>
  );
}

function ReasonsPreview() {
  const items = useSeeded(SEEDS);
  return (
    <Frame>
      <Text size="sm" c="dimmed">
        Click Reject to see the reasons.
      </Text>
      <ReviewQueue
        items={items}
        reviewed={24}
        defaultSelectedId="refund-4821"
        reasons={['Wrong amount', 'Against policy', 'Needs a manager', 'Other']}
      />
    </Frame>
  );
}

function HostPreview() {
  const [base] = useState(() => Date.now());
  const [items, setItems] = useState(() => seed(SEEDS.slice(0, 5), base));
  const [log, setLog] = useState<string[]>([]);
  const record = (line: string) => setLog((lines) => [line, ...lines].slice(0, 3));
  const decide = (item: ReviewQueueItem, result: ReviewQueueResult) => {
    setItems((list) => list.filter((entry) => entry.id !== item.id));
    record(
      `${result.decision === 'approved' ? 'Approved' : 'Rejected'} ${item.title}${result.reason ? ` – ${result.reason}` : ''}${result.text ? ' (edited)' : ''}`
    );
  };
  const undo = (item: ReviewQueueItem) => {
    setItems((list) => [...list, item]);
    record(`Put back ${item.title}`);
  };
  return (
    <Frame>
      <PreviewControls>
        <Text size="xs" c="dimmed" truncate>
          {log[0] ?? 'Decisions go to your backend here'}
        </Text>
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setItems(seed(SEEDS.slice(0, 5), base));
            setLog([]);
          }}
        >
          Reset
        </Button>
      </PreviewControls>
      <ReviewQueue
        items={items}
        reviewed={12}
        total={17}
        sla={20 * MINUTE}
        highlighter={previewHighlighter}
        onDecide={decide}
        onUndo={undo}
      />
    </Frame>
  );
}

function DonePreview() {
  return (
    <Frame>
      <ReviewQueue items={[]} reviewed={32} total={32} height={360} />
    </Frame>
  );
}

function EmptyPreview() {
  return (
    <Frame>
      <ReviewQueue items={[]} height={360} />
    </Frame>
  );
}

function LoadingPreview() {
  return (
    <Frame>
      <ReviewQueue loading height={420} />
    </Frame>
  );
}

function ErrorPreview() {
  return (
    <Frame>
      <ReviewQueue error="Could not load the review queue" onRetry={() => undefined} height={240} />
    </Frame>
  );
}

const LONG: Seed[] = [
  {
    id: 'long-1',
    title:
      'Rewrite the onboarding email sequence for enterprise trials in the EMEA region with the new pricing and the security questionnaire link',
    kind: 'Email campaign for enterprise trials in EMEA',
    agent: {
      name: 'growth-agent-with-a-very-long-name',
      displayName: 'Growth agent for enterprise accounts in Europe',
    },
    model: 'Opus 5.5',
    risk: 'high',
    confidence: 0.38,
    waited: 95,
    reason:
      'Trial-to-paid conversion in EMEA dropped from 18% to 11% after the pricing change; the old sequence still quotes the previous plans.',
    body: [
      'Hi {first_name}, your trial of Acme Enterprise includes SSO, audit logs and ',
      {
        text: 'unlimited seats until 2027-01-31',
        note: 'Sales said “until the end of January”; I assumed the date.',
      },
      '. Reply to this email or book a call at https://acme.example.com/book/enterprise-onboarding-emea-team-calendar.',
    ],
  },
  ...SEEDS.slice(4).map((item) => ({ ...item, waited: item.waited + 30 })),
];

function LongPreview() {
  const items = useSeeded(LONG);
  return (
    <Frame>
      <ReviewQueue items={items} sla={45 * MINUTE} />
    </Frame>
  );
}

function NarrowPreview() {
  const items = useSeeded(SEEDS);
  return (
    <div className="mx-auto w-full max-w-[360px] pb-4">
      <ReviewQueue items={items} reviewed={24} />
    </div>
  );
}

export function renderNewReviewQueuePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ReviewQueue':
      return <MainPreview />;
    case 'ReviewQueue/text':
      return <TextPreview />;
    case 'ReviewQueue/high-risk':
      return <HighRiskPreview />;
    case 'ReviewQueue/reasons':
      return <ReasonsPreview />;
    case 'ReviewQueue/host':
      return <HostPreview />;
    case 'ReviewQueue/done':
      return <DonePreview />;
    case 'ReviewQueue/empty':
      return <EmptyPreview />;
    case 'ReviewQueue/loading':
      return <LoadingPreview />;
    case 'ReviewQueue/error':
      return <ErrorPreview />;
    case 'ReviewQueue/long':
      return <LongPreview />;
    case 'ReviewQueue/narrow':
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
