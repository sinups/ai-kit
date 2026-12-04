'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, SegmentedControl } from '@mantine/core';
import {
  IconBrandGithub,
  IconBrandNotion,
  IconBrandSlack,
  IconBrandStripe,
  IconBrandVercel,
} from '@tabler/icons-react';
import { ChangeLedger, type ChangeLedgerEntry } from '@sinups/ai-kit';
import { ClientOnly, NarrowFrame, PreviewControls, wait } from '@/app/components/previews/frames';

const MINUTE = 60_000;

function launchEntries(now: number): ChangeLedgerEntry[] {
  return [
    {
      id: 'merge',
      action: 'Merged PR 482',
      target: 'Pricing page v2',
      system: 'GitHub',
      icon: <IconBrandGithub />,
      at: now - 3 * MINUTE,
      change: ['pricing-v2', 'main'],
    },
    {
      id: 'deploy',
      action: 'Deployed',
      target: 'northwind.app',
      system: 'Vercel',
      icon: <IconBrandVercel />,
      at: now - 2.5 * MINUTE,
      change: ['build 481', 'build 483 in production'],
      dependsOn: ['merge'],
    },
    {
      id: 'price',
      action: 'Changed price',
      target: 'Pro plan',
      system: 'Stripe',
      icon: <IconBrandStripe />,
      at: now - 2 * MINUTE,
      change: ['$29 / month', '$34 / month'],
    },
    {
      id: 'coupon',
      action: 'Created coupon',
      target: 'LAUNCH20',
      system: 'Stripe',
      icon: <IconBrandStripe />,
      at: now - 1.5 * MINUTE,
      detail: '20% off the first year · ends in 7 days',
    },
    {
      id: 'faq',
      action: 'Updated page',
      target: 'Pricing FAQ',
      system: 'Notion',
      icon: <IconBrandNotion />,
      at: now - MINUTE,
      change: ['3 answers', '3 answers rewritten'],
      dependsOn: ['price'],
    },
    {
      id: 'post',
      action: 'Posted in #launch',
      target: 'New pricing is live',
      system: 'Slack',
      icon: <IconBrandSlack />,
      at: now - 0.5 * MINUTE,
      detail: 'With a link to the pricing page',
      dependsOn: ['deploy'],
    },
    {
      id: 'email',
      action: 'Sent email',
      target: '3,812 customers',
      system: 'HubSpot',
      at: now - 0.2 * MINUTE,
      detail: 'New price and the code LAUNCH20',
      reversible: false,
      dependsOn: ['price', 'coupon'],
    },
  ];
}

function useStartTime() {
  const [now] = useState(() => Date.now());
  return now;
}

function MainPreview() {
  const now = useStartTime();
  const [entries] = useState(() => launchEntries(now));
  return (
    <ChangeLedger
      entries={entries}
      agent="Launch agent"
      defaultUndone={['faq']}
      onUndo={() => wait(300)}
      onRedo={() => wait(300)}
    />
  );
}

function LivePreview() {
  const now = useStartTime();
  const all = useRef(launchEntries(now));
  const [shown, setShown] = useState(() => all.current.slice(0, 3));
  const [running, setRunning] = useState(false);
  const [run, setRun] = useState(0);
  const count = shown.length;

  useEffect(() => {
    if (!running) return;
    if (count >= all.current.length) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(
      () => setShown((current) => [...current, { ...all.current[count], at: Date.now() }]),
      1400
    );
    return () => window.clearTimeout(timer);
  }, [running, count]);

  return (
    <>
      <PreviewControls justify="flex-start">
        <Button
          size="xs"
          variant="default"
          disabled={running || count >= all.current.length}
          onClick={() => setRunning(true)}
        >
          Launch agent
        </Button>
        <Button
          size="xs"
          variant="subtle"
          onClick={() => {
            setRunning(false);
            setShown(all.current.slice(0, 3));
            setRun((value) => value + 1);
          }}
        >
          Reset
        </Button>
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <ChangeLedger
          key={run}
          entries={shown}
          agent="Launch agent"
          onUndo={() => wait(300)}
          onRedo={() => wait(300)}
        />
      </div>
    </>
  );
}

function ChainPreview() {
  const now = useStartTime();
  const [entries] = useState(() => launchEntries(now));
  const [pointAt, setPointAt] = useState('merge');
  return (
    <>
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          aria-label="Undo to preview"
          value={pointAt}
          onChange={setPointAt}
          data={[
            { value: 'merge', label: 'Merged PR' },
            { value: 'price', label: 'Changed price' },
            { value: 'coupon', label: 'Created coupon' },
          ]}
        />
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <ChangeLedger
          entries={entries}
          agent="Launch agent"
          pointAt={pointAt}
          onUndo={() => wait(300)}
          onRedo={() => wait(300)}
        />
      </div>
    </>
  );
}

function ControlledPreview() {
  const now = useStartTime();
  const [entries] = useState(() => launchEntries(now).slice(2, 7));
  const [undone, setUndone] = useState<string[]>(['coupon']);
  return (
    <div className="p-4 max-sm:p-3">
      <ChangeLedger
        entries={entries}
        title="Pricing launch"
        undone={undone}
        onUndo={async (ids) => {
          await wait(700);
          if (ids.includes('post')) {
            throw new Error('Slack did not answer. The message is still posted, try again.');
          }
          setUndone((current) => [...new Set([...current, ...ids])]);
        }}
        onRedo={async (ids) => {
          await wait(700);
          setUndone((current) => current.filter((id) => !ids.includes(id)));
        }}
      />
    </div>
  );
}

function StatesPreview() {
  const [state, setState] = useState('loading');
  return (
    <>
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          aria-label="State"
          value={state}
          onChange={setState}
          data={[
            { value: 'loading', label: 'Loading' },
            { value: 'empty', label: 'Empty' },
            { value: 'error', label: 'Error' },
          ]}
        />
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <ChangeLedger
          entries={[]}
          agent="Launch agent"
          loading={state === 'loading'}
          error={state === 'error' ? 'Could not load the changes of this run.' : undefined}
          onRetry={() => setState('loading')}
        />
      </div>
    </>
  );
}

function NarrowPreview() {
  const now = useStartTime();
  const [entries] = useState<ChangeLedgerEntry[]>(() => [
    ...launchEntries(now).slice(0, 4),
    {
      id: 'contract',
      action: 'Updated contract terms for enterprise customers',
      target: 'Northwind Traders International Holdings',
      system: 'Salesforce',
      at: now - 0.1 * MINUTE,
      change: [
        'Net 30 payment terms with manual renewal',
        'Net 45 payment terms with automatic renewal every year',
      ],
      dependsOn: ['price'],
    },
  ]);
  return (
    <NarrowFrame className="p-3">
      <ChangeLedger
        entries={entries}
        agent="Launch agent with a very long name"
        defaultUndone={['coupon']}
        onUndo={() => wait(300)}
        onRedo={() => wait(300)}
      />
    </NarrowFrame>
  );
}

function ReadOnlyPreview() {
  const now = useStartTime();
  const [entries] = useState<ChangeLedgerEntry[]>(() =>
    launchEntries(now).map(({ icon: _icon, ...entry }) => entry)
  );
  return (
    <div className="p-4 max-sm:p-3">
      <ChangeLedger
        entries={entries}
        title="Audit trail"
        agent="Launch agent"
        defaultUndone={['deploy', 'post']}
      />
    </div>
  );
}

export function renderNewLedgerPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ChangeLedger':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <MainPreview />
          </div>
        </ClientOnly>
      );
    case 'ChangeLedger/live':
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case 'ChangeLedger/chain':
      return (
        <ClientOnly>
          <ChainPreview />
        </ClientOnly>
      );
    case 'ChangeLedger/controlled':
      return (
        <ClientOnly>
          <ControlledPreview />
        </ClientOnly>
      );
    case 'ChangeLedger/states':
      return <StatesPreview />;
    case 'ChangeLedger/narrow':
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    case 'ChangeLedger/read-only':
      return (
        <ClientOnly>
          <ReadOnlyPreview />
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
