import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "TokenBudget",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { TokenBudget, type TokenBudgetModel, type TokenBudgetRun } from "@sinups/ai-kit";

const models: TokenBudgetModel[] = [
  { id: "opus", name: "Opus 5.5" },
  { id: "gpt", name: "GPT-5" },
  { id: "gemini", name: "Gemini Pro" },
  { id: "haiku", name: "Haiku 5.5" },
];

const runs: TokenBudgetRun[] = [
  { id: "1201", tokens: 126_400, model: "opus" },
  { id: "1202", tokens: 141_300, model: "opus" },
  { id: "1203", tokens: 55_200, model: "haiku" },
  { id: "1204", tokens: 371_000, model: "opus" },
  { id: "1205", tokens: 153_900, model: "gpt" },
];

export function ResearchAgentTokens() {
  return (
    <div style={{ maxWidth: 500 }}>
      <TokenBudget
        runs={runs}
        limit={250_000}
        models={models}
        title="Research agent tokens"
        onOpen={() => openUsageReport()}
      />
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use TokenBudget as a dashboard tile that says how many tokens an agent's runs take against a per-run limit and which model burned them. The average tokens per run of the runs shown sits on top in large type, next to a Limit pill and a count in words: `1 over budget`, or `Within budget` when no run went over. Under it every run is one bar in its model's color, oldest on the left and the latest on the right; the part of a bar above `limit` is drawn in the warning color, a line marks the limit and its number sits on the axis. The scale follows the usual runs, not one outlier: it leaves room above the 90th percentile and the limit, so the limit sits at about 80% of the height, and a run past the top is cut off with a small break. A run is `{ id, tokens, model?, label? }`: `tokens` is a plain count, a negative or broken count leaves the run out, `model` is the id of one of `models`, and `label` names the run in the tip (`Run <id>` by default). A model is `{ id, name, color? }` – a `ModelOption` from the model picker fits as it is; colors go by the order of `models` (five colors, then they repeat) and `color` sets one. Without `models` the list is built from `run.model` in order of appearance. A run without a known model is gray. The legend shows up to four models; with more, the first three and `+n more`. It stays one line: keys that do not fit the width move into the same `+n more` count instead of squeezing or vanishing. Only the latest `maxRuns` runs are shown (40 by default) – keep a recent stretch of 20–40 runs, not a whole history. Pointing at the chart, tapping it or walking it with the arrow keys picks a run: the other bars step back and a tip shows the run, its model, its tokens and how far it went over. The picked run is uncontrolled by default and controlled with `activeRun` and `onActiveRunChange`, so a runs table next to the tile can highlight the same run; `defaultActiveRun` sets the first pick when uncontrolled. `icon` replaces the database mark before the heading. `onRunClick` opens the picked run on a click, a second tap, Enter or Space. `onOpen` adds an Open button to the header. `formatTokens` formats every count (`184k`, `1.2M` by default) – with `labels` it turns the tile into credits or any other unit. `loading`, `error` with `onRetry` and no runs have their own states; every text goes through `labels`.",
      },
      {
        type: "code",
        title: "TokenBudgetRun and TokenBudgetModel",
        content: `interface TokenBudgetRun {
  id: string;        // stable id; keeps the bar in place as new runs come in; used by activeRun
  tokens: number;    // tokens the run took; negative or NaN leaves the run out
  model?: string;    // id of one of models; unknown or missing is drawn in gray
  label?: string;    // name in the tip; labels.run(id) = "Run <id>" by default
}

type TokenBudgetModel = Pick<ModelOption, "id" | "name"> & {
  color?: string;    // any CSS color; by default the color of its position (1–5, then again)
};

// runs: oldest first, the latest last. Append new runs at the end as they finish.
// limit: tokens per run; 0, a negative number or NaN draws no limit and counts nothing as over.
layoutTokenBudget(runs, { limit, models, maxRuns, labels }) // the same numbers for your own views:
// { bars, average, overCount, limit, ceiling, limitHeight, legend, moreModels }
// bar: { id, run, label, tokens, modelId, modelName, tone, color, height, cut, over, overBy, clipped }`,
      },
      {
        type: "example",
        title: "Live: new runs come in on the right",
        previewId: "TokenBudget/live",
        code: `const [runs, setRuns] = useState<TokenBudgetRun[]>(initialRuns);
useEffect(
  () =>
    agent.onRunFinished((run) =>
      setRuns((list) => [...list, { id: run.id, tokens: run.usage.totalTokens, model: run.model }]),
    ),
  [],
);

<TokenBudget runs={runs} limit={250_000} models={models} title="Research agent tokens" onOpen={openReport} />`,
      },
      {
        type: "example",
        title: "Picked run linked to a table",
        previewId: "TokenBudget/linked",
        code: `const [active, setActive] = useState<string | null>("1213");

<TokenBudget
  runs={runs}
  limit={250_000}
  models={models}
  activeRun={active}
  onActiveRunChange={setActive}
  onRunClick={(run) => openRun(run.id)}
/>
<YourRunsTable runs={runs} highlighted={active} onHover={setActive} />`,
      },
      {
        type: "example",
        title: "Credits instead of tokens, every run within budget",
        previewId: "TokenBudget/credits",
        code: `<TokenBudget
  runs={creditRuns}
  limit={40}
  models={models}
  title="Support agent credits"
  formatTokens={(credits) => \`\${credits} cr\`}
  labels={{ title: "Credit budget", perRun: "avg / run", tokens: "Credits" }}
/>`,
      },
      {
        type: "example",
        title: "Narrow, 280px – a phone screen of 360px",
        previewId: "TokenBudget/narrow",
        code: `<div style={{ width: 280 }}>
  <TokenBudget runs={runs} limit={250_000} models={models} title="Research agent tokens" onOpen={openReport} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, no runs and error",
        previewId: "TokenBudget/states",
        code: `<TokenBudget runs={[]} limit={250_000} loading title="Research agent tokens" />
<TokenBudget runs={[]} limit={250_000} title="New agent" />
<TokenBudget runs={[]} limit={250_000} title="Research agent tokens" error="Could not load the runs of this agent." onRetry={reload} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  TokenBudget: {
    whenToUse: [
      "How many tokens an agent's runs take against a per-run limit – and which model burned them",
      "A dashboard tile next to other agent cards such as `TimeSplit` and `UsagePanel`, live as new runs come in",
      "Spotting the runs that blow the budget, to look at them one by one",
    ],
    whenNotToUse: [
      "How full the context window of one run is – use `ContextUsage` or `ContextBreakdown`",
      "Tokens and money over a day, a week or a month, by model, with limits that reset – use `UsagePanel`",
      "Where an agent's time went – use `TimeSplit`; the steps of one run in time – use `TraceWaterfall`",
      "The totals of one turn in the transcript – use `TurnSummary`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to Open and then into the runs, which are a single tab stop" },
      {
        keys: ["ArrowLeft", "ArrowRight"],
        action:
          "Walks the runs and shows each one's model, tokens and how far it went over; with no run picked ArrowLeft starts from the latest and ArrowRight from the oldest",
      },
      { keys: ["Home", "End"], action: "Jumps to the oldest and to the latest run" },
      { keys: ["Enter", "Space"], action: "Opens the picked run with `onRunClick`" },
      { keys: ["Escape"], action: "Lets go of the picked run" },
    ],
    accessibility: [
      "The component is a `section` named by its heading; the chart is a group named in words: `Tokens per run, 26 runs, 1 over the limit – arrow keys show each one`",
      "The runs are a single tab stop; the tip of the picked run is the chart's description and a polite live region, so each run is read as it is picked",
      "How many runs went over is said in words, not only in color, and announced politely when it changes",
      "The bars, the axis, the limit line and the legend repeat what the words say and are hidden from screen readers",
      "Text keeps a contrast of at least 4.5:1 in both looks and schemes, the over-limit text and the zero on the axis included; only the dot in the Limit pill is decorative",
      "Touch: a tap picks the nearest run, a second tap opens it; the whole slot of a run is its target and the chart is 56px tall. In forced colors the bars and keys keep their colors and the tile gets a border",
    ],
    motion: [
      "Bars grow up from the base when the tile appears (300ms on `--ae-ease`, 8ms apart, at most 160ms of delay)",
      "A new run comes in on the right and grows; the others glide to their new place in 320ms",
      "When the scale changes, the bars grow or shrink to their new heights and the limit line and its number slide to theirs in 320ms; the line and the number move by transform",
      "Picking a run fades the others back in 200ms; the tip appears in 160ms beside the run and stays inside the chart: it moves to the other side or slides in when it does not fit, and fits again when the chart changes width while a run is picked",
      "With `prefers-reduced-motion` everything changes at once; only the fade of the other bars stays",
    ],
    responsive: [
      "Fills the width of its container and adapts to that width, not to the window",
      "Below 420px of container width the Limit pill and its line step aside – the limit stays on the chart as a line and a number – the average gets smaller and the legend keys sit closer",
      "Bars are 5px and get thinner when many runs share a narrow chart; past `maxRuns` only the latest runs are shown, and the oldest fade out at the left edge",
      "The legend is one line: more than four models show three and `+n more`, and keys that do not fit the width are added to that count, so no model leaves the legend without a sign",
      "In Modern the tile keeps the size of every agent chart card – a 48px header and a 150px panel – while loading and when empty too; an error replaces the panel with one error row and Retry",
    ],
    notesForAi: [
      "Pass `runs` oldest first with the latest last and append each finished run from the real run event, not from a timer; keep the id of a run stable",
      "Pass `tokens` as the plain total of a run (input plus output, or what your budget counts); the component averages, scales and counts the runs over `limit` by itself",
      "Pass `models` in the order the colors should go – the model picker's `ModelOption[]` fits as it is – and set `run.model` to a model id; a run without a known model is drawn gray",
      "Keep 20–40 recent runs; `maxRuns` (40) cuts older ones off – this tile is a recent stretch, not a history",
      "Use `activeRun` and `onActiveRunChange` to highlight the same run in a table next to the tile, and `onRunClick` to open a run; `onOpen` only adds the Open button, the report it opens is yours. The kit has no runs table: `YourRunsTable` in the example is your own component",
      "In controlled mode the chart reports `null` through `onActiveRunChange` when the pointer leaves it, focus moves on or Escape is pressed; to keep a run pinned, ignore that `null` instead of passing it back to `activeRun`",
      "For credits or money set `formatTokens` and `labels` (`perRun`, `tokens`, `title`); for other languages set every text in `labels`",
      "Colors are the component tokens `--ae-token-budget-color-1` … `-5` and `--ae-token-budget-color-unknown`; the part over the limit is `--ae-token-budget-over-color` and its text `--ae-token-budget-over-text`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TokenBudget",
      description:
        "Modern: series colors follow the order shared by the kit charts – accent, violet, then yellow, cyan, orange – skipping pink, which marks the part over the limit here; the first model was green. Default is unchanged",
    },
    {
      name: "TokenBudget",
      description:
        "New dashboard tile with how many tokens an agent's runs take against a per-run limit: the average per run, one bar per run in its model's color with the part above the limit in the warning color, a limit line and `1 over budget` in words; a scale that leaves room above the 90th percentile and cuts outliers with a break, a legend of up to four models and `+n more`, the latest 40 runs fading out on the left, a picked run with a tip on hover, tap or the arrow keys (controlled with `activeRun`), `onRunClick`, Open, loading, empty and error states, labels for every text and 48 component tokens; Modern follows the affectUI token budget: a frame with a 48px header and a 28px tile, a 150px panel, an 18px average, a Limit pill and 5px bars",
    },
  ],
  components: ["TokenBudget"],
};

export const heights: UnitHeights = {
  "token-budget": "340px",
  "TokenBudget/live": "400px",
  "TokenBudget/linked": "370px",
  "TokenBudget/credits": "340px",
  "TokenBudget/narrow": "340px",
  "TokenBudget/states": "700px",
};
