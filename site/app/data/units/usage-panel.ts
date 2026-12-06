import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "UsagePanel",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import {
  UsagePanel,
  type DailyUsage,
  type ModelUsage,
  type UsageLimit,
  type UsagePeriod,
  type UsageSummary,
} from "@sinups/ai-kit";

const summary: UsageSummary = { tokens: 6_200_000, cost: 67.54, currency: "USD", requests: 1_284 };

const limits: UsageLimit[] = [
  // unit: "tokens" (default) | "requests" | "cost"; resetsAt: Date or ISO string
  { id: "session", label: "5-hour limit", used: 184, limit: 200, unit: "requests", resetsAt: "2026-12-04T18:00:00Z" },
  { id: "weekly", label: "Weekly limit", used: 6_200_000, limit: 10_000_000 },
  { id: "projects", label: "Projects", used: 12, limit: Infinity, unit: "requests" },
];

const models: ModelUsage[] = [
  { model: "Qwen 2.5 Coder 32B", tokens: 4_120_000, cost: 61.8 },
  { model: "Llama 3.3 70B", tokens: 1_830_000, cost: 5.49 },
];

const daily: DailyUsage[] = [
  { date: "2026-12-02", tokens: 760_000 },
  { date: "2026-12-03", tokens: 1_540_000 },
  { date: "2026-12-04", tokens: 1_070_000 },
];

export function Example({ onUpgrade }: { onUpgrade: () => void }) {
  const [period, setPeriod] = useState<UsagePeriod>("week");
  return (
    <UsagePanel
      period={period}
      onPeriodChange={setPeriod}
      summary={summary}
      limits={limits}
      models={models}
      daily={daily}
      action={<Button size="xs" variant="default" onClick={onUpgrade}>Upgrade</Button>}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Show token and cost usage for a day, week or month: period totals, usage split by model, usage per day and plan limits with reset countdowns. The Default look is a settings section: three totals, a list of limits, a model table and a bar per day. The Modern look is one card: the token total as the headline, one stacked bar with a legend for models, a column per day with the average, limits in columns and a footer. A limit is marked at `warnAt` (75%) and `dangerAt` (90%) with a colored bar and a named mark next to its title; `limit: Infinity` draws a dashed track without a percent. `action` adds a footer with one button and what is left of the tightest limit. The period switch appears only with `onPeriodChange`. Handles `loading` with skeletons, `error` with an optional retry, and an empty state. Types: `UsageSummary` is `{ tokens, cost?, currency?, requests? }`; `UsageLimit` is `{ id, label, used, limit, unit?: \"tokens\" | \"requests\" | \"cost\", resetsAt? }`; `ModelUsage` is `{ model, tokens, cost? }`; `DailyUsage` is `{ date, tokens, cost? }`. `labels` keys: `title`, `periods`, `periodLabel`, `tokens`, `cost`, `requests`, `limits`, `byModel`, `byDay`, `model`, `resetsIn(duration)`, `empty`, `emptyDescription`, `retry`, `loading`, `levelWarning`, `levelDanger`, `levelReached`, `unlimited`, `otherModels`, `share(percent)`, `average(tokens)`, `remaining(value, limit)`.",
      },
      {
        type: "example",
        title: "Wide",
        previewId: "UsagePanel/wide",
        code: `<UsagePanel period={period} onPeriodChange={setPeriod} summary={summary} limits={limits} models={modelUsage} daily={daily} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "UsagePanel/narrow",
        code: `<div style={{ width: 360 }}>
  <UsagePanel period={period} onPeriodChange={setPeriod} summary={summary} limits={limits} models={modelUsage} daily={daily} />
</div>`,
      },
      {
        type: "example",
        title: "Limit levels and the footer action",
        previewId: "UsagePanel/levels",
        code: `<UsagePanel
  period="month"
  summary={summary}
  limits={[
    { id: "seats", label: "Seats", used: 10, limit: 10, unit: "requests" },
    { id: "session", label: "5-hour limit", used: 184, limit: 200, unit: "requests", resetsAt },
    { id: "weekly", label: "Weekly limit", used: 7_800_000, limit: 10_000_000 },
    { id: "spend", label: "Pay-as-you-go", used: 12.4, limit: 50, unit: "cost" },
    { id: "projects", label: "Projects", used: 12, limit: Infinity, unit: "requests" },
  ]}
  action={<Button size="xs" onClick={addSeats}>Add seats</Button>}
/>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "UsagePanel/states",
        code: `<>
  <UsagePanel period="week" loading />
  <UsagePanel period="week" error="Could not load usage for this period" onRetry={reload} />
  <UsagePanel period="week" summary={{ tokens: 0 }} />
</>`,
      },
      {
        type: "example",
        title: "Long names, seven models, thirty days, another locale",
        previewId: "UsagePanel/long",
        code: `<ScrollArea w={360} h={660}>
  <UsagePanel
    period={period}
    onPeriodChange={setPeriod}
    locale="de-DE"
    currency="EUR"
    summary={summary}
    limits={limits}
    models={sevenModels}
    daily={thirtyDays}
    labels={{ title: "Verbrauch", periods: { day: "Tag", week: "Woche", month: "Monat" }, otherModels: "Weitere" }}
  />
</ScrollArea>`,
      },
      {
        type: "example",
        title: "Inside another card",
        previewId: "UsagePanel/plain",
        code: `<Paper withBorder p="md">
  <UsagePanel period="week" withTitle={false} withSurface={false} summary={summary} limits={limits} models={modelUsage} daily={daily} />
</Paper>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  UsagePanel: {
    whenToUse: [
      "Showing tokens and cost for a day, week or month, with plan limits, a split by model and a split by day",
      "A usage section in settings or an account page, or a standalone usage card with one upgrade action",
    ],
    whenNotToUse: [
      "How full the context window is right now – use `ContextUsage` or `ContextBreakdown`",
      "Tokens and time of one turn – use `TurnSummary`",
      "Warning before spending more – use `SpendThresholdNotice`",
      "A list of things with search and selection – use `EntityList`",
    ],
    keyboard: [
      { keys: ["Left", "Right", "Up", "Down"], action: "In the period switch: moves between day, week and month" },
      { keys: ["Tab"], action: "Modern look: enters the daily chart on the day visited last, the newest at first" },
      { keys: ["Left", "Right"], action: "In the daily chart: moves to the previous or next day and shows its value" },
      { keys: ["Home", "End"], action: "In the daily chart: jumps to the first or last day" },
    ],
    accessibility: [
      "The period switch is labelled by `labels.periodLabel`; section titles are headings",
      "Each limit bar is a `progressbar` named after the limit, with the used amount, the limit and the percent in `aria-valuetext`",
      "A limit past `warnAt` or `dangerAt` has a mark with a name next to its title (`labels.levelWarning`, `levelDanger`, `levelReached`), so the level is not carried by color alone",
      "The model table is labelled by its heading and its headers have `scope=\"col\"`; the stacked bar is `aria-hidden` because the legend next to it lists the same numbers",
      "Every column of the daily chart is a button named with the day and its tokens; only one of them is in the Tab order",
      "While loading, the skeletons are a `status` named `labels.loading` with `aria-busy`; an error is an `Alert` with a Retry button",
      "In forced colors the card gets an outline and bars use system colors",
    ],
    motion: [
      "The period switch's indicator slides; with `prefers-reduced-motion` it moves instantly",
      "After the period or the state changes, the new data fades in over 160 ms; with `prefers-reduced-motion` it appears at once",
      "Hovering a model in the legend or in the stacked bar dims the others over 150 ms; this is a color change and stays under reduced motion",
      "Skeletons stop pulsing under `prefers-reduced-motion`",
    ],
    responsive: [
      "Default look: totals sit in two columns, three from 520 px of the container's width; below 420 px the cost column of the model table folds under the token count",
      "Modern look: totals wrap as one line of text; limits take as many 128 px columns as fit; when the panel is 400 px wide or less they go one per row with the numbers next to the name, and the model legend drops the cost column; long model names are cut with an ellipsis and the numbers stay",
      "On touch screens legend rows and the columns of the daily chart are 40 px tall; tapping a column shows its day",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "The period switch appears only with `onPeriodChange`; fetch new data when it changes and pass it back. The component is controlled: there is no `defaultPeriod`",
      "A limit is marked at `warnAt` and `dangerAt` of its size (0.75 and 0.9 by default); the percent never reads 100% before the limit is used up",
      "Set `resetsAt` on a limit to show \"Resets in …\"; pass `now` in tests so the countdown is stable",
      "Pass `limit: Infinity` for a limit without an end; do not pass `0`",
      "`action` takes one button; the footer text next to it is computed from the limit closest to its end, so do not repeat it in the button",
      "Inside another card or a settings section with its own surface pass `withSurface={false}`, and `withTitle={false}` when the section already has a heading",
      "More than five models: the breakdown keeps the four largest and folds the rest into `labels.otherModels`; the Default table lists all of them",
      "With no tokens, limits, models or days it shows an empty state instead of zeros",
      "The heading has the weight and size of the other settings panel headings (`HooksPanel`, `TipsPanel`): `sm`/500 in the text color in Default, 15/24 in Modern; section titles under it stay `xs` and muted",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "UsagePanel",
      description:
        "Modern look: the panel is one card – a 15px heading, the token total as a 24px headline with cost and requests on the same line, one stacked bar with a legend for models (hovering a model dims the others), a column per day with the average and the value of the hovered or focused day, plan limits in columns with 4px bars under a hairline, 12px muted section labels in sentence case (tokens --ae-usage-panel-section-title-transform and --ae-usage-panel-section-title-letter-spacing; Default keeps the kit eyebrow). Both looks: a limit past warnAt or dangerAt gets a named mark next to its title, so the level is no longer carried by the bar color alone; limit bars read the used amount and the limit to screen readers; the percent never rounds to 100% before the end or to 0% after the start; limit: Infinity draws a dashed track without a percent; new data fades in over 160ms after the period changes; the Retry focus ring is no longer cut by the alert; the model table is labelled by its heading; skeletons are a named status; rows with the same model name or the same day no longer collide. Bar colors come from tokens and follow the accent. New: action (a footer with one button and what is left of the tightest limit), withSurface, nine label keys (loading, levelWarning, levelDanger, levelReached, unlimited, otherModels, share, average, remaining); 58 --ae-usage-panel-* tokens for looks",
    },
    {
      name: "UsagePanel",
      description:
        "Default change: Settings coherence: in Default the panel heading is `sm`/500 in the text color like the headings of `HooksPanel` and `TipsPanel` (was `xs` muted, the same as the Plan limits, By model and By day section titles under it); Modern is unchanged",
    },
  ],
  components: ["UsagePanel"],
};

export const heights: UnitHeights = {
  "usage-panel": "calc(720px + clamp(0px, calc((768px - 100vw) * 1000), 80px))",
  "UsagePanel/wide": "calc(720px + clamp(0px, calc((768px - 100vw) * 1000), 80px))",
  "UsagePanel/narrow": "800px",
  "UsagePanel/levels": "560px",
  "UsagePanel/states": "calc(420px + clamp(0px, calc((768px - 100vw) * 1000), 356px))",
  "UsagePanel/long": "940px",
  "UsagePanel/plain": "792px",
};
