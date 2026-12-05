'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@mantine/core';
import { DecisionInbox, type DecisionInboxAnswer, type DecisionInboxItem } from '@sinups/ai-kit';
import { PreviewControls, wait } from '@/app/components/previews/frames';

const DECISIONS: DecisionInboxItem[] = [
  {
    id: 'rollout',
    title: 'Roll out the new onboarding to everyone?',
    detail: 'Test won with +8% activation · 2 weeks of data',
    primary: 'Roll out',
    secondary: 'Keep testing',
  },
  {
    id: 'renewal',
    title: 'Renew Figma for the design team?',
    detail: '12 seats · $1,800 per year · renews in 5 days',
    primary: 'Renew',
    secondary: 'Change seats',
  },
];

const FOLDED: DecisionInboxItem[] = [
  ...DECISIONS,
  {
    id: 'refund',
    title: 'Refund the duplicate charge for Acme Corp?',
    detail: 'Charged twice on Nov 30 · $480 · customer wrote in twice',
    primary: 'Refund',
    secondary: 'Ask finance',
    collapsed: true,
  },
  {
    id: 'merge',
    title: 'Merge the pricing page redesign into main?',
    detail: 'All checks passed · 2 approvals · touches 14 files',
    primary: 'Merge',
    secondary: 'Hold',
    collapsed: true,
  },
];

const LONG: DecisionInboxItem[] = [
  {
    id: 'long-1',
    title:
      'Move every enterprise customer on the legacy annual plan to monthly billing with proration from the first of next month?',
    detail:
      '312 customers · invoices change after the next billing run · discounts negotiated by hand stay as they are',
    primary: 'Move all 312 customers to monthly billing',
    secondary: 'Only the ones who asked for it',
  },
  {
    id: 'long-2',
    title:
      'Send the quarterly-business-review-deck-for-acme-corporation-final-v7.pdf to the whole account team?',
    detail: 'Last edited 2h ago by the research agent',
    primary: 'Send',
    secondary: 'Review first',
  },
  {
    id: 'long-3',
    title:
      'Archive the 1,284 trial workspaces that have been idle for more than ninety days and email their owners?',
    primary: 'Archive and email',
    secondary: 'Archive quietly',
    collapsed: true,
  },
];

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="flex w-full flex-col pb-4">
      <div
        className={
          narrow
            ? 'mx-auto flex w-full max-w-[360px] flex-col gap-3'
            : 'mx-auto flex w-full max-w-[520px] flex-col gap-3'
        }
      >
        {children}
      </div>
    </div>
  );
}

function Resettable({
  items,
  narrow = false,
  keepAnswered = false,
}: {
  items: DecisionInboxItem[];
  narrow?: boolean;
  keepAnswered?: boolean;
}) {
  const [round, setRound] = useState(0);
  return (
    <Frame narrow={narrow}>
      <PreviewControls>
        <Button size="xs" variant="default" onClick={() => setRound((value) => value + 1)}>
          Reset
        </Button>
      </PreviewControls>
      <DecisionInbox key={round} items={items} keepAnswered={keepAnswered} />
    </Frame>
  );
}

function ServerPreview() {
  const [items, setItems] = useState<DecisionInboxItem[]>(() =>
    DECISIONS.map((item) => ({ ...item, answer: null }))
  );
  const [failNext, setFailNext] = useState(true);
  const decide = async (id: string, answer: DecisionInboxAnswer) => {
    await wait(700);
    if (failNext) {
      setFailNext(false);
      throw new Error('offline');
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, answer } : item)));
  };
  const reset = () => {
    setItems(DECISIONS.map((item) => ({ ...item, answer: null })));
    setFailNext(true);
  };
  return (
    <Frame>
      <PreviewControls>
        <Button size="xs" variant="default" onClick={reset}>
          Reset
        </Button>
      </PreviewControls>
      <DecisionInbox items={items} onDecide={decide} />
    </Frame>
  );
}

function ErrorPreview() {
  const [attempt, setAttempt] = useState(0);
  return (
    <Frame>
      <DecisionInbox
        error={`Could not load the decisions${attempt ? ` (attempt ${attempt + 1})` : ''}`}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    </Frame>
  );
}

export function renderNewDecisionsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'DecisionInbox':
      return <Resettable items={DECISIONS} />;
    case 'DecisionInbox/folded':
      return <Resettable items={FOLDED} />;
    case 'DecisionInbox/server':
      return <ServerPreview />;
    case 'DecisionInbox/keep':
      return <Resettable items={DECISIONS} keepAnswered />;
    case 'DecisionInbox/empty':
      return (
        <Frame>
          <DecisionInbox items={[]} />
        </Frame>
      );
    case 'DecisionInbox/loading':
      return (
        <Frame>
          <DecisionInbox loading />
        </Frame>
      );
    case 'DecisionInbox/error':
      return <ErrorPreview />;
    case 'DecisionInbox/long':
      return <Resettable items={LONG} />;
    case 'DecisionInbox/narrow':
      return <Resettable items={FOLDED} narrow />;
    default:
      return undefined;
  }
}
