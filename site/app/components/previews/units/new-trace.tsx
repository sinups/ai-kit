'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button, Group } from '@mantine/core';
import {
  IconBrandFigma,
  IconBrandGithub,
  IconBrandNotion,
  IconBrandOpenai,
  IconDatabase,
  IconSearch,
  IconWorld,
} from '@tabler/icons-react';
import { TraceWaterfall, type TraceSpan } from '@sinups/ai-kit';
import { ClientOnly, NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const LAUNCH_RUN: TraceSpan = {
  id: 'run',
  title: 'Orchestrator',
  kind: 'agent',
  status: 'completed',
  model: 'Opus 5.5',
  input: 'Launch the new pricing page by Friday',
  start: 0,
  end: 31_400,
  children: [
    {
      id: 'plan',
      title: 'Plan the launch',
      kind: 'llm',
      status: 'completed',
      model: 'Opus 5.5',
      start: 900,
      end: 7800,
      cost: 0.12,
      tokensIn: 3200,
      tokensOut: 880,
      input: 'Split “launch the new pricing page” into research, copy and build',
      output: '3 sub-agents: Researcher, Writer, Coder – Slack and HubSpot at the end',
    },
    {
      id: 'research',
      title: 'Researcher',
      kind: 'subagent',
      status: 'completed',
      model: 'Sonnet 5.5',
      start: 8100,
      end: 25_600,
      children: [
        {
          id: 'search-linear',
          title: 'web_search',
          kind: 'tool',
          status: 'completed',
          detail: 'Linear pricing',
          icon: <IconSearch />,
          start: 9000,
          end: 14_400,
          cost: 0.005,
          input: 'linear.app pricing 2026',
          output: '4 plans, per seat, annual discount 20%',
        },
        {
          id: 'search-notion',
          title: 'web_search',
          kind: 'tool',
          status: 'completed',
          detail: 'Notion pricing',
          icon: <IconSearch />,
          start: 9400,
          end: 16_600,
          cost: 0.005,
        },
        {
          id: 'usage',
          title: 'Query plan usage',
          kind: 'tool',
          status: 'failed',
          detail: 'Postgres',
          icon: <IconDatabase />,
          start: 9900,
          end: 13_400,
          error: 'permission denied for table plan_usage',
        },
        {
          id: 'usage-retry',
          title: 'Query plan usage',
          kind: 'tool',
          status: 'completed',
          detail: 'Postgres, read replica',
          icon: <IconDatabase />,
          start: 13_800,
          end: 15_900,
        },
        {
          id: 'g2',
          title: 'Read G2 reviews',
          kind: 'tool',
          status: 'completed',
          detail: '124 reviews',
          icon: <IconWorld />,
          start: 15_600,
          end: 25_500,
        },
      ],
    },
    {
      id: 'writer',
      title: 'Writer',
      kind: 'subagent',
      status: 'completed',
      model: 'Sonnet 5.5',
      start: 11_600,
      end: 29_800,
      children: [
        {
          id: 'voice',
          title: 'Read brand voice',
          kind: 'tool',
          status: 'completed',
          detail: 'Notion',
          icon: <IconBrandNotion />,
          start: 12_200,
          end: 15_800,
        },
        {
          id: 'frames',
          title: 'Read pricing frames',
          kind: 'tool',
          status: 'completed',
          detail: 'Figma',
          icon: <IconBrandFigma />,
          start: 12_500,
          end: 17_600,
        },
        {
          id: 'copy',
          title: 'Draft plan copy',
          kind: 'llm',
          status: 'completed',
          model: 'Sonnet 5.5',
          start: 18_000,
          end: 29_600,
          cost: 0.08,
          tokensIn: 21_400,
          tokensOut: 2600,
          output: 'Hero, three plan cards and an FAQ in the brand voice',
        },
      ],
    },
    {
      id: 'coder',
      title: 'Coder',
      kind: 'subagent',
      status: 'completed',
      model: 'GPT-6 Sol',
      icon: <IconBrandOpenai />,
      start: 15_100,
      end: 31_200,
      children: [
        {
          id: 'branch',
          title: 'Create branch',
          kind: 'tool',
          status: 'completed',
          detail: 'GitHub',
          icon: <IconBrandGithub />,
          start: 15_800,
          end: 17_900,
        },
        {
          id: 'page',
          title: 'Write pricing page',
          kind: 'llm',
          status: 'completed',
          model: 'GPT-6 Sol',
          icon: <IconBrandOpenai />,
          start: 18_400,
          end: 31_000,
          cost: 0.09,
          tokensIn: 9800,
          tokensOut: 4100,
        },
      ],
    },
  ],
};

function withStatus(span: TraceSpan, id: string, status: TraceSpan['status']): TraceSpan {
  return {
    ...span,
    status: span.id === id ? status : span.status,
    children: span.children?.map((child) => withStatus(child, id, status)),
  };
}

const FINISHED_RUN = withStatus(LAUNCH_RUN, 'frames', 'cancelled');

function at(span: TraceSpan, time: number): TraceSpan | null {
  if (span.start > time) {
    return null;
  }
  const children = (span.children ?? [])
    .map((child) => at(child, time))
    .filter((child): child is TraceSpan => child !== null);
  const finished = span.end !== undefined && span.end <= time;
  return {
    ...span,
    status: finished ? span.status : 'running',
    end: finished ? span.end : undefined,
    cost: finished ? span.cost : undefined,
    tokensIn: finished ? span.tokensIn : undefined,
    tokensOut: finished ? span.tokensOut : undefined,
    output: finished ? span.output : undefined,
    error: finished ? span.error : undefined,
    children: children.length ? children : undefined,
  };
}

const RUN_END = LAUNCH_RUN.end ?? 0;
const STEP = 200;

function useReplay(speed = 1.6) {
  const [time, setTime] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    setTime(0);
    const id = window.setInterval(() => {
      setTime((current) => {
        const next = current + STEP * speed;
        if (next >= RUN_END) {
          window.clearInterval(id);
          return RUN_END;
        }
        return next;
      });
    }, STEP);
    return () => window.clearInterval(id);
  }, [run, speed]);
  return { time, replay: () => setRun((value) => value + 1), done: time >= RUN_END };
}

function LivePreview() {
  const { time, replay, done } = useReplay();
  return (
    <>
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={replay} disabled={!done}>
          Replay the run
        </Button>
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <TraceWaterfall root={at(LAUNCH_RUN, time)} now={time} />
      </div>
    </>
  );
}

function Pad({ children }: { children: ReactNode }) {
  return <div className="p-4 max-sm:p-3">{children}</div>;
}

function OpenFromOutside() {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <>
      <PreviewControls justify="flex-start">
        <Group gap="xs">
          {[
            { id: 'plan', label: 'Open the plan call' },
            { id: 'usage', label: 'Open the failed query' },
          ].map((item) => (
            <Button key={item.id} size="xs" variant="default" onClick={() => setOpenId(item.id)}>
              {item.label}
            </Button>
          ))}
        </Group>
      </PreviewControls>
      <Pad>
        <TraceWaterfall root={LAUNCH_RUN} openId={openId} onOpenChange={(id) => setOpenId(id)} />
      </Pad>
    </>
  );
}

function States() {
  return (
    <div className="grid gap-4 p-4 max-sm:p-3">
      <TraceWaterfall loading />
      <TraceWaterfall root={null} />
      <TraceWaterfall error="Could not load the trace of this run." onRetry={() => {}} />
    </div>
  );
}

export function renderNewTracePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'TraceWaterfall':
    case 'TraceWaterfall/live':
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case 'TraceWaterfall/done':
      return (
        <Pad>
          <TraceWaterfall root={FINISHED_RUN} />
        </Pad>
      );
    case 'TraceWaterfall/cost':
      return (
        <Pad>
          <TraceWaterfall
            root={LAUNCH_RUN}
            title="Run cost"
            withMeasureSwitch
            defaultMeasure="cost"
          />
        </Pad>
      );
    case 'TraceWaterfall/folded':
      return (
        <Pad>
          <TraceWaterfall root={LAUNCH_RUN} defaultCollapsed={['research', 'writer']} />
        </Pad>
      );
    case 'TraceWaterfall/open':
      return <OpenFromOutside />;
    case 'TraceWaterfall/credits':
      return (
        <Pad>
          <TraceWaterfall
            root={LAUNCH_RUN}
            formatCost={(amount) => `${Math.round(amount * 1000)} cr`}
            labels={{ cost: 'Credits' }}
          />
        </Pad>
      );
    case 'TraceWaterfall/narrow':
      return (
        <NarrowFrame>
          <div className="p-3">
            <TraceWaterfall root={LAUNCH_RUN} />
          </div>
        </NarrowFrame>
      );
    case 'TraceWaterfall/states':
      return <States />;
    default:
      return undefined;
  }
}
