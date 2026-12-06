'use client';

import { useState, type ReactNode } from 'react';
import { Avatar, Button, Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import {
  IconBrandGithub,
  IconBriefcase,
  IconDatabase,
  IconMail,
  IconSparkles,
} from '@tabler/icons-react';
import { ToolApprovalCard, type ToolApprovalCardDecision } from '@sinups/ai-kit';
import { NarrowFrame, noop, wait } from '@/app/components/previews/frames';

const JOBS = {
  tool: { name: 'Find jobs' },
  server: { name: 'Jobs board', icon: <IconBriefcase size={14} /> },
  params: {
    action: 'smart_search',
    org_uid: '1106955086989844481',
    params: { limit: 10, mode: 'best_match' },
  },
};

const PULL_REQUEST = {
  tool: { name: 'Create pull request' },
  server: { name: 'GitHub', icon: <IconBrandGithub size={14} /> },
  params: {
    repository: 'acme/web',
    base: 'main',
    head: 'fix/flaky-checkout',
    title: 'Fix the flaky checkout test and retry the payment webhook on a timeout',
    body: 'The checkout test waited for a fixed 200 ms. It now waits for the order to reach the paid state, and the webhook is retried three times with a growing pause.',
    reviewers: ['mia', 'jonas', 'sara'],
    labels: ['bug', 'checkout', 'payments'],
    assignees: ['alex'],
    milestone: 'December',
    draft: false,
    auto_merge: true,
    squash: true,
    delete_branch: true,
    required_checks: 214,
  },
};

const OUTCOMES: Record<ToolApprovalCardDecision, string> = {
  declined: 'onDecline was called',
  once: 'onAllowOnce was called',
  always: 'onAlwaysAllow was called',
};

function AskAgain({ note, onReset }: { note: string; onReset: () => void }) {
  return (
    <Group gap="sm" mih={28}>
      <Text size="xs" c="dimmed">
        {note}
      </Text>
      <Button size="compact-xs" variant="default" onClick={onReset}>
        Ask again
      </Button>
    </Group>
  );
}

const CAMPAIGN_PARAMS = [
  { path: 'subject', label: 'Subject', value: "What's new in October" },
  { path: 'send_at', label: 'Send', value: 'Today, 9:00 AM' },
];

const RECIPIENTS = (
  <Group gap="xs" wrap="nowrap">
    <Avatar.Group spacing="xs">
      {['Mia', 'Jonas', 'Sara', 'Alex'].map((name) => (
        <Avatar key={name} name={name} size="sm" color="initials" alt="">
          {name[0]}
        </Avatar>
      ))}
    </Avatar.Group>
    <Text size="sm" truncate>
      Mia, Jonas, Sara, Alex{' '}
      <Text span size="sm" c="dimmed">
        +38 more
      </Text>
    </Text>
  </Group>
);

function InChatPreview() {
  const [run, setRun] = useState(0);
  const [answer, setAnswer] = useState<ToolApprovalCardDecision | null>(null);
  const reset = () => {
    setAnswer(null);
    setRun((value) => value + 1);
  };
  return (
    <Stack gap="sm" w="100%" maw={420} mx="auto">
      <Group gap="sm" wrap="nowrap" align="center">
        <ThemeIcon radius="xl" size="md" variant="default" aria-hidden>
          <IconSparkles size={14} />
        </ThemeIcon>
        <Paper radius="xl" px="md" py={6} bg="var(--ae-bg-secondary)">
          <Text size="sm">I drafted the October newsletter. Ready to send?</Text>
        </Paper>
      </Group>
      <ToolApprovalCard
        key={run}
        tool={{ name: 'Send campaign email', icon: <IconMail size={14} /> }}
        title="Send campaign email"
        subtitle="October product update · Newsletter"
        risk="medium"
        description={RECIPIENTS}
        params={CAMPAIGN_PARAMS}
        alwaysAllowControl="checkbox"
        labels={{ decline: 'Deny', allowOnce: 'Approve' }}
        onDecline={() => setAnswer('declined')}
        onAllowOnce={() => setAnswer('once')}
        onAlwaysAllow={() => setAnswer('always')}
      />
      {answer && <AskAgain note={OUTCOMES[answer]} onReset={reset} />}
    </Stack>
  );
}

function RequestPreview() {
  const [run, setRun] = useState(0);
  const [answer, setAnswer] = useState<ToolApprovalCardDecision | null>(null);
  const reset = () => {
    setAnswer(null);
    setRun((value) => value + 1);
  };
  return (
    <Stack gap="sm" w="100%">
      <ToolApprovalCard
        key={run}
        {...JOBS}
        onDecline={() => setAnswer('declined')}
        onAllowOnce={() => setAnswer('once')}
        onAlwaysAllow={() => setAnswer('always')}
      />
      {answer && <AskAgain note={OUTCOMES[answer]} onReset={reset} />}
    </Stack>
  );
}

function FoldedPreview() {
  return (
    <Stack gap="md" w="100%">
      <ToolApprovalCard
        {...JOBS}
        defaultExpanded={false}
        shortcuts={false}
        onDecline={noop}
        onAllowOnce={noop}
        onAlwaysAllow={noop}
      />
      <ToolApprovalCard
        tool={{ name: 'Read the clock' }}
        shortcuts={false}
        onDecline={noop}
        onAllowOnce={noop}
      />
    </Stack>
  );
}

function AnsweredPreview() {
  return (
    <Stack gap="md" w="100%">
      <ToolApprovalCard {...JOBS} decision="once" onDecline={noop} onAllowOnce={noop} />
      <ToolApprovalCard {...JOBS} decision="declined" onDecline={noop} onAllowOnce={noop} />
      <ToolApprovalCard
        {...JOBS}
        decision="always"
        resolved="card"
        onDecline={noop}
        onAllowOnce={noop}
        onAlwaysAllow={noop}
      />
    </Stack>
  );
}

function WaitingPreview() {
  const [run, setRun] = useState(0);
  const [note, setNote] = useState('');
  const reset = () => {
    setNote('');
    setRun((value) => value + 1);
  };
  return (
    <Stack gap="sm" w="100%">
      <ToolApprovalCard
        key={run}
        {...JOBS}
        shortcuts={false}
        onDecline={() => setNote('Declined at once')}
        onAllowOnce={async () => {
          await wait(1600);
          setNote('The host saved the answer after 1.6 s');
        }}
        onAlwaysAllow={async () => {
          await wait(1200);
          setNote('The rule could not be saved, the buttons are back');
          throw new Error('offline');
        }}
      />
      {note && <AskAgain note={note} onReset={reset} />}
    </Stack>
  );
}

function RiskPreview() {
  return (
    <ToolApprovalCard
      tool={{ name: 'Run query', icon: <IconDatabase size={14} /> }}
      params={{ statement: 'delete from sessions where expires_at < now()', rows: 18240 }}
      risk="high"
      shortcuts={false}
      labels={{ agent: 'Aria' }}
      onDecline={noop}
      onAllowOnce={noop}
    >
      <Text size="xs" c="dimmed" mt="xs">
        Asked because the rule allows writes of up to 100 rows
      </Text>
    </ToolApprovalCard>
  );
}

function LongPreview() {
  return (
    <ToolApprovalCard
      {...PULL_REQUEST}
      risk="medium"
      shortcuts={false}
      onDecline={noop}
      onAllowOnce={noop}
      onAlwaysAllow={noop}
    />
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame className="border-0 bg-transparent">
      <ToolApprovalCard
        {...PULL_REQUEST}
        defaultExpanded={false}
        shortcuts={false}
        onDecline={noop}
        onAllowOnce={noop}
        onAlwaysAllow={noop}
      />
    </NarrowFrame>
  );
}

export function renderToolApprovalPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ToolApprovalCard':
      return <InChatPreview />;
    case 'ToolApprovalCard/basic':
      return <RequestPreview />;
    case 'ToolApprovalCard/folded':
      return <FoldedPreview />;
    case 'ToolApprovalCard/answered':
      return <AnsweredPreview />;
    case 'ToolApprovalCard/waiting':
      return <WaitingPreview />;
    case 'ToolApprovalCard/risk':
      return <RiskPreview />;
    case 'ToolApprovalCard/long':
      return <LongPreview />;
    case 'ToolApprovalCard/narrow':
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
