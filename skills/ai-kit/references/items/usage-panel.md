# UsagePanel

UsagePanel shows token and cost usage per period with plan limits, reset countdowns, usage by model and per day.

- Page: https://sinups.github.io/ai-kit/docs/usage-panel
- Group: Settings
- Import: `import { UsagePanel } from "@sinups/ai-kit";`

### When to use

- Showing tokens and cost for a day, week or month, with plan limits, a split by model and a split by day
- A usage section in settings or an account page

### When not to use

- How full the context window is right now – use `ContextUsage` or `ContextBreakdown`
- Tokens and time of one turn – use `TurnSummary`
- Warning before spending more – use `SpendThresholdNotice`

### Usage

```tsx
"use client";

import { useState } from "react";
import { UsagePanel, type UsagePeriod } from "@sinups/ai-kit";

export function Example() {
  const [period, setPeriod] = useState<UsagePeriod>("week");
  return (
    <UsagePanel
      period={period}
      onPeriodChange={setPeriod}
      summary={{ tokens: 6_200_000, cost: 67.54, requests: 1_284 }}
      limits={[{ id: "weekly", label: "Weekly limit", used: 6_200_000, limit: 10_000_000, resetsAt: nextReset }]}
      models={[{ model: "Qwen 2.5 Coder 32B", tokens: 4_120_000, cost: 61.8 }]}
      daily={dailyUsage}
    />
  );
}
```

### Notes

Show token and cost usage for a day, week or month: period totals, plan limits with progress bars and reset countdowns, usage split by model and usage per day. Limit bars turn yellow at `warnAt` (75%) and red at `dangerAt` (90%). The period switch appears only with `onPeriodChange`. Handles `loading` with skeletons and `error` with an optional retry.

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

#### Loading and error

```tsx
<>
  <UsagePanel period="week" loading />
  <UsagePanel period="week" error="Could not load usage for this period" onRetry={reload} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| period (required) | `UsagePeriod` |  | Selected period |
| onPeriodChange | `(period: UsagePeriod) => void` |  | Called with the picked period; the period switch is hidden when omitted |
| periods | `UsagePeriod[]` | `['day', 'week', 'month']` | Periods offered by the switch, `day`, `week`, `month` by default |
| summary | `UsageSummary` |  | Totals of the period |
| limits | `UsageLimit[]` | `[]` | Plan limits with their progress |
| models | `ModelUsage[]` | `[]` | Usage split by model |
| daily | `DailyUsage[]` | `[]` | Usage per day, rendered as horizontal bars |
| warnAt | `number` | `0.75` | Ratio of a limit at which its bar turns yellow, `0.75` by default |
| dangerAt | `number` | `0.9` | Ratio of a limit at which its bar turns red, `0.9` by default |
| currency | `string` | `'USD'` | Currency of all costs, `USD` by default |
| loading | `boolean` | `false` | Shows skeletons instead of data |
| error | `React.ReactNode` |  | Error message shown instead of data |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| now | `Date` |  | Time used to compute reset countdowns, the current time by default |
| locale | `string` | `'en-US'` | Locale of numbers, costs, dates and durations, `en-US` by default |
| withTitle | `boolean` | `true` | Shows the heading, `true` by default |
| labels | `Partial<UsagePanelLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right: In the period switch: moves between day, week and month

### Accessibility

- The period switch is labelled by `labels.periodLabel`; section titles are headings
- Each limit bar is labelled with the limit name, and the numbers and percent are written next to it
- Daily bars carry the day and token count in their `aria-label`; the per-model bars are `aria-hidden` because the table already has the numbers
- While loading, the skeleton container has `aria-busy`; an error is an `Alert` with a Retry button

### Motion

- The period switch's indicator slides; with `prefers-reduced-motion` it moves instantly

### Responsive behavior

- Totals sit in two columns, three from 520 px of the container's width
- Below 420 px the cost column of the model table folds under the token count
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The period switch appears only with `onPeriodChange`; fetch new data when it changes and pass it back
- Limit bars turn yellow at `warnAt` and red at `dangerAt` of the limit (0.75 and 0.9 by default)
- Set `resetsAt` on a limit to show "Resets in …"; pass `now` in tests so the countdown is stable
- With no tokens, limits, models or days it shows an empty state instead of zeros
