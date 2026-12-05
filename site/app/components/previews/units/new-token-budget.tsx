'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Switch } from '@mantine/core';
import { TokenBudget, type TokenBudgetModel, type TokenBudgetRun } from '@sinups/ai-kit';
import { PreviewControls } from '@/app/components/previews/frames';

const MODELS: TokenBudgetModel[] = [
  { id: 'opus', name: 'Opus 5.5' },
  { id: 'gpt', name: 'GPT-5' },
  { id: 'gemini', name: 'Gemini Pro' },
  { id: 'haiku', name: 'Haiku 5.5' },
];

const PATTERN: [number, string][] = [
  [126, 'opus'],
  [141, 'opus'],
  [124, 'opus'],
  [153, 'gpt'],
  [55, 'haiku'],
  [79, 'haiku'],
  [149, 'opus'],
  [121, 'opus'],
  [50, 'haiku'],
  [94, 'haiku'],
  [173, 'opus'],
  [178, 'opus'],
  [371, 'opus'],
  [138, 'gpt'],
  [164, 'opus'],
  [109, 'haiku'],
  [133, 'gpt'],
  [113, 'gpt'],
  [100, 'gpt'],
  [163, 'opus'],
  [130, 'opus'],
  [126, 'opus'],
  [83, 'haiku'],
  [174, 'opus'],
  [131, 'opus'],
  [169, 'opus'],
];

const RUNS: TokenBudgetRun[] = PATTERN.map(([thousands, model], index) => ({
  id: String(1201 + index),
  tokens: thousands * 1000 + ((index * 337) % 900),
  model,
}));

const CREDIT_RUNS: TokenBudgetRun[] = RUNS.map((run, index) => ({
  ...run,
  tokens: 12 + ((index * 7) % 23),
}));

const Tile = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-[500px] px-4 py-6 max-sm:px-3">{children}</div>
);

function nextRun(count: number): TokenBudgetRun {
  return {
    id: String(1200 + count),
    tokens: 60_000 + ((count * 7919) % 230_000),
    model: MODELS[count % MODELS.length].id,
  };
}

function LivePreview() {
  const [live, setLive] = useState(true);
  const [runs, setRuns] = useState(RUNS);
  useEffect(() => {
    if (!live) return undefined;
    const timer = window.setInterval(() => {
      setRuns((current) => {
        const count = Number(current[current.length - 1].id) - 1199;
        return [...current.slice(-29), nextRun(count)];
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [live]);
  return (
    <>
      <PreviewControls>
        <Switch
          size="xs"
          label="New runs come in"
          checked={live}
          onChange={(event) => setLive(event.currentTarget.checked)}
        />
      </PreviewControls>
      <Tile>
        <TokenBudget
          runs={runs}
          limit={250_000}
          models={MODELS}
          title="Research agent tokens"
          onOpen={() => {}}
        />
      </Tile>
    </>
  );
}

function LinkedPreview() {
  const [active, setActive] = useState<string | null>('1213');
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <>
      <PreviewControls>
        <span className="text-xs text-muted-foreground">
          {opened
            ? `Opened run ${opened}`
            : active
              ? `Picked run, shared with your table: ${active}`
              : 'Point at a run'}
        </span>
      </PreviewControls>
      <Tile>
        <TokenBudget
          runs={RUNS}
          limit={250_000}
          models={MODELS}
          title="Research agent tokens"
          activeRun={active}
          onActiveRunChange={setActive}
          onRunClick={(run) => setOpened(run.id)}
        />
      </Tile>
    </>
  );
}

export function renderNewTokenBudgetPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'TokenBudget':
      return (
        <Tile>
          <TokenBudget
            runs={RUNS}
            limit={250_000}
            models={MODELS}
            title="Research agent tokens"
            onOpen={() => {}}
          />
        </Tile>
      );
    case 'TokenBudget/live':
      return <LivePreview />;
    case 'TokenBudget/linked':
      return <LinkedPreview />;
    case 'TokenBudget/credits':
      return (
        <Tile>
          <TokenBudget
            runs={CREDIT_RUNS}
            limit={40}
            models={MODELS}
            title="Support agent credits"
            formatTokens={(credits) => `${credits} cr`}
            labels={{ title: 'Credit budget', tokens: 'Credits' }}
          />
        </Tile>
      );
    case 'TokenBudget/narrow':
      return (
        <div className="mx-auto w-[280px] max-w-full py-6">
          <TokenBudget
            runs={RUNS}
            limit={250_000}
            models={MODELS}
            title="Research agent tokens"
            onOpen={() => {}}
          />
        </div>
      );
    case 'TokenBudget/states':
      return (
        <Tile>
          <div className="flex flex-col gap-4">
            <TokenBudget runs={[]} limit={250_000} loading title="Research agent tokens" />
            <TokenBudget runs={[]} limit={250_000} title="New agent" />
            <TokenBudget
              runs={[]}
              limit={250_000}
              title="Research agent tokens"
              error="Could not load the runs of this agent."
              onRetry={() => {}}
            />
          </div>
        </Tile>
      );
    default:
      return undefined;
  }
}
