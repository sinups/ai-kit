'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button, Group } from '@mantine/core';
import {
  IconBrandFigma,
  IconBrandGoogle,
  IconFileText,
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

const PLAN_RUN: TraceSpan = {
  id: 'ship',
  title: 'Orchestrator',
  kind: 'agent',
  status: 'running',
  input: 'Ship the pricing page',
  start: 0,
  children: [
    {
      id: 'brief',
      title: 'Read the brief',
      start: 0,
      end: 16_000,
      plannedStart: 0,
      plannedEnd: 20_000,
      cost: 0.04,
    },
    {
      id: 'copy',
      title: 'Draft the copy',
      start: 16_000,
      end: 68_000,
      plannedStart: 20_000,
      plannedEnd: 60_000,
      cost: 0.21,
    },
    {
      id: 'layout',
      title: 'Build the layout',
      start: 16_000,
      end: 101_000,
      plannedStart: 20_000,
      plannedEnd: 80_000,
      cost: 0.34,
    },
    {
      id: 'tests',
      title: 'Write the tests',
      start: 68_000,
      end: 96_000,
      plannedStart: 60_000,
      plannedEnd: 90_000,
      cost: 0.12,
    },
    {
      id: 'stripe',
      title: 'Wire up Stripe',
      start: 101_000,
      end: 139_000,
      plannedStart: 80_000,
      plannedEnd: 125_000,
      cost: 0.18,
    },
    {
      id: 'fix',
      title: 'Run tests and fix',
      start: 139_000,
      end: 194_000,
      plannedStart: 125_000,
      plannedEnd: 160_000,
      cost: 0.26,
    },
    {
      id: 'pr',
      title: 'Open the pull request',
      start: 194_000,
      end: 211_000,
      plannedStart: 160_000,
      plannedEnd: 175_000,
      cost: 0.03,
    },
  ].map((step) => ({
    ...step,
    kind: 'llm' as const,
    status: 'completed' as const,
    model: 'Opus 5.5',
  })),
};

const PLAN_END = 211_000;
const PLAN_BUDGET = { cost: 1.03 };

function planAt(time: number): TraceSpan {
  const steps = (PLAN_RUN.children ?? []).map((step): TraceSpan => {
    if (step.start > time) {
      return { ...step, status: 'queued', end: undefined, cost: undefined };
    }
    const finished = step.end !== undefined && step.end <= time;
    return finished ? step : { ...step, status: 'running', end: undefined, cost: undefined };
  });
  const done = time >= PLAN_END;
  return {
    ...PLAN_RUN,
    status: done ? 'completed' : 'running',
    end: done ? PLAN_END : undefined,
    children: steps,
  };
}

function usePlanReplay() {
  const [time, setTime] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    setTime(0);
    const id = window.setInterval(() => {
      setTime((current) => {
        const next = current + 2000;
        if (next >= PLAN_END) {
          window.clearInterval(id);
          return PLAN_END;
        }
        return next;
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [run]);
  return { time, replay: () => setRun((value) => value + 1), done: time >= PLAN_END };
}

function PlanPreview() {
  const { time, replay, done } = usePlanReplay();
  return (
    <>
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={replay} disabled={!done}>
          Replay the run
        </Button>
      </PreviewControls>
      <Pad>
        <TraceWaterfall view="plan" root={planAt(time)} now={time} budget={PLAN_BUDGET} />
      </Pad>
    </>
  );
}

const REPORT_RUN: TraceSpan = {
  id: 'report-run',
  title: 'Orchestrator',
  kind: 'agent',
  status: 'completed',
  input: 'Report on LLM API prices in 2026',
  start: 0,
  end: 17_600,
  children: [
    {
      id: 'outline',
      title: 'Plan the report',
      kind: 'llm',
      status: 'completed',
      model: 'Opus 5.5',
      start: 0,
      end: 3000,
      cost: 0.04,
      tokensIn: 4100,
      tokensOut: 960,
      input: 'Plan a short report on LLM API prices in 2026',
      output: 'Search the price pages, compare per million tokens, write it up',
    },
    {
      id: 'researcher',
      title: 'Researcher',
      kind: 'subagent',
      status: 'completed',
      model: 'Gemini 3.8 Flash',
      icon: <IconBrandGoogle />,
      start: 3100,
      end: 11_600,
      children: [
        {
          id: 'prices',
          title: 'web_search',
          kind: 'tool',
          status: 'completed',
          detail: 'API prices 2026',
          icon: <IconSearch />,
          start: 3200,
          end: 4500,
          cost: 0.01,
        },
        {
          id: 'fetch',
          title: 'Read price pages',
          kind: 'tool',
          status: 'completed',
          detail: '6 pages',
          icon: <IconWorld />,
          start: 4600,
          end: 8100,
          cost: 0.004,
        },
        {
          id: 'compare',
          title: 'Compare prices',
          kind: 'llm',
          status: 'completed',
          model: 'Gemini 3.8 Flash',
          icon: <IconBrandGoogle />,
          start: 8200,
          end: 11_500,
          cost: 0.016,
          tokensIn: 38_400,
          tokensOut: 1300,
        },
      ],
    },
    {
      id: 'write',
      title: 'Write the report',
      kind: 'llm',
      status: 'completed',
      model: 'Opus 5.5',
      start: 11_700,
      end: 16_900,
      cost: 0.21,
      tokensIn: 21_800,
      tokensOut: 3900,
      output: 'A two-page report with a price table per million tokens',
    },
    {
      id: 'save',
      title: 'Save report.md',
      kind: 'tool',
      status: 'completed',
      detail: 'Workspace',
      icon: <IconFileText />,
      start: 17_000,
      end: 17_500,
    },
  ],
};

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
    case 'TraceWaterfall/plan':
      return (
        <ClientOnly>
          <PlanPreview />
        </ClientOnly>
      );
    case 'TraceWaterfall/plan-done':
      return (
        <Pad>
          <TraceWaterfall view="plan" root={planAt(PLAN_END)} budget={PLAN_BUDGET} />
        </Pad>
      );
    case 'TraceWaterfall/plan-ahead':
      return (
        <Pad>
          <TraceWaterfall view="plan" root={planAt(24_000)} now={24_000} budget={PLAN_BUDGET} />
        </Pad>
      );
    case 'TraceWaterfall/spend':
      return (
        <Pad>
          <TraceWaterfall view="cost" root={REPORT_RUN} />
        </Pad>
      );
    case 'TraceWaterfall/tokens':
      return (
        <Pad>
          <TraceWaterfall view="cost" root={REPORT_RUN} defaultMeasure="tokens" />
        </Pad>
      );
    case 'TraceWaterfall/spend-narrow':
      return (
        <NarrowFrame>
          <div className="p-3">
            <TraceWaterfall view="cost" root={REPORT_RUN} defaultCollapsed={['researcher']} />
          </div>
        </NarrowFrame>
      );
    case 'TraceWaterfall/plan-narrow':
      return (
        <NarrowFrame>
          <div className="p-3">
            <TraceWaterfall view="plan" root={planAt(150_000)} now={150_000} budget={PLAN_BUDGET} />
          </div>
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
