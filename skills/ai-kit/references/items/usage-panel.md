# UsagePanel

UsagePanel shows token and cost usage per period with plan limits, reset countdowns, usage by model and per day.

- Page: https://sinups.github.io/ai-kit/docs/usage-panel
- Group: Settings
- Import: `import { UsagePanel } from "@sinups/ai-kit";`

### When to use

- Showing tokens and cost for a day, week or month, with plan limits, a split by model and a split by day
- A usage section in settings or an account page, or a standalone usage card with one upgrade action

### When not to use

- How full the context window is right now – use `ContextUsage` or `ContextBreakdown`
- Tokens and time of one turn – use `TurnSummary`
- Warning before spending more – use `SpendThresholdNotice`
- A list of things with search and selection – use `EntityList`

### Usage

```tsx
"use client";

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
}
```

### Notes

Show token and cost usage for a day, week or month: period totals, usage split by model, usage per day and plan limits with reset countdowns. The Default look is a settings section: three totals, a list of limits, a model table and a bar per day. The Modern look is one card: the token total as the headline, one stacked bar with a legend for models, a column per day with the average, limits in columns and a footer. A limit is marked at `warnAt` (75%) and `dangerAt` (90%) with a colored bar and a named mark next to its title; `limit: Infinity` draws a dashed track without a percent. `action` adds a footer with one button and what is left of the tightest limit. The period switch appears only with `onPeriodChange`. Handles `loading` with skeletons, `error` with an optional retry, and an empty state. Types: `UsageSummary` is `{ tokens, cost?, currency?, requests? }`; `UsageLimit` is `{ id, label, used, limit, unit?: "tokens" | "requests" | "cost", resetsAt? }`; `ModelUsage` is `{ model, tokens, cost? }`; `DailyUsage` is `{ date, tokens, cost? }`. `labels` keys: `title`, `periods`, `periodLabel`, `tokens`, `cost`, `requests`, `limits`, `byModel`, `byDay`, `model`, `resetsIn(duration)`, `empty`, `emptyDescription`, `retry`, `loading`, `levelWarning`, `levelDanger`, `levelReached`, `unlimited`, `otherModels`, `share(percent)`, `average(tokens)`, `remaining(value, limit)`.

### Examples

#### Wide

```tsx
<UsagePanel period={period} onPeriodChange={setPeriod} summary={summary} limits={limits} models={modelUsage} daily={daily} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <UsagePanel period={period} onPeriodChange={setPeriod} summary={summary} limits={limits} models={modelUsage} daily={daily} />
</div>
```

#### Limit levels and the footer action

```tsx
<UsagePanel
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
/>
```

#### Loading, error and empty

```tsx
<>
  <UsagePanel period="week" loading />
  <UsagePanel period="week" error="Could not load usage for this period" onRetry={reload} />
  <UsagePanel period="week" summary={{ tokens: 0 }} />
</>
```

#### Long names, seven models, thirty days, another locale

```tsx
<ScrollArea w={360} h={660}>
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
</ScrollArea>
```

#### Inside another card

```tsx
<Paper withBorder p="md">
  <UsagePanel period="week" withTitle={false} withSurface={false} summary={summary} limits={limits} models={modelUsage} daily={daily} />
</Paper>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| period (required) | `UsagePeriod` |  | Selected period |
| onPeriodChange | `(period: UsagePeriod) => void` |  | Called with the picked period; the period switch is hidden when omitted |
| periods | `UsagePeriod[]` | `['day', 'week', 'month']` | Periods offered by the switch, `day`, `week`, `month` by default |
| summary | `UsageSummary` |  | Totals of the period |
| limits | `UsageLimit[]` | `[]` | Plan limits with their progress; a limit of `Infinity` has no end |
| models | `ModelUsage[]` | `[]` | Usage split by model |
| daily | `DailyUsage[]` | `[]` | Usage per day |
| warnAt | `number` | `0.75` | Ratio of a limit at which it is marked as approaching its end, `0.75` by default |
| dangerAt | `number` | `0.9` | Ratio of a limit at which it is marked as close to its end, `0.9` by default |
| currency | `string` | `'USD'` | Currency of all costs, `USD` by default |
| loading | `boolean` | `false` | Shows skeletons instead of data |
| error | `React.ReactNode` |  | Error message shown instead of data |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| now | `Date` |  | Time used to compute reset countdowns, the current time by default |
| locale | `string` | `'en-US'` | Locale of numbers, costs, dates and durations, `en-US` by default |
| withTitle | `boolean` | `true` | Shows the heading, `true` by default |
| action | `React.ReactNode` |  | One action under the data, for example an upgrade button; adds a footer with what is left of the tightest limit |
| withSurface | `boolean` | `true` | Draws the surface the look gives the panel, `true` by default; pass `false` inside another card |
| labels | `Partial<UsagePanelLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right / Up / Down: In the period switch: moves between day, week and month
- Tab: Modern look: enters the daily chart on the day visited last, the newest at first
- Left / Right: In the daily chart: moves to the previous or next day and shows its value
- Home / End: In the daily chart: jumps to the first or last day

### Accessibility

- The period switch is labelled by `labels.periodLabel`; section titles are headings
- Each limit bar is a `progressbar` named after the limit, with the used amount, the limit and the percent in `aria-valuetext`
- A limit past `warnAt` or `dangerAt` has a mark with a name next to its title (`labels.levelWarning`, `levelDanger`, `levelReached`), so the level is not carried by color alone
- The model table is labelled by its heading and its headers have `scope="col"`; the stacked bar is `aria-hidden` because the legend next to it lists the same numbers
- Every column of the daily chart is a button named with the day and its tokens; only one of them is in the Tab order
- While loading, the skeletons are a `status` named `labels.loading` with `aria-busy`; an error is an `Alert` with a Retry button
- In forced colors the card gets an outline and bars use system colors

### Motion

- The period switch's indicator slides; with `prefers-reduced-motion` it moves instantly
- After the period or the state changes, the new data fades in over 160 ms; with `prefers-reduced-motion` it appears at once
- Hovering a model in the legend or in the stacked bar dims the others over 150 ms; this is a color change and stays under reduced motion
- Skeletons stop pulsing under `prefers-reduced-motion`

### Responsive behavior

- Default look: totals sit in two columns, three from 520 px of the container's width; below 420 px the cost column of the model table folds under the token count
- Modern look: totals wrap as one line of text; limits take as many 128 px columns as fit; when the panel is 400 px wide or less they go one per row with the numbers next to the name, and the model legend drops the cost column; long model names are cut with an ellipsis and the numbers stay
- On touch screens legend rows and the columns of the daily chart are 40 px tall; tapping a column shows its day
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The period switch appears only with `onPeriodChange`; fetch new data when it changes and pass it back. The component is controlled: there is no `defaultPeriod`
- A limit is marked at `warnAt` and `dangerAt` of its size (0.75 and 0.9 by default); the percent never reads 100% before the limit is used up
- Set `resetsAt` on a limit to show "Resets in …"; pass `now` in tests so the countdown is stable
- Pass `limit: Infinity` for a limit without an end; do not pass `0`
- `action` takes one button; the footer text next to it is computed from the limit closest to its end, so do not repeat it in the button
- Inside another card or a settings section with its own surface pass `withSurface={false}`, and `withTitle={false}` when the section already has a heading
- More than five models: the breakdown keeps the four largest and folds the rest into `labels.otherModels`; the Default table lists all of them
- With no tokens, limits, models or days it shows an empty state instead of zeros
- The heading has the weight and size of the other settings panel headings (`HooksPanel`, `TipsPanel`): `sm`/500 in the text color in Default, 15/24 in Modern; section titles under it stay `xs` and muted
