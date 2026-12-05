import React, { useState } from 'react';
import { Box, Button, Stack } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import { DecisionInbox } from './DecisionInbox';
import type { DecisionInboxAnswer, DecisionInboxItem } from './decision-inbox';

export default {
  title: 'Approvals/DecisionInbox',
  args: { look: 'default', width: 520 },
  argTypes: {
    look: { control: 'inline-radio', options: ['default', 'modern'] },
    width: { control: 'number' },
  },
};

type StoryArgs = { look: 'default' | 'modern'; width: number };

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
    id: 'long-3',
    title:
      'Archive the 1,284 trial workspaces that have been idle for more than ninety days and email their owners?',
    primary: 'Archive and email',
    secondary: 'Archive quietly',
    collapsed: true,
  },
];

function Frame({ look, width, children }: StoryArgs & { children: React.ReactNode }) {
  return (
    <AiKitProvider look={look}>
      <Box p="xl" maw={width} style={{ boxSizing: 'content-box' }} data-frame>
        {children}
      </Box>
    </AiKitProvider>
  );
}

function Resettable({
  items,
  keepAnswered,
}: {
  items: DecisionInboxItem[];
  keepAnswered?: boolean;
}) {
  const [round, setRound] = useState(0);
  return (
    <Stack gap="sm">
      <DecisionInbox key={round} items={items} keepAnswered={keepAnswered} />
      <Button size="xs" variant="subtle" w="fit-content" onClick={() => setRound((n) => n + 1)}>
        Reset
      </Button>
    </Stack>
  );
}

export const Usage = (args: StoryArgs) => (
  <Frame {...args}>
    <Resettable items={DECISIONS} />
  </Frame>
);

export const Folded = (args: StoryArgs) => (
  <Frame {...args}>
    <Resettable items={FOLDED} />
  </Frame>
);

export const Keep = (args: StoryArgs) => (
  <Frame {...args}>
    <Resettable items={DECISIONS} keepAnswered />
  </Frame>
);

export const Long = (args: StoryArgs) => (
  <Frame {...args}>
    <Resettable items={LONG} />
  </Frame>
);

function ServerInbox() {
  const [items, setItems] = useState<DecisionInboxItem[]>(() =>
    DECISIONS.map((item) => ({ ...item, answer: null }))
  );
  const [failNext, setFailNext] = useState(true);
  const decide = async (id: string, answer: DecisionInboxAnswer) => {
    await new Promise((done) => window.setTimeout(done, 700));
    if (failNext) {
      setFailNext(false);
      throw new Error('offline');
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, answer } : item)));
  };
  return <DecisionInbox items={items} onDecide={decide} />;
}

export const Server = (args: StoryArgs) => (
  <Frame {...args}>
    <ServerInbox />
  </Frame>
);

export const Empty = (args: StoryArgs) => (
  <Frame {...args}>
    <DecisionInbox items={[]} />
  </Frame>
);

export const Loading = (args: StoryArgs) => (
  <Frame {...args}>
    <DecisionInbox loading />
  </Frame>
);

export const Failed = (args: StoryArgs) => (
  <Frame {...args}>
    <DecisionInbox error="Could not load the decisions" onRetry={() => {}} />
  </Frame>
);
