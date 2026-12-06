import React from 'react';
import { Stack } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import type { AgentLoopStep } from './agent-loop';
import { AgentLoop } from './AgentLoop';

export default { title: 'Agents/AgentLoop' };

const STEPS: AgentLoopStep[] = [
  { id: 'plan', label: 'Plan', status: 'done', summary: 'Split the coupon feature', tokens: 15000 },
  {
    id: 'build',
    label: 'Build',
    status: 'running',
    summary: 'Writing the coupon field',
    tokens: 35000,
  },
  { id: 'qa', label: 'QA' },
  { id: 'review', label: 'Review' },
  { id: 'security', label: 'Security' },
];

const ARTIFACTS = [
  { id: 'mobile', title: 'Checkout · 375px', caption: 'Pending · QA' },
  { id: 'desktop', title: 'Checkout · 1440px', caption: 'Pending · QA', href: '#desktop' },
  { id: 'coupon', title: 'Coupon applied', caption: 'Pending · QA' },
  { id: 'log', title: 'Build log', caption: 'Pending · Build', onClick: () => {} },
  { id: 'scan', title: 'Security scan', caption: 'Pending · Security' },
];

export function Artifacts() {
  return (
    <Stack p={40} gap={40} maw={980}>
      {(['default', 'modern'] as const).map((look) => (
        <AiKitProvider key={look} look={look}>
          <AgentLoop
            title="Dev loop"
            subtitle="shop · feat/coupons"
            steps={STEPS}
            loops={[{ from: 'qa', to: 'build', count: 0, label: 'checks failed' }]}
            artifacts={ARTIFACTS}
          />
        </AiKitProvider>
      ))}
    </Stack>
  );
}
