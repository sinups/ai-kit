'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@mantine/core';
import {
  ApprovalQueue,
  DiffView,
  ToolApprovalsProvider,
  type ApprovalQueueDecision,
  type ApprovalQueueItem,
  type ToolApprovals,
  type ToolPart,
} from '@sinups/ai-kit';
import { PreviewControls, wait } from '@/app/components/previews/frames';

const PRICING_BEFORE = `export const plans = {
  pro: { seat: 8, currency: "usd" },
  team: { seat: 12, currency: "usd" },
};`;

const PRICING_AFTER = `export const plans = {
  pro: { seat: 10, currency: "usd" },
  team: { seat: 15, currency: "usd", minSeats: 3 },
};`;

const RUN: ApprovalQueueItem[] = [
  {
    id: 'migrate',
    tool: { name: 'run_migration' },
    server: { name: 'Postgres' },
    title: 'Run the database migration',
    agent: 'Coder',
    reason: 'Writes to the production database',
    params: { migration: '2026_11_05_add_seat_prices', database: 'prod-eu-1', dry_run: false },
    at: '6m ago',
    decision: 'once',
  },
  {
    id: 'prices',
    tool: { name: 'Edit' },
    title: 'Change prices in pricing.ts',
    agent: 'Coder',
    reason: 'Changes what customers pay from Monday',
    params: { file: 'src/billing/pricing.ts' },
    risk: 'medium',
    at: '1m ago',
    holds: ['Deploy to production', 'Post to #launch'],
    details: <DiffView oldText={PRICING_BEFORE} newText={PRICING_AFTER} language="ts" wrapLines />,
  },
  {
    id: 'email',
    tool: { name: 'send_campaign' },
    server: { name: 'HubSpot' },
    title: 'Email 1,284 trial users',
    agent: 'Growth agent',
    reason: 'Sends to customers outside the team',
    params: {
      audience: 'Trial users',
      recipients: 1284,
      subject: 'New plans, same price for you',
    },
    risk: 'high',
    at: 'just now',
    allowAlways: false,
    holds: ['Schedule the send'],
  },
];

function useRun(initial: ApprovalQueueItem[], delay = 600) {
  const [items, setItems] = useState(initial);
  const decide = async (id: string, decision: ApprovalQueueDecision) => {
    await wait(delay);
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, decision, at: 'just now' } : item))
    );
  };
  const reset = () => setItems(initial);
  return {
    items: items.map((item) => ({ ...item, decision: item.decision ?? null })),
    decide,
    reset,
  };
}

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="flex w-full flex-col pb-4">
      <div
        className={
          narrow
            ? 'mx-auto flex w-full max-w-[360px] flex-col gap-3'
            : 'mx-auto flex w-full max-w-[640px] flex-col gap-3'
        }
      >
        {children}
      </div>
    </div>
  );
}

function RunPreview({ narrow = false }: { narrow?: boolean }) {
  const run = useRun(RUN);
  return (
    <Frame narrow={narrow}>
      {narrow && (
        <PreviewControls>
          <Button size="xs" variant="default" onClick={run.reset}>
            Reset
          </Button>
        </PreviewControls>
      )}
      <ApprovalQueue
        items={run.items}
        task="Launch the new pricing page"
        onDecide={run.decide}
        live
      />
    </Frame>
  );
}

function OnePreview() {
  const run = useRun([RUN[0], { ...RUN[2], holds: undefined }]);
  return (
    <Frame>
      <ApprovalQueue items={run.items} task="Announce the new plans" onDecide={run.decide} />
    </Frame>
  );
}

const DECIDED: ApprovalQueueItem[] = [
  RUN[0],
  { ...RUN[1], decision: 'always', at: '2m ago' },
  { ...RUN[2], decision: 'declined', at: 'just now' },
];

function DecidedPreview() {
  return (
    <Frame>
      <ApprovalQueue items={DECIDED} task="Launch the new pricing page" />
    </Frame>
  );
}

function EmptyPreview() {
  return (
    <Frame>
      <ApprovalQueue items={[]} task="Launch the new pricing page" live />
    </Frame>
  );
}

function LoadingPreview() {
  return (
    <Frame>
      <ApprovalQueue loading task="Launch the new pricing page" />
    </Frame>
  );
}

function ErrorPreview() {
  const [attempt, setAttempt] = useState(0);
  return (
    <Frame>
      <ApprovalQueue
        items={[]}
        task="Launch the new pricing page"
        error={`Could not load the approvals of this run${attempt ? ` (attempt ${attempt + 1})` : ''}`}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    </Frame>
  );
}

const PARTS: ToolPart[] = [
  {
    type: 'tool-Bash',
    toolCallId: 'call-1',
    toolName: 'Bash',
    state: 'input-available',
    input: { command: 'npm run db:migrate -- --env production' },
  },
  {
    type: 'tool-Write',
    toolCallId: 'call-2',
    toolName: 'Write',
    state: 'input-available',
    input: { file_path: 'src/billing/pricing.ts' },
  },
];

function ProviderPreview() {
  const [outcomes, setOutcomes] = useState<Record<string, ToolApprovals[string]>>({});
  const answer = (id: string, decision: 'approved' | 'rejected', scope?: string) =>
    setOutcomes((current) => ({ ...current, [id]: { outcome: { decision, scope } } }));
  const approvals: ToolApprovals = Object.fromEntries(
    PARTS.map((part) => {
      const id = part.toolCallId as string;
      return [
        id,
        {
          reason: id === 'call-1' ? 'Touches the production database' : 'Changes prices',
          requestedBy: { name: 'Coder' },
          approveOptions: [
            { value: 'once', label: 'Once' },
            { value: 'always', label: 'Always' },
          ],
          onApprove: (scope?: string) => answer(id, 'approved', scope),
          onReject: () => answer(id, 'rejected'),
          ...outcomes[id],
        },
      ];
    })
  );
  return (
    <Frame>
      <ToolApprovalsProvider approvals={approvals}>
        <ApprovalQueue parts={PARTS} task="Ship the pricing change" live />
      </ToolApprovalsProvider>
    </Frame>
  );
}

const LONG: ApprovalQueueItem[] = [
  {
    id: 'long-1',
    tool: { name: 'update_customer_subscription_billing_cycle_and_proration_settings' },
    server: { name: 'Stripe Billing (production, eu-west-1)' },
    title:
      'Move every enterprise customer on the legacy annual plan to monthly billing with proration',
    agent: 'Billing migration agent',
    reason:
      'Changes the invoices of 312 customers and cannot be undone after the next billing run on the first of the month',
    params: {
      customers: 312,
      proration: 'create_prorations',
      effective_from: '2026-12-01T00:00:00Z',
      note: 'Keep discounts that were negotiated by hand; anything over 30% goes to the finance channel first',
    },
    risk: 'high',
    holds: [
      'Regenerate December invoices',
      'Notify the account managers of every affected customer',
      'Update the revenue forecast',
      'Close the migration ticket',
    ],
    decision: null,
  },
  ...Array.from({ length: 5 }, (_, index) => ({
    id: `long-${index + 2}`,
    tool: { name: 'send_email' },
    title: `Email the account manager of region ${index + 1}`,
    agent: 'Billing migration agent',
    params: { region: index + 1 },
    holds: ['Close the migration ticket'],
    decision: null,
  })),
  ...Array.from({ length: 3 }, (_, index) => ({
    id: `done-${index}`,
    tool: { name: 'read_invoices' },
    title: `Read the invoices of batch ${index + 1} of the enterprise customers on the legacy annual plan`,
    agent: 'Billing migration agent',
    at: `${12 + index}m ago`,
    decision: 'once' as const,
  })),
];

function LongPreview() {
  return (
    <Frame>
      <ApprovalQueue
        items={LONG}
        task="Move the enterprise customers on the legacy annual plan to monthly billing"
        live
      />
    </Frame>
  );
}

export function renderNewApprovalQueuePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ApprovalQueue':
      return <RunPreview />;
    case 'ApprovalQueue/one':
      return <OnePreview />;
    case 'ApprovalQueue/decided':
      return <DecidedPreview />;
    case 'ApprovalQueue/provider':
      return <ProviderPreview />;
    case 'ApprovalQueue/empty':
      return <EmptyPreview />;
    case 'ApprovalQueue/loading':
      return <LoadingPreview />;
    case 'ApprovalQueue/error':
      return <ErrorPreview />;
    case 'ApprovalQueue/long':
      return <LongPreview />;
    case 'ApprovalQueue/narrow':
      return <RunPreview narrow />;
    default:
      return undefined;
  }
}
