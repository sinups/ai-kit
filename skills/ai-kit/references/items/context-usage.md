# ContextUsage

ContextUsage is a compact ring showing how full the context window is, with a per-segment breakdown and a compact action near the limit.

- Page: https://sinups.github.io/ai-kit/docs/context-usage
- Group: Status
- Import: `import { ContextUsage } from "@sinups/ai-kit";`

### When to use

- A small ring by the composer showing how full the context window is
- Offering to compact the conversation once usage is high

### When not to use

- A full page of what fills the context – use `ContextBreakdown`
- Spending and plan limits – use `UsagePanel`

### Usage

```tsx
import { ContextUsage, InputBar } from "@sinups/ai-kit";

export function Example() {
  return (
    <InputBar
      status="ready"
      onSend={send}
      onStop={stop}
      rightActions={
        <ContextUsage
          used={168_000}
          total={200_000}
          segments={[
            { label: "System prompt", value: 4200 },
            { label: "Tools", value: 18_600 },
            { label: "Messages", value: 145_200 },
          ]}
          onCompact={compact}
        />
      }
    />
  );
}
```

### Notes

Show how full the context window is. The ring is split by segments below warnAt (80%), turns yellow at warnAt and red at dangerAt (95%). Hover or click opens the breakdown; with onCompact the details offer to compact the conversation once usage is high. `labels.breakdown.summary` writes the totals line — the one above the groups, and the only line shown when you pass no `breakdown` — so the wording and the language of "125k of 200k used" are yours. Sized to sit in InputBar rightActions.

### Examples

#### Usage levels

```tsx
<>
  <ContextUsage used={45_200} total={200_000} segments={segments} withLabel />
  <ContextUsage used={168_000} total={200_000} withLabel onCompact={compact} />
  <ContextUsage used={194_000} total={200_000} withLabel onCompact={compact} />
</>
```

#### Inside InputBar

```tsx
<InputBar
  status="ready"
  onSend={handleSend}
  onStop={handleStop}
  contentWidth="100%"
  rightActions={
    <ContextUsage used={used} total={200_000} segments={segments} onCompact={compact} />
  }
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| used (required) | `number` |  | Tokens currently in the context window |
| total (required) | `number` |  | Context window size in tokens |
| segments | `ContextUsageSegment[]` |  | Breakdown of `used`, for example system prompt, tools and messages |
| breakdown | `ContextBreakdownGroup[]` |  | Detailed groups shown in the details instead of `segments`, expandable to their items |
| suggestions | `ContextSuggestion[]` |  | Ways to free context, shown under the breakdown |
| warnAt | `number` | `0.8` | Ratio at which the ring turns to the warning color, `0.8` by default |
| dangerAt | `number` | `0.95` | Ratio at which the ring turns to the danger color, `0.95` by default |
| size | `number` | `20` | Ring size in px, `20` by default |
| withLabel | `boolean` |  | Shows the percentage next to the ring, `false` by default |
| onCompact | `() => void` |  | Renders the compact button in the details once usage reaches `warnAt` |
| ariaLabel | `string` | `'Context usage'` | Accessible label of the trigger, `Context usage` by default |
| labels | `Partial<ContextUsageLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: Opens or closes the details; opened this way, focus is trapped inside
- Escape: Closes the details and returns focus to the ring

### Accessibility

- The ring is a button named `Context usage: 64%` with `aria-expanded`
- Warning and danger levels change the ring color; the percentage is always in the button name and the details text
- Pass `withLabel` to show the percentage next to the ring for sighted users too

### Motion

- The details open with the kit's popover animation; with `prefers-reduced-motion` they appear at once

### Responsive behavior

- Sized to sit in `InputBar` `rightActions`; the details are at most 340px wide and stay inside the viewport
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `used` and `total` in tokens; `warnAt` and `dangerAt` are ratios (0.8 and 0.95)
- Pass `breakdown` and `suggestions` to show `ContextBreakdown` in the details; `segments` is the simpler flat list
- `onCompact` adds a compact button once usage reaches `warnAt`
