'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Stack, Text } from '@mantine/core';
import { FindingsFeed, type Finding, type FindingsAgent } from '@sinups/ai-kit';
import { ClientOnly, NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const SECOND = 1000;

const AGENTS: FindingsAgent[] = [
  {
    id: 'auditor',
    name: 'Auditor',
    color: 'orange',
    step: 'Tracing calls in Vault.withdraw',
    done: 5,
    total: 24,
  },
  {
    id: 'fuzzer',
    name: 'Fuzzer',
    color: 'gray',
    step: 'Fuzzing transfer with 10k inputs',
    done: 4,
    total: 18,
  },
  {
    id: 'prover',
    name: 'Prover',
    color: 'blue',
    step: 'Proving totalSupply invariant',
    done: 2,
    total: 12,
  },
  {
    id: 'gas',
    name: 'gas-review',
    displayName: 'Gas review',
    color: 'teal',
    step: 'Profiling storage reads',
    done: 3,
    total: 10,
  },
];

function initialFindings(now: number): Finding[] {
  return [
    {
      id: 'immutable',
      severity: 'note',
      title: 'Constant could be immutable',
      agentId: 'gas',
      path: 'contracts/Pool.sol',
      line: 12,
      at: now - 45 * SECOND,
    },
    {
      id: 'reentrancy',
      severity: 'critical',
      title: 'Reentrancy in withdraw()',
      agentId: 'auditor',
      path: 'contracts/Vault.sol',
      line: 142,
      at: now - 3 * SECOND,
    },
    {
      id: 'transfer',
      severity: 'warning',
      title: 'Return value of transfer not checked',
      agentId: 'fuzzer',
      path: 'contracts/Token.sol',
      line: 88,
      at: now - SECOND,
    },
  ];
}

const LATER: Omit<Finding, 'at'>[] = [
  {
    id: 'mint',
    severity: 'warning',
    title: 'Owner can mint without a cap',
    agentId: 'auditor',
    path: 'contracts/Token.sol',
    line: 31,
  },
  {
    id: 'loop',
    severity: 'note',
    title: 'Loop reads storage on every pass',
    agentId: 'gas',
    path: 'contracts/Pool.sol',
    line: 61,
  },
  {
    id: 'supply',
    severity: 'critical',
    title: 'totalSupply can differ from the sum of balances',
    agentId: 'prover',
    path: 'contracts/Token.sol',
    line: 204,
  },
  {
    id: 'oracle',
    severity: 'warning',
    title: 'Price used without a staleness check',
    agentId: 'fuzzer',
    path: 'contracts/Oracle.sol',
    line: 57,
  },
];

const STEPS: Record<string, string[]> = {
  auditor: ['Checking access control on mint', 'Reading upgrade paths', 'Reviewing role changes'],
  fuzzer: [
    'Replaying failed sequences',
    'Shrinking a failing case',
    'Fuzzing approve and transferFrom',
  ],
  prover: ['Bounding loop iterations', 'Proving balance conservation', 'Checking overflow bounds'],
  gas: ['Packing struct slots', 'Comparing calldata and memory', 'All checks done'],
};

function useStartTime() {
  const [now] = useState(() => Date.now());
  return now;
}

function MainPreview() {
  const now = useStartTime();
  const [findings] = useState(() => initialFindings(now));
  return <FindingsFeed agents={AGENTS} findings={findings} />;
}

function advance(agents: FindingsAgent[], tick: number): FindingsAgent[] {
  return agents.map((agent, index) => {
    if (agent.done >= agent.total) return agent;
    const done = Math.min(agent.total, agent.done + 1 + ((tick + index) % 3));
    const steps = STEPS[agent.id];
    const step = done >= agent.total ? 'All checks done' : steps[(tick + index) % steps.length];
    return { ...agent, done, step };
  });
}

function LivePreview() {
  const now = useStartTime();
  const [agents, setAgents] = useState(AGENTS);
  const [findings, setFindings] = useState(() => initialFindings(now));
  const [running, setRunning] = useState(false);
  const tick = useRef(0);
  const finished = agents.every((agent) => agent.done >= agent.total);

  useEffect(() => {
    if (!running) return;
    if (finished) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(() => {
      tick.current += 1;
      setAgents((current) => advance(current, tick.current));
      const next = LATER[tick.current - 1];
      if (next) {
        setFindings((current) => [...current, { ...next, at: Date.now() }]);
      }
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [running, finished, agents]);

  return (
    <>
      <PreviewControls justify="flex-start">
        <Button
          size="xs"
          variant="default"
          disabled={running || finished}
          onClick={() => setRunning(true)}
        >
          Run checks
        </Button>
        <Button
          size="xs"
          variant="subtle"
          onClick={() => {
            setRunning(false);
            tick.current = 0;
            setAgents(AGENTS);
            setFindings(initialFindings(Date.now()));
          }}
        >
          Reset
        </Button>
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <FindingsFeed agents={agents} findings={findings} rows={4} />
      </div>
    </>
  );
}

function FilterPreview() {
  const now = useStartTime();
  const [findings] = useState(() => [
    ...initialFindings(now),
    ...LATER.map((finding, index) => ({ ...finding, at: now - (10 + index * 20) * SECOND })),
  ]);
  const [filter, setFilter] = useState<string | null>('fuzzer');
  const [opened, setOpened] = useState<Finding | null>(null);
  return (
    <Stack gap="sm">
      <FindingsFeed
        agents={AGENTS}
        findings={findings}
        filter={filter}
        onFilterChange={setFilter}
        onOpen={setOpened}
        rows={3}
      />
      <Text size="xs" c="dimmed" aria-live="polite">
        {opened ? `Opened ${opened.path}:${opened.line}` : 'Press a finding to open it'}
      </Text>
    </Stack>
  );
}

function StatesPreview() {
  return (
    <Stack gap="md">
      <FindingsFeed agents={[]} findings={[]} loading title="Security review" />
      <FindingsFeed
        agents={AGENTS.map((agent) => ({ ...agent, done: 0, step: 'Starting' }))}
        findings={[]}
        title="Data checks"
      />
      <FindingsFeed agents={[]} findings={[]} title="Test run" />
      <FindingsFeed
        agents={[]}
        findings={[]}
        title="Code audit"
        error="Could not load the checks of this run."
        onRetry={() => {}}
      />
    </Stack>
  );
}

function NarrowPreview() {
  const now = useStartTime();
  const agents: FindingsAgent[] = [
    { ...AGENTS[0], step: 'Tracing every external call in Vault.withdraw and its callers' },
    {
      ...AGENTS[1],
      displayName: 'Property-based fuzzer with a long name',
      status: 'error',
      step: 'Stopped: the node ran out of memory',
      done: 7,
    },
    { ...AGENTS[3], done: 10, step: 'All checks done' },
  ];
  const findings: Finding[] = [
    ...initialFindings(now),
    {
      id: 'long',
      severity: 'critical',
      title: 'Unchecked delegatecall to a user-supplied address in the upgrade proxy fallback',
      agentId: 'auditor',
      path: 'contracts/upgrades/TransparentUpgradeableProxyWithAVeryLongName.sol',
      line: 1204,
      at: now - 2 * 60 * SECOND,
    },
  ];
  return (
    <NarrowFrame>
      <div className="p-3">
        <FindingsFeed
          agents={agents}
          findings={findings}
          title="Verification of the vault contracts"
        />
      </div>
    </NarrowFrame>
  );
}

export function renderNewFindingsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'FindingsFeed':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <MainPreview />
          </div>
        </ClientOnly>
      );
    case 'FindingsFeed/live':
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case 'FindingsFeed/filter':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <FilterPreview />
          </div>
        </ClientOnly>
      );
    case 'FindingsFeed/states':
      return (
        <div className="p-4 max-sm:p-3">
          <StatesPreview />
        </div>
      );
    case 'FindingsFeed/narrow':
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
