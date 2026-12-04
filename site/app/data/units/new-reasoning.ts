import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'ReasoningSummary',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

import { ReasoningSummary, type ReasoningModel, type ReasoningStep } from "@sinups/ai-kit";

const steps: ReasoningStep[] = [
  { id: "s1", kind: "search", label: "Searched the docs for rate limits", durationMs: 1800, modelId: "opus" },
  { id: "s2", kind: "analyze", label: "Compared the limits across three plans", durationMs: 2200, modelId: "grok" },
  { id: "s3", kind: "code", label: "Wrote a retry with backoff", durationMs: 1600, modelId: "gpt" },
  { id: "s4", kind: "test", label: "Ran it against the sandbox", durationMs: 2600, modelId: "gpt" },
];

const models: ReasoningModel[] = [
  { id: "opus", name: "Claude Opus 5.5", effort: "medium", role: "Researching", provider: "Anthropic", cost: 0.06 },
  { id: "grok", name: "Grok 5", effort: "high", role: "Analyzing" },
  { id: "gpt", name: "GPT-5.5", effort: "max", role: "Solving", tokens: { input: 31000, output: 7800 } },
];

export function AnswerSources() {
  return (
    <ReasoningSummary
      steps={steps}
      models={models}
      sources={[
        { id: "github", name: "GitHub", detail: "11 issues · 3 PRs", href: "https://github.com/acme/api/issues" },
        { id: "notion", name: "Notion", detail: "API limits" },
      ]}
      sourceCount={24}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Use ReasoningSummary above or below an answer to show where it came from: how long the agent reasoned, a bar with one segment per step as wide as its share of the time, the time per kind of step (search, read, analyze, plan, code, test or kinds of your own), the models that took part with an effort meter, their role and time, the sources it searched and the list of steps. `TurnSummary` stays the one-line form of the same turn; this is the card. Pass `steps` in order with `durationMs` for finished steps and `modelId` to tie each step to its model; the running step leaves `durationMs` out, sets `running` and counts on its own from `startedAt` (or from the moment it appears). While `running` the header says "Reasoning" with a spinner, the total counts and `estimateMs` keeps a grey track for the time likely left; once done the header says "Reasoned for" and a polite live region announces the total and the number of steps. A click on a model opens its details: a bar of its own steps, provider, steps, tokens, cost and the note why it was picked. The footer opens one list at a time, Sources or Steps (`panel`, `defaultPanel`, `onPanelChange`); `openModelId` controls the open model the same way. Pointing at a kind or a model, or focusing it from the keyboard, fades everything that does not belong to it; a click pins a kind, and an open model keeps its own steps lit until it closes. States: `loading` shows a skeleton, an empty `steps` says that no steps were recorded, `error` with `onRetry` shows a row with Retry under the header, and a step with `error` is marked in its segment and its row with the word Failed. Long names, roles, step labels and source details end in … with the full text on hover; below 340px of card width the role of a model steps aside and the time always stays. Every text comes from `labels`, durations follow `durationUnits` of `ChatLabelsProvider`.',
      },
      {
        type: 'usage',
        title: 'Data',
        content: [
          '`ReasoningStep` – `id: string` (stable; a new id grows into the bar once), `kind: ReasoningStepKind` (`search`, `read`, `analyze`, `plan`, `code`, `test` or any string of your own), `label?: string` (what it did, in the past tense; the kind name when missing), `durationMs?: number` (left out on the running step), `running?: boolean`, `startedAt?: number` (timestamp in ms the running step counts from; the moment it appeared by default), `modelId?: string` (ties the step to a model row), `error?: boolean` (the step failed: hatched segment and the word Failed).',
          '',
          '`ReasoningModel` – `id: string`, `name: string`, `icon?: ReactNode` (the first letter of the name when missing), `effort?: EffortLevelValue` (`low`, `medium`, `high`, `max`: four bars), `role?: string` (what it did in this turn), `provider?: string`, `tokens?: { input?: number; output?: number }`, `cost?: number` (in dollars), `note?: string` (why it was picked). Provider, steps, tokens, cost and note show in its details.',
          '',
          '`ReasoningSource` – `id: string`, `name: string`, `detail?: string` (what was found there), `href?: string` (opens the source), `icon?: ReactNode` (the first letter of the name when missing).',
          '',
          '`ReasoningKind` (values of `kinds`, keyed by `kind`) – `label?: string`, `icon?: ReactNode`, `color?: string` (any CSS colour, best a kit token such as `var(--ae-chart-4)`).',
        ].join('\n'),
      },
      {
        type: 'example',
        title: 'While it reasons',
        previewId: 'ReasoningSummary/running',
        code: `<ReasoningSummary
  running
  estimateMs={12_000}
  steps={[
    { id: "s1", kind: "search", label: "Searched the docs for rate limits", durationMs: 1800, modelId: "opus" },
    { id: "s2", kind: "analyze", label: "Comparing the limits", running: true, startedAt, modelId: "grok" },
  ]}
  models={models}
/>`,
      },
      {
        type: 'example',
        title: 'Model details',
        previewId: 'ReasoningSummary/model-details',
        code: `<ReasoningSummary
  steps={steps}
  models={models}
  sources={sources}
  sourceCount={24}
  defaultOpenModelId="opus"
/>`,
      },
      {
        type: 'example',
        title: 'Sources',
        previewId: 'ReasoningSummary/sources',
        code: `<ReasoningSummary
  steps={steps}
  models={models}
  sources={[
    { id: "github", name: "GitHub", detail: "11 issues · 3 PRs", icon: <IconBrandGithub />, href: "https://github.com" },
    { id: "notion", name: "Notion", detail: "API limits", icon: <IconBrandNotion /> },
  ]}
  sourceCount={24}
  defaultPanel="sources"
/>`,
      },
      {
        type: 'example',
        title: 'Steps with a failed one',
        previewId: 'ReasoningSummary/steps',
        code: `<ReasoningSummary
  steps={[
    ...steps,
    { id: "s7", kind: "test", label: "Ran the load test", durationMs: 900, modelId: "gpt", error: true },
  ]}
  models={models}
  defaultPanel="steps"
/>`,
      },
      {
        type: 'example',
        title: 'Kinds of your own',
        previewId: 'ReasoningSummary/custom-kinds',
        code: `<ReasoningSummary
  steps={[
    { id: "k1", kind: "browse", label: "Opened the pricing page", durationMs: 2400 },
    { id: "k2", kind: "read", label: "Read the changelog", durationMs: 1300 },
    { id: "k3", kind: "deploy", label: "Deployed the preview", durationMs: 4100 },
  ]}
  kinds={{
    browse: { label: "Browse", color: "var(--ae-chart-4)", icon: <IconWorld /> },
    deploy: { label: "Deploy", color: "var(--ae-chart-5)", icon: <IconCloudUpload /> },
  }}
/>`,
      },
      {
        type: 'example',
        title: 'Narrow, long names',
        previewId: 'ReasoningSummary/narrow',
        code: `<div style={{ width: 320 }}>
  <ReasoningSummary
    steps={steps}
    models={[{ ...models[0], name: "Claude Opus 5.5 with extended thinking", role: "Researching the rate limits" }, ...models.slice(1)]}
    sources={sources}
    sourceCount={12_345}
  />
</div>`,
      },
      {
        type: 'example',
        title: 'Loading, empty and error',
        previewId: 'ReasoningSummary/states',
        code: `<ReasoningSummary steps={[]} loading />
<ReasoningSummary steps={[]} />
<ReasoningSummary steps={steps} error="The trace of this turn was not saved" onRetry={reload} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ReasoningSummary: {
    whenToUse: [
      'Showing how long an agent reasoned about one answer and what it spent that time on – searching, reading, analyzing, coding, testing',
      'Showing which models took part in one answer, how hard each one thought, what it did and what it cost',
      'A small card above or below an answer that says where it came from, with the steps and sources one click away',
    ],
    whenNotToUse: [
      'A live "thinking…" line while the answer streams – use `ThinkingTool` or `AgentStatus`',
      'One line with the duration, tokens and background tasks of a turn – use `TurnSummary`',
      'Every tool call with its input and output – use `ToolCallCard` or `ToolGroup`',
      'A tree of agents that start other agents, or file edits over time – use `AgentTree` or `DiffTimeline`',
      'The token budget of a session – use `ContextUsage` or `UsagePanel`',
    ],
    keyboard: [
      { keys: ['Tab'], action: 'Four stops: the kinds, the models, Sources, Steps' },
      {
        keys: ['←', '→', '↑', '↓'],
        action:
          'Walk the kinds (two columns, ↑ and ↓ jump a row) or the models; what belongs to the focused one lights up',
      },
      { keys: ['Home', 'End'], action: 'The first or the last kind or model' },
      {
        keys: ['Enter', 'Space'],
        action: "Pin a kind; open or close a model's details, the Sources list or the Steps list",
      },
      {
        keys: ['Esc'],
        action:
          'Closes the open model details, then the open list (focus goes back to its button), then releases a pinned kind',
      },
    ],
    accessibility: [
      'The card is a `section` named "Reasoning summary"; while loading it is `aria-busy`',
      'The bar is an image named with the time per kind ("Search 3.3s, Analyze 2.2s"); every segment has its step and time as a tooltip',
      'Kinds are buttons with `aria-pressed`; models, Sources and Steps are buttons with `aria-expanded` and `aria-controls`; each model is named with its role, time and effort',
      'A polite live region says "Reasoned for 11s, 6 steps" once it is done',
      "Colour never carries meaning alone: every kind has its name and icon, effort its word in the model's name, a failed step the word Failed and a hatched segment. In Modern, Search is red as in affectUI, the same hue as a failure, so the hatch and the word Failed are what tell them apart",
      'Focus rings show for the keyboard only, in `--ae-focus`, in light and dark; in forced colors the card gets an outline',
    ],
    motion: [
      'A step that arrives grows into the bar from the left (320ms on `--ae-ease`); the steps it started with do not animate',
      'The kinds area changes its height smoothly when a new row of kinds comes in (360ms)',
      'Model details, the Sources and the Steps lists unfold (`Unfold`, 420ms)',
      'Pointing at a kind or a model, focusing it from the keyboard, a pinned kind or an open model fades everything else (200ms); a tap on a touch screen pins or opens without a lingering fade',
      'While it reasons only the spinner in the header turns; the running step in the Steps list just counts its time, with no second spinner, shimmer or sheen',
      'Reduced motion turns movement off: segments, heights and lists simply appear and the spinner stands still; the time keeps counting',
    ],
    responsive: [
      'Fills the width of its container; the kinds stay in two columns and fall to one below 240px of card width; below 340px the model role hides and the footer keeps one source mark so the word stays whole',
      'Names, roles, step labels and source details end in … with the full text on hover; the role of a model steps aside below 340px and the time always stays',
      'Touch screens get 40px rows and buttons; segment tooltips are mouse only',
      'Numbers read well at any size: 12,345 sources, 1.9M tokens, 2h 0m',
      'Broken data holds: a time that is not a number counts as 0, an unknown kind gets a grey mark and its own name, a model or source without a logo shows its first letter, a step without a label shows its kind',
    ],
    notesForAi: [
      'Build `steps` from the real events of the turn, in order, with a stable `id` each; never fake progress with timers',
      'Pass `durationMs` for finished steps; for the running one leave it out, set `running` and `startedAt` from the event that started it, and set `running` on the card until the turn ends',
      'Set `modelId` on every step so the model rows, their time, the effort colour and the highlighting add up',
      'While it runs pass every model planned for the turn, not only the ones already used: a model without steps yet shows 0s, and the card does not grow by a row mid-turn',
      'Step fields: `id`, `kind`, `label?`, `durationMs?`, `running?`, `startedAt?`, `modelId?`, `error?`; model fields: `id`, `name`, `icon?`, `effort?`, `role?`, `provider?`, `tokens?: { input?, output? }`, `cost?` in dollars, `note?`; source fields: `id`, `name`, `detail?`, `href?`, `icon?`; `kinds[kind]`: `label?`, `icon?`, `color?`',
      'Keep labels short and in the past tense – "Searched the docs for rate limits" – and the running one in the present',
      'Pass only the few sources you have logos and details for, and the full number as `sourceCount`',
      'Map your own step types to the built-in kinds where they fit; for new ones pass `kinds` with a `label`, an `icon` and a kit colour such as `var(--ae-chart-4)`',
      'Use `TurnSummary` for the one-line form under every turn and this card only where the reasoning is worth showing',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'ReasoningSummary',
      description:
        'New card summary of one turn: a header with the total time ("Reasoning" with a spinner while it runs, "Reasoned for" once done), a bar with one segment per step and a grey track for the estimated rest, the time per kind in two columns, the models with an effort meter, role and time and details on click, and a footer with the sources and a Steps toggle that open one list at a time. Kinds, models, Sources and Steps are keyboard navigable; pointing at a kind or a model or focusing it from the keyboard fades what does not belong to it. Loading, empty, error and failed-step states, labels for every text and 24 component tokens; Modern follows the affectUI reasoning summary: 14px 16px sections, a 7px bar, tinted 20px kind tiles, 32px model rows and a 10px 16px footer',
    },
  ],
  components: ['ReasoningSummary'],
};

export const heights: UnitHeights = {
  'reasoning-summary': '500px',
  'ReasoningSummary/running': '500px',
  'ReasoningSummary/model-details': '580px',
  'ReasoningSummary/sources': '720px',
  'ReasoningSummary/steps': '760px',
  'ReasoningSummary/custom-kinds': '360px',
  'ReasoningSummary/narrow': '500px',
  'ReasoningSummary/states': '600px',
};
