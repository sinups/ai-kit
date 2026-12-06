# ContextBreakdown

Shows what fills the context window, group by group.

- Page: https://sinups.github.io/ai-kit/docs/context-breakdown
- Group: Status
- Import: `import { ContextBreakdown } from "@sinups/ai-kit";`

### When to use

- A card or a settings page that shows what fills the context window, group by group
- Letting people free space: remove an attached file, compact one group, follow a suggestion
- The details of `ContextUsage`: pass `breakdown` there and this component is rendered for you

### When not to use

- One number for how full the context is – use `ContextUsage` without `breakdown`
- Spending and plan limits – use `UsagePanel`
- A log of what entered the context turn by turn – use `ContextEventRow`
- Nested data deeper than group and item: only two levels are shown

### Usage

```tsx
import React, { useState } from "react";
import { Paper } from "@mantine/core";
import { ContextBreakdown, type ContextBreakdownGroup } from "@sinups/ai-kit";

const initial: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 4_200 },
  {
    id: "files",
    label: "Files",
    items: [
      { id: "billing", label: "billing.ts", tokens: 21_300 },
      { id: "notes", label: "meeting-notes.md", tokens: 15_400 },
    ],
  },
  { id: "conversation", label: "Conversation", tokens: 108_600 },
];

export function Example({ compact }: { compact: () => Promise<number> }) {
  const [groups, setGroups] = useState(initial);

  const withCompact = groups.map((group) =>
    group.id === "conversation"
      ? {
          ...group,
          action: {
            label: "Compact",
            onClick: async () => {
              const tokens = await compact();
              setGroups((current) =>
                current.map((item) => (item.id === "conversation" ? { ...item, tokens } : item)),
              );
            },
          },
        }
      : group,
  );

  return (
    <Paper
      variant="card"
      p="md"
      pb={0}
      maw={420}
      style={{ "--ae-context-breakdown-tray-bleed": "var(--mantine-spacing-md)" } as React.CSSProperties}
    >
      <ContextBreakdown
        title="Context window"
        model="claude-sonnet-4-5"
        action={{ label: "New chat", onClick: () => setGroups(initial) }}
        groups={withCompact}
        total={200_000}
        defaultExpanded={["files"]}
        onRemoveItem={(groupId, itemId) =>
          setGroups((current) =>
            current.map((group) =>
              group.id === groupId
                ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
                : group,
            ),
          )
        }
      />
    </Paper>
  );
}
```

### Notes

Shows what fills the context window, group by group. A group is `{ id, label, tokens?, items?, color?, action? }`; `tokens` defaults to the sum of `items`, and an item is `{ id, label, tokens, description? }`. A group with `items` expands to them, largest first. `used` defaults to the sum of the groups and `total` is the window size. In the Default look the summary is one line above a stacked bar, and every row has a percent column. In the Modern look the summary is a large number with a percent tag, the bar is a field of 216 cells, and the footer shows the free space; pointing at a group or focusing it lights its cells, dims the others and shows its share. `warnAt` (0.8) and `dangerAt` (0.95) color the percent tag and the footer text. `title`, `model` and `modelIcon` add a heading row. `onRemoveItem(groupId, itemId)` adds a remove button to every item. A group `action` is `{ label, icon?, onClick }` and puts a button in the row; when `onClick` returns a promise the button is busy until it settles, and the freed tokens are shown and announced. `action` is `{ label, onClick }` for the footer button. `suggestions` is a list of `{ id?, severity: "info" | "warning" | "critical", title, description?, savings?, action? }`, sorted critical first, then by `savings`. `expanded` with `onExpandedChange` controls the open groups; `defaultExpanded` sets them once. `variant="compact"` is the form used inside `ContextUsage`: it hides item and suggestion descriptions and bar tooltips. `formatTokens(tokens)` writes every token count (`176k` and `1.2M` by default), for example `175.6K`. In a card, set `--ae-context-breakdown-tray-bleed` to the padding of the card and drop its bottom padding: the footer rule then runs edge to edge. `labels` replaces every text: `summary`, `summaryTotal`, `free`, `share`, `working`, `saved`, `removeItem`, `empty`, `suggestions`, `savings`, `bar`. The component draws no surface of its own: put it in a `Paper variant="card"` or a page section. Pure helpers exported by the package: `getGroupTokens`, `getBreakdownTotal`, `sortBreakdownItems`, `sortSuggestions`, `getGroupShade`.

### Examples

#### Context window: remove a file, compact a group

```tsx
<Paper
  variant="card"
  p="md"
  pb={0}
  w={420}
  style={{ "--ae-context-breakdown-tray-bleed": "var(--mantine-spacing-md)" }}
>
  <ContextBreakdown
    title="Context window"
    model="claude-sonnet-4-5"
    modelIcon={<IconSparkles size={12} />}
    groups={groups}
    total={200_000}
    defaultExpanded={["files"]}
    onRemoveItem={removeItem}
    formatTokens={(tokens) => `${Number((tokens / 1000).toFixed(1))}K`}
    action={{ label: "New chat", onClick: startNewChat }}
  />
</Paper>
```

#### Wide, with suggestions

```tsx
<ContextBreakdown
  groups={groups}
  total={200_000}
  suggestions={suggestions}
  defaultExpanded={["mcpTools"]}
/>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <ContextBreakdown groups={groups} total={200_000} suggestions={suggestions} />
</div>
```

#### Almost full

```tsx
<ContextBreakdown
  title="Context window"
  groups={groups}
  total={200_000}
  action={{ label: "New chat", onClick: startNewChat }}
/>
```

#### Empty

```tsx
<ContextBreakdown title="Context window" groups={[]} total={200_000} />
```

#### Long names and more than the window holds

```tsx
<ContextBreakdown
  title="Context window of the long-running migration agent"
  model="sonnet-4-extended-1m"
  groups={groups}
  total={1_000_000}
  defaultExpanded={["files"]}
  onRemoveItem={removeItem}
/>
```

#### Inside ContextUsage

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

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| groups (required) | `ContextBreakdownGroup[]` |  | Groups of the context, for example System, Tools, MCP tools, Agents, Memory files, Skills, Messages |
| total (required) | `number` |  | Context window size in tokens |
| used | `number` |  | Tokens in the context, the sum of `groups` by default |
| suggestions | `ContextSuggestion[]` | `[]` | Ways to free context, most severe first |
| variant | `'compact' \| 'full'` | `'full'` | `compact` fits the ContextUsage popover, `full` a settings page, `full` by default |
| defaultExpanded | `string[]` | `[]` | Ids of groups expanded on the first render |
| expanded | `string[]` |  | Ids of the expanded groups, makes the expansion controlled |
| onExpandedChange | `(expanded: string[]) => void` |  | Called with the ids of the expanded groups when a group is opened or closed |
| title | `React.ReactNode` |  | Heading above the summary, for example `Context window` |
| model | `React.ReactNode` |  | Model name shown as a tag next to the heading |
| modelIcon | `React.ReactNode` |  | Icon before the model name |
| warnAt | `number` | `0.8` | Ratio from which the usage reads as a warning, `0.8` by default |
| dangerAt | `number` | `0.95` | Ratio from which the usage reads as full, `0.95` by default |
| onRemoveItem | `(groupId: string, itemId: string) => void` |  | Adds a remove button to every item of a group; remove the item from `groups` in the handler |
| action | `ContextBreakdownAction` |  | Button in the footer, for example `New chat` |
| formatTokens | `(tokens: number) => string` | `formatTokenCount` | Writes a token count, `176k` and `1.2M` by default |
| labels | `Partial<ContextBreakdownLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through expandable groups, group actions, remove buttons, suggestion buttons and the footer button
- Enter / Space: On a group with items: expands or collapses it; on a button: runs it

### Accessibility

- The usage bar is one image named by `labels.bar` and the summary, for example `Context usage by group: 118k / 200k tokens · 59%`; its sections and the field of cells are hidden, because every number is in the rows below
- Expandable groups are buttons with `aria-expanded` and `aria-controls`; a closed list is `inert`
- A group with an `action` keeps its token count as the description of the group button
- After an item is removed focus moves to its group, not to the page
- A pending group action sets `aria-busy` on its button; `labels.working` and then `labels.saved` are announced through a polite status region
- A suggestion's severity is a color dot; screen readers hear it as hidden text before the title (`labels.severity`: `Critical`, `Warning`, `Info`)
- Truncated names carry the full text in `title`

### Motion

- A group unfolds in 420ms on `--ae-ease` and its chevron turns in 360ms
- Pointing at a group dims the other rows and cells in 220ms and scales its cells to 1.1
- The arrow of the footer button moves 2px on hover in 220ms
- A pending group action shows a spinner in its button; nothing else moves while it runs
- With `prefers-reduced-motion` groups open at once, cells do not scale and the spinner stands still; color changes stay

### Responsive behavior

- A single column that fits a 296px card; long names truncate and numbers keep their width
- The field of cells is 36 across and 24 across when it is narrower than 280px
- On a touch screen group rows are at least 40px high and suggestion buttons at least 40px
- Modern: rows 32px, items 28px, 13px text; Default: 26px rows with a percent column
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `used` defaults to the sum of the groups; pass it only when the model reports a different total
- Group colors come from `--ae-chart-1` to `--ae-chart-6` by position; set `color` on a group only to pin it
- `onRemoveItem` and group `action.onClick` must update `groups` themselves. Return the promise of the request from `action.onClick` and update `groups` before it resolves, so the freed tokens are reported
- Catch errors inside `action.onClick`; a rejected promise only clears the busy state
- Wrap it in `Paper variant="card"` for a standalone card; the component has no surface of its own
- Use `expanded` and `onExpandedChange` to control open groups, or `defaultExpanded` to open some once
- In a `Paper` card set `--ae-context-breakdown-tray-bleed` to the card padding and `pb={0}`, so the footer rule meets both edges; inside `ContextUsage` this is already done
- `formatTokens` changes every count, including the ones in `labels` templates
- Translate with `labels`; `summary` takes `{used}`, `{total}`, `{percent}`, `share` takes `{label}` and `{percent}`, `free`, `saved` and `savings` take `{tokens}`; `severity` is a full `{ info, warning, critical }` object
- A suggestion is `{ id?, severity: 'info' | 'warning' | 'critical', title, description?, savings?, action?: { label, onClick } }`; suggestions are sorted critical first, then by `savings`
