import React, { useState } from 'react';
import { Button, Group, Stack, Text } from '@mantine/core';
import { AiKitProvider } from '../../theme/AiKitProvider';
import { STATUS_MARK_STATUSES, StatusMark, type StatusMarkStatus } from './StatusMark';

export default { title: 'Primitives/StatusMark' };

const WORDS: Record<StatusMarkStatus, string> = {
  running: '12s',
  waiting: 'Needs approval',
  queued: 'Queued',
  success: '2m 3s',
  error: 'Failed',
  cancelled: 'Cancelled',
  declined: 'Declined',
};

function Sample() {
  return (
    <Stack gap="md" p="md">
      <Group gap="lg">
        {STATUS_MARK_STATUSES.map((status) => (
          <StatusMark key={status} status={status} />
        ))}
      </Group>
      <Group gap="lg">
        {STATUS_MARK_STATUSES.map((status) => (
          <StatusMark key={status} status={status} size={12} />
        ))}
      </Group>
      <Group gap="lg">
        {STATUS_MARK_STATUSES.map((status) => (
          <StatusMark key={status} status={status} label={WORDS[status]} />
        ))}
      </Group>
    </Stack>
  );
}

export function Usage() {
  return <Sample />;
}

export function Looks() {
  return (
    <Stack gap="lg" p="xl">
      <AiKitProvider look="default">
        <div data-testid="look-default">
          <Sample />
        </div>
      </AiKitProvider>
      <AiKitProvider look="modern">
        <div data-testid="look-modern">
          <Sample />
        </div>
      </AiKitProvider>
    </Stack>
  );
}

const FLOW: StatusMarkStatus[] = ['queued', 'running', 'success', 'error', 'cancelled', 'waiting'];

export function Change() {
  const [index, setIndex] = useState(0);
  const status = FLOW[index % FLOW.length];
  return (
    <AiKitProvider look="modern">
      <Group gap="md" p="xl">
        <Button size="xs" variant="default" onClick={() => setIndex((value) => value + 1)}>
          Next status
        </Button>
        <StatusMark status={status} label={WORDS[status]} />
        <Text size="xs" c="dimmed">
          {status}
        </Text>
      </Group>
    </AiKitProvider>
  );
}
