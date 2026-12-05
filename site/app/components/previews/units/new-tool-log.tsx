'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button, Text } from '@mantine/core';
import {
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandNotion,
  IconBrandOpenai,
  IconAsterisk,
  IconTerminal2,
  IconWorld,
} from '@tabler/icons-react';
import {
  ToolCallLog,
  type ToolCallLogAgent,
  type ToolCallLogCall,
  type ToolCallLogFilter,
} from '@sinups/ai-kit';
import { ClientOnly, NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const AGENTS: ToolCallLogAgent[] = [
  { id: 'planner', name: 'planner', displayName: 'Planner', color: 'blue' },
  { id: 'researcher', name: 'researcher', displayName: 'Researcher', color: 'violet' },
  { id: 'coder', name: 'coder', displayName: 'Coder', color: 'teal' },
  { id: 'runner', name: 'test-runner', displayName: 'Test Runner', color: 'orange' },
];

const claude = <IconAsterisk />;
const gemini = <IconBrandGoogle />;
const openai = <IconBrandOpenai />;
const github = <IconBrandGithub />;
const notion = <IconBrandNotion />;
const browser = <IconWorld />;
const shell = <IconTerminal2 />;

function llm(
  id: string,
  name: string,
  detail: string,
  agentId: string,
  start: number,
  duration: number,
  tokensIn: number,
  tokensOut: number,
  icon: ReactNode
): ToolCallLogCall {
  return {
    id,
    name,
    detail,
    kind: 'llm',
    status: 'success',
    agentId,
    start,
    end: start + duration,
    tokensIn,
    tokensOut,
    code: 200,
    icon,
    phases: { queued: 40, waiting: Math.round(duration * 0.22) },
    request: {
      model: name,
      max_tokens: 4096,
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'You are a release agent. Keep answers short.' },
        { role: 'user', content: detail },
      ],
    },
    response: {
      stop_reason: 'end_turn',
      usage: { input_tokens: tokensIn, output_tokens: tokensOut },
      content: [{ type: 'text', text: `Done: ${detail}.` }],
    },
  };
}

function tool(
  id: string,
  name: string,
  detail: string,
  agentId: string,
  start: number,
  duration: number,
  bytes: number,
  icon: ReactNode,
  request: unknown
): ToolCallLogCall {
  return {
    id,
    name,
    detail,
    kind: 'tool',
    status: 'success',
    agentId,
    start,
    end: start + duration,
    bytes,
    code: 200,
    icon,
    phases: { queued: 20 },
    request,
    response: { ok: true, bytes },
  };
}

const RUN: ToolCallLogCall[] = [
  llm('c1', 'claude-opus-5.5', 'plan the release', 'planner', 0, 7400, 5200, 900, claude),
  tool('c2', 'notion.fetch_page', 'Release checklist', 'planner', 7600, 1100, 25_395, notion, {
    page: 'Release checklist',
  }),
  llm('c3', 'claude-opus-5.5', 'split into tasks', 'planner', 8900, 5200, 6100, 1300, claude),
  llm('c4', 'gemini-3-pro', 'find the rounding bug', 'researcher', 14_300, 4600, 3800, 600, gemini),
  tool(
    'c5',
    'github.search_code',
    'round( in billing/',
    'researcher',
    19_100,
    1300,
    18_841,
    github,
    {
      q: 'round( path:billing/',
    }
  ),
  tool(
    'c6',
    'github.search_code',
    'toFixed( in billing/',
    'researcher',
    19_200,
    1100,
    9830,
    github,
    {
      q: 'toFixed( path:billing/',
    }
  ),
  tool(
    'c7',
    'github.search_code',
    'taxRate in billing/',
    'researcher',
    19_300,
    1600,
    31_948,
    github,
    {
      q: 'taxRate path:billing/',
    }
  ),
  tool('c8', 'notion.fetch_page', 'Billing rules', 'researcher', 21_100, 1800, 145_408, notion, {
    page: 'Billing rules',
  }),
  tool(
    'c9',
    'browser.open',
    'stripe.com/docs/currencies',
    'researcher',
    23_000,
    3400,
    497_664,
    browser,
    {
      url: 'https://stripe.com/docs/currencies',
    }
  ),
  llm(
    'c10',
    'gemini-3-pro',
    'summarize the findings',
    'researcher',
    26_600,
    6100,
    12_100,
    1800,
    gemini
  ),
  llm('c11', 'gpt-5.5-codex', 'read billing/totals.ts', 'coder', 32_900, 5400, 9200, 800, openai),
  tool('c12', 'shell.run', 'git checkout -b fix/rounding', 'coder', 38_400, 600, 312, shell, {
    cmd: 'git checkout -b fix/rounding',
  }),
  tool('c13', 'github.search_code', 'callers of lineTotal', 'coder', 39_100, 1200, 12_390, github, {
    q: 'lineTotal(',
  }),
  llm('c14', 'gpt-5.5-codex', 'write the fix', 'coder', 40_400, 12_000, 13_100, 3200, openai),
  tool('c15', 'shell.run', 'apply patch – 5 files', 'coder', 52_500, 900, 1843, shell, {
    cmd: 'git apply fix.patch',
  }),
  {
    ...tool('c16', 'shell.run', 'npm test -- billing', 'runner', 53_500, 9800, 65_741, shell, {
      cmd: 'npm test -- billing',
      cwd: '~/acme/billing',
      timeout_ms: 120000,
    }),
    status: 'error',
    code: 'exit 1',
    phases: { queued: 50 },
    error:
      '2 of 312 tests failed – billing/tax.test.ts: rounds half to even, keeps the line precision.',
    response: {
      exit_code: 1,
      stdout:
        'FAIL billing/tax.test.ts\n  × rounds half to even (12 ms)\n  × keeps the line precision (4 ms)\n\nTests: 2 failed, 310 passed',
    },
  },
  {
    ...llm('c17', 'gpt-5.5-mini', 'read the failures', 'runner', 63_400, 2100, 7100, 700, openai),
    retries: [
      { start: 62_800, duration: 501, code: 529, error: 'Overloaded – retried after 100ms' },
    ],
  },
];

function MainPreview() {
  return <ToolCallLog calls={RUN} agents={AGENTS} title="Release run" rows={8} />;
}

const LIVE_STEP = 700;
const LIVE_SPEED = 4;

function LivePreview() {
  const [now, setNow] = useState(0);
  const total = RUN.reduce((end, call) => Math.max(end, call.end ?? call.start), 0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow((value) => (value >= total + 4000 ? 0 : value + LIVE_STEP * LIVE_SPEED));
    }, LIVE_STEP);
    return () => window.clearInterval(timer);
  }, [total]);
  const calls = RUN.filter((call) => call.start <= now).map((call): ToolCallLogCall => {
    if ((call.end ?? 0) <= now) {
      return call;
    }
    return {
      ...call,
      status: 'running',
      end: undefined,
      code: undefined,
      error: undefined,
      response: undefined,
    };
  });
  return (
    <ToolCallLog
      calls={calls}
      agents={AGENTS}
      now={now}
      live={now <= total}
      title="Release run"
      rows={8}
    />
  );
}

function FailuresPreview() {
  return (
    <ToolCallLog
      calls={[
        ...RUN,
        {
          id: 'c18',
          name: 'browser.open',
          detail: 'staging.acme.dev',
          kind: 'tool',
          status: 'error',
          agentId: 'runner',
          start: 66_000,
          end: 67_400,
          bytes: 412,
          code: 401,
          icon: browser,
          request: { url: 'https://staging.acme.dev/billing' },
          error: 'The staging site asked for a login.',
          response: '{"error":"unauthorized"}',
          retries: [
            { start: 64_900, duration: 380, code: 401, error: 'Unauthorized' },
            { start: 65_400, duration: 410, code: 401, error: 'Unauthorized' },
          ],
        },
      ]}
      agents={AGENTS}
      defaultFilter="error"
      defaultOpenId="c16"
      title="Release run"
      rows={8}
    />
  );
}

function ControlledPreview() {
  const [filter, setFilter] = useState<ToolCallLogFilter>('llm');
  const [openId, setOpenId] = useState<string | null>('c14');
  return (
    <div className="flex flex-col gap-3">
      <PreviewControls>
        <Text size="xs" c="dimmed">
          filter: {filter} · open: {openId ?? 'none'}
        </Text>
        <Button variant="default" size="xs" onClick={() => setOpenId('c16')}>
          Open the failed test
        </Button>
      </PreviewControls>
      <div className="px-4 pb-4 max-sm:px-3">
        <ToolCallLog
          calls={RUN}
          agents={AGENTS}
          filter={filter}
          onFilterChange={setFilter}
          openId={openId}
          onOpenChange={(id) => setOpenId(id)}
          title="Release run"
          rows={7}
        />
      </div>
    </div>
  );
}

function StatesPreview() {
  return (
    <div className="flex flex-col gap-4 p-4 max-sm:p-3">
      <ToolCallLog calls={[]} loading rows={5} title="Loading run" />
      <ToolCallLog calls={[]} rows={5} title="Empty run" />
      <ToolCallLog
        calls={[]}
        rows={5}
        title="Broken run"
        error="Could not load the calls of this run."
        onRetry={() => {}}
      />
    </div>
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame>
      <ToolCallLog
        calls={[
          ...RUN.slice(0, 9),
          {
            ...RUN[9],
            name: 'gemini-3-pro-preview-with-a-very-long-model-identifier',
            detail: 'summarize every finding of the researcher into one short paragraph',
          },
        ]}
        agents={AGENTS}
        title="Release run"
        rows={8}
      />
    </NarrowFrame>
  );
}

export function renderNewToolLogPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ToolCallLog':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <MainPreview />
          </div>
        </ClientOnly>
      );
    case 'ToolCallLog/live':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <LivePreview />
          </div>
        </ClientOnly>
      );
    case 'ToolCallLog/failures':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <FailuresPreview />
          </div>
        </ClientOnly>
      );
    case 'ToolCallLog/controlled':
      return (
        <ClientOnly>
          <ControlledPreview />
        </ClientOnly>
      );
    case 'ToolCallLog/states':
      return <StatesPreview />;
    case 'ToolCallLog/narrow':
      return (
        <ClientOnly>
          <div className="p-4 max-sm:p-3">
            <NarrowPreview />
          </div>
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
