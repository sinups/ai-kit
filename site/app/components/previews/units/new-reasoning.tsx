'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  IconAsterisk,
  IconBrandFigma,
  IconBrandGithub,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandX,
  IconCloudUpload,
  IconWorld,
} from '@tabler/icons-react';
import {
  ReasoningSummary,
  type ReasoningModel,
  type ReasoningSource,
  type ReasoningStep,
} from '@sinups/ai-kit';

const MODELS: ReasoningModel[] = [
  {
    id: 'opus',
    name: 'Claude Opus 5.5',
    icon: <IconAsterisk />,
    effort: 'medium',
    role: 'Researching',
    provider: 'Anthropic',
    tokens: { input: 18_200, output: 2_300 },
    cost: 0.06,
    note: 'Picked for long docs and issue threads',
  },
  {
    id: 'grok',
    name: 'Grok 5',
    icon: <IconBrandX />,
    effort: 'high',
    role: 'Analyzing',
    provider: 'xAI',
    tokens: { input: 6_400, output: 900 },
    cost: 0.02,
  },
  {
    id: 'gpt',
    name: 'GPT-5.5',
    icon: <IconBrandOpenai />,
    effort: 'max',
    role: 'Solving',
    provider: 'OpenAI',
    tokens: { input: 31_000, output: 7_800 },
    cost: 0.19,
    note: 'Writes and runs the fix',
  },
];

const STEPS: ReasoningStep[] = [
  {
    id: 's1',
    kind: 'search',
    label: 'Searched the docs for rate limits',
    durationMs: 1_800,
    modelId: 'opus',
  },
  {
    id: 's2',
    kind: 'search',
    label: 'Searched GitHub issues for 429 errors',
    durationMs: 1_500,
    modelId: 'opus',
  },
  {
    id: 's3',
    kind: 'analyze',
    label: 'Compared the limits across three plans',
    durationMs: 2_200,
    modelId: 'grok',
  },
  {
    id: 's4',
    kind: 'code',
    label: 'Wrote a retry with backoff',
    durationMs: 1_600,
    modelId: 'gpt',
  },
  {
    id: 's5',
    kind: 'test',
    label: 'Ran it against the sandbox',
    durationMs: 2_600,
    modelId: 'gpt',
  },
  {
    id: 's6',
    kind: 'test',
    label: 'Checked it stays under the limit',
    durationMs: 1_100,
    modelId: 'gpt',
  },
];

const SOURCES: ReasoningSource[] = [
  {
    id: 'github',
    name: 'GitHub',
    detail: '11 issues · 3 PRs',
    icon: <IconBrandGithub />,
    href: 'https://github.com',
  },
  { id: 'notion', name: 'Notion', detail: 'API limits', icon: <IconBrandNotion /> },
  { id: 'docs', name: 'Developer docs', detail: 'Rate limits page', icon: <IconWorld /> },
  { id: 'figma', name: 'Figma', detail: 'Rate limit banner', icon: <IconBrandFigma /> },
];

const LIVE_PLAN: ReasoningStep[] = STEPS.map((step) => ({ ...step }));
const LIVE_STEP_MS = [1_800, 1_500, 2_200, 1_600, 2_600, 1_100];

function Frame({ children, width = 420 }: { children: ReactNode; width?: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%', padding: '16px 0' }}>
      <div style={{ width, maxWidth: '100%' }}>{children}</div>
    </div>
  );
}

function LiveReasoning() {
  const [state, setState] = useState({ index: 0, round: 0, startedAt: Date.now() });

  useEffect(() => {
    const done = state.index >= LIVE_PLAN.length;
    const wait = done ? 4_000 : LIVE_STEP_MS[state.index];
    const timer = window.setTimeout(() => {
      setState({
        index: done ? 0 : state.index + 1,
        round: done ? state.round + 1 : state.round,
        startedAt: Date.now(),
      });
    }, wait);
    return () => window.clearTimeout(timer);
  }, [state]);

  const running = state.index < LIVE_PLAN.length;
  const steps = LIVE_PLAN.slice(0, state.index + (running ? 1 : 0)).map((step, index) =>
    index === state.index
      ? { ...step, durationMs: undefined, running: true, startedAt: state.startedAt }
      : step
  );
  const usedModels = MODELS.filter((model) => steps.some((step) => step.modelId === model.id));

  return (
    <ReasoningSummary
      key={state.round}
      steps={steps}
      models={usedModels}
      sources={steps.length > 1 ? SOURCES : []}
      sourceCount={steps.length > 1 ? 24 : 0}
      running={running}
      estimateMs={12_000}
    />
  );
}

export function renderNewReasoningPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ReasoningSummary':
      return (
        <Frame>
          <ReasoningSummary steps={STEPS} models={MODELS} sources={SOURCES} sourceCount={24} />
        </Frame>
      );
    case 'ReasoningSummary/running':
      return (
        <Frame>
          <LiveReasoning />
        </Frame>
      );
    case 'ReasoningSummary/model-details':
      return (
        <Frame>
          <ReasoningSummary
            steps={STEPS}
            models={MODELS}
            sources={SOURCES}
            sourceCount={24}
            defaultOpenModelId="opus"
          />
        </Frame>
      );
    case 'ReasoningSummary/sources':
      return (
        <Frame>
          <ReasoningSummary
            steps={STEPS}
            models={MODELS}
            sources={SOURCES}
            sourceCount={24}
            defaultPanel="sources"
          />
        </Frame>
      );
    case 'ReasoningSummary/steps':
      return (
        <Frame>
          <ReasoningSummary
            steps={[
              ...STEPS.slice(0, 5),
              {
                id: 's7',
                kind: 'test',
                label: 'Ran the load test',
                durationMs: 900,
                modelId: 'gpt',
                error: true,
              },
            ]}
            models={MODELS}
            defaultPanel="steps"
          />
        </Frame>
      );
    case 'ReasoningSummary/custom-kinds':
      return (
        <Frame>
          <ReasoningSummary
            steps={[
              { id: 'k1', kind: 'browse', label: 'Opened the pricing page', durationMs: 2_400 },
              { id: 'k2', kind: 'read', label: 'Read the changelog', durationMs: 1_300 },
              { id: 'k3', kind: 'deploy', label: 'Deployed the preview', durationMs: 4_100 },
              { id: 'k4', kind: 'browse', label: 'Checked the preview', durationMs: 900 },
            ]}
            kinds={{
              browse: { label: 'Browse', color: 'var(--ae-chart-4)', icon: <IconWorld /> },
              deploy: { label: 'Deploy', color: 'var(--ae-chart-5)', icon: <IconCloudUpload /> },
            }}
          />
        </Frame>
      );
    case 'ReasoningSummary/narrow':
      return (
        <Frame width={320}>
          <ReasoningSummary
            steps={STEPS}
            models={[
              {
                ...MODELS[0],
                name: 'Claude Opus 5.5 with extended thinking',
                role: 'Researching the rate limits',
              },
              MODELS[1],
              MODELS[2],
            ]}
            sources={SOURCES}
            sourceCount={12_345}
          />
        </Frame>
      );
    case 'ReasoningSummary/states':
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 12,
            width: '100%',
            padding: '16px 0',
            justifyItems: 'center',
          }}
        >
          <div style={{ width: 420, maxWidth: '100%' }}>
            <ReasoningSummary steps={[]} loading />
          </div>
          <div style={{ width: 420, maxWidth: '100%' }}>
            <ReasoningSummary steps={[]} />
          </div>
          <div style={{ width: 420, maxWidth: '100%' }}>
            <ReasoningSummary
              steps={STEPS.slice(0, 2)}
              error="The trace of this turn was not saved"
              onRetry={() => {}}
            />
          </div>
        </div>
      );
    default:
      return undefined;
  }
}
