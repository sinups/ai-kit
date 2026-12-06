# ContextUsage

ContextUsage is a compact ring showing how full the context window is, with a per-segment breakdown and a compact action near the limit.

- Page: https://sinups.github.io/ai-kit/docs/context-usage
- Group: Status
- Import: `import { ContextUsage } from "@sinups/ai-kit";`

### When to use

- A small ring by the composer or in a chat header that shows how full the context window is
- Offering to compact the conversation once usage is high
- A quick look at what fills the context without leaving the chat: pass `breakdown`

### When not to use

- A page or a card that shows what fills the context – use `ContextBreakdown`
- One percentage with no details behind it – use Mantine `Progress` or `RingProgress`
- Spending and plan limits – use `UsagePanel`
- The mark in the transcript where a conversation was compacted – use `CompactBoundary`

### Usage

```tsx
import { useState } from "react";
import {
  ContextUsage,
  InputBar,
  getBreakdownTotal,
  type ContextBreakdownGroup,
} from "@sinups/ai-kit";

const initial: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 4_200 },
  { id: "tools", label: "Tools", tokens: 12_800 },
  {
    id: "files",
    label: "Files",
    items: [
      { id: "schema", label: "schema.prisma", tokens: 9_400 },
      { id: "billing", label: "billing.ts", tokens: 21_300 },
    ],
  },
  { id: "conversation", label: "Conversation", tokens: 108_600 },
];

export function Composer({
  onSend,
  onStop,
}: {
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [groups, setGroups] = useState(initial);
  return (
    <InputBar
      status="ready"
      onSend={(message) => onSend(message.content)}
      onStop={onStop}
      rightActions={
        <ContextUsage
          used={getBreakdownTotal(groups)}
          total={200_000}
          breakdown={groups}
          title="Context window"
          model="claude-sonnet-4-5"
          withLabel
          onRemoveItem={(groupId, itemId) =>
            setGroups((current) =>
              current.map((group) =>
                group.id === groupId
                  ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
                  : group,
              ),
            )
          }
          action={{ label: "New chat", onClick: () => setGroups(initial) }}
        />
      }
    />
  );
}
```

### Notes

A small ring that shows how full the context window is. `used` and `total` are tokens. Below `warnAt` (0.8) the ring is split by `segments` or by the groups of `breakdown`; from `warnAt` it takes the warning color and from `dangerAt` (0.95) the danger color. Hover or click opens the details. `segments` is a flat list of `{ label, value, color? }`. `breakdown` takes `ContextBreakdownGroup[]` and shows `ContextBreakdown` in the details, 340px wide (400px in the Modern look) and never wider than the screen; `suggestions`, `title`, `model`, `modelIcon`, `action` and `onRemoveItem` are passed on to it: a suggestion is `ContextSuggestion` `{ id?, severity: "info" | "warning" | "critical", title, description?, savings?, action?: { label, onClick } }`, `action` is `ContextBreakdownAction` `{ label, onClick }` for the footer button, and `onRemoveItem(groupId, itemId)` adds a remove button to every item. `onCompact` adds a compact button once usage reaches `warnAt`. It may return a promise: the button stays busy until the promise settles, and the freed tokens are announced. Update `used` inside `onCompact`; when the level drops below `warnAt` the button goes away and focus is already back on the ring. `withLabel` shows the percentage next to the ring and `size` sets the ring in px (20 by default). `labels` replaces the texts: `compact`, `compacting`, `compacted`, `warning`, `danger`, and `breakdown` for the labels of `ContextBreakdown`; `labels.breakdown.summary` also writes the totals line shown without `breakdown`. `ariaLabel` names the ring. `defaultOpened` shows the details on the first render without moving focus into them; `opened` with `onOpenChange(opened)` makes them controlled, for example to open them from a warning elsewhere. `formatTokens(tokens)` writes every token count here and in the breakdown (`176k` and `1.2M` by default). `disabled` dims the ring to half opacity, takes it out of the Tab order, and keeps the details closed on click and hover, even while `opened` is `true`. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. Sized to sit in `InputBar` `rightActions`.

### Examples

#### Open over the composer

```tsx
<InputBar
  status="ready"
  onSend={send}
  onStop={stop}
  rightActions={
    <ContextUsage
      used={used}
      total={200_000}
      breakdown={groups}
      title="Context window"
      model="claude-sonnet-4-5"
      modelIcon={<IconSparkles size={12} />}
      onRemoveItem={removeItem}
      action={{ label: "New chat", onClick: startNewChat }}
      formatTokens={(tokens) => `${Number((tokens / 1000).toFixed(1))}K`}
      withLabel
    />
  }
/>
```

#### Usage levels

```tsx
<>
  <ContextUsage used={45_200} total={200_000} segments={segments} withLabel />
  <ContextUsage used={168_000} total={200_000} withLabel onCompact={compact} />
  <ContextUsage used={194_000} total={200_000} withLabel onCompact={compact} />
  <ContextUsage used={0} total={200_000} withLabel />
</>
```

#### With a breakdown

```tsx
<ContextUsage
  used={117_900}
  total={200_000}
  breakdown={groups}
  suggestions={suggestions}
  title="Context window"
  model="sonnet-4"
  withLabel
/>
```

#### Compacting

```tsx
const [used, setUsed] = useState(176_000);

<ContextUsage
  used={used}
  total={200_000}
  withLabel
  onCompact={async () => {
    const next = await compactConversation();
    setUsed(next.used);
  }}
/>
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
| onCompact | `() => void \| Promise<void>` |  | Renders the compact button in the details once usage reaches `warnAt`; a returned promise keeps the button busy until it settles |
| action | `ContextBreakdownAction` |  | Button in the footer of the breakdown, for example `New chat` |
| onRemoveItem | `(groupId: string, itemId: string) => void` |  | Adds a remove button to every item of the breakdown |
| title | `React.ReactNode` |  | Heading of the breakdown, for example `Context window` |
| model | `React.ReactNode` |  | Model name shown as a tag next to the heading |
| modelIcon | `React.ReactNode` |  | Icon before the model name |
| ariaLabel | `string` | `'Context usage'` | Accessible label of the trigger, `Context usage` by default |
| defaultOpened | `boolean` | `false` | Opens the details on the first render without moving focus into them, `false` by default |
| opened | `boolean` |  | Whether the details are shown, makes them controlled |
| onOpenChange | `(opened: boolean) => void` |  | Called with the next open state when the ring is pressed, pointed at or the details are dismissed |
| formatTokens | `(tokens: number) => string` | `formatTokenCount` | Writes a token count, `176k` and `1.2M` by default; also used by the breakdown |
| labels | `Partial<ContextUsageLabels>` |  | Overrides of the default English labels |
| disabled | `boolean` |  | Turns the ring off: it is dimmed, skipped by Tab and the details do not open on click or hover. Inside a disabled `InputBar` it is on by default; pass `false` to keep the details available there. |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: Opens or closes the details; opened this way, focus is kept inside them. On details opened by the pointer, by `defaultOpened` or by the host through `opened`, moves the focus into them instead of closing them
- Tab: Moves through the groups, the remove buttons, the suggestion buttons and the compact button inside the details
- Escape: In the details or on the ring: closes the details and returns focus to the ring, without closing a modal around it

### Accessibility

- The ring is a button named `Context usage: 64%` with `aria-expanded`; `ariaLabel` replaces the words before the colon
- The details are a `dialog` named by the ring
- Reaching `warnAt` or `dangerAt`, a compaction in progress and the tokens it freed are announced through a polite status region; the texts come from `labels`
- The level is never color alone: the percentage is in the button name and in the details
- The compact button moves focus to the ring before it runs, so focus is not lost when the button goes away
- Warning and danger text uses `--ae-warning` and `--ae-danger`, which keep 4.5:1 on the surface in both schemes

### Motion

- The details open with the kit popover animation, 220ms on `--ae-ease`
- The ring background changes color in 150ms on hover
- A pending `onCompact` shows a spinner in the button; it is the only moving part
- With `prefers-reduced-motion` the details appear at once and the spinner stands still

### Responsive behavior

- The ring is 28px in the Default look and 32px in the Modern look; in the Modern look its hover area has the 8px field radius of the attach and send buttons next to it; on a touch screen the target is at least 40px
- Details with a `breakdown` are 340px wide (400px in Modern) and shrink to the screen width minus 32px; other details never exceed that width either. Near the edge of the screen the details move in so 16px stay free on that side
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass `used` and `total` in tokens from the real usage of the last model response; `warnAt` and `dangerAt` are ratios (0.8 and 0.95)
- `segments` is `{ label, value, color? }[]`. `breakdown` is `ContextBreakdownGroup[]` and replaces `segments` in the details
- `suggestions` is `ContextSuggestion[]`: `{ id?, severity: 'info' | 'warning' | 'critical', title, description?, savings?, action?: { label, onClick } }`. `action` is `ContextBreakdownAction`: `{ label, onClick }`
- Leave out `opened` and `onOpenChange` unless the host opens the details from elsewhere; hover and click on the ring work without them
- Percents are whole numbers; a share above 0 and under 1% reads `<1%` and one above 99% that is not full reads `>99%`, so `100%` always means the window is full
- `onCompact` must update `used` itself. Return the promise of the request so the button shows the busy state; when usage falls below `warnAt` the button disappears
- Do not render a second compact button next to the ring; the details already have one
- Translate with `labels` (`compact`, `compacting`, `compacted`, `warning`, `danger`, `breakdown`) and `ariaLabel`
- Use `defaultOpened` only for a demo or a first-run hint; it never takes focus. To open the details from elsewhere, pass `opened` and update it in `onOpenChange`, otherwise the ring cannot close them. Details opened through `opened` or `defaultOpened` do not take the focus either; only a click on the ring moves focus into them
- The details pick their side when they open and keep it while open: opened while the ring is off screen, for example with `defaultOpened` far down a long page, they can stay below the ring although there is room above. Open them when the ring is on screen
- In controlled mode the host may close the details itself (`opened={false}` after an action) or decline an open: the next click on the ring asks to open again with `onOpenChange(true)`, and only a click opens them with a focus trap
- `InputBar` `onSend` receives `{ role: "user", content }`, not a string: pass `(message) => onSend(message.content)` when your handler takes text
- Pass `formatTokens` once to change how counts read (for example `175.6K`); it reaches the breakdown too, so do not format numbers inside `labels`
