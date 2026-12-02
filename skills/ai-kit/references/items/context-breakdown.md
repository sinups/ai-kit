# ContextBreakdown

Show what fills the context window, group by group: a stacked usage bar, one row per group with tokens and percent, and optional suggestions to free space.

- Page: https://sinups.github.io/ai-kit/docs/context-breakdown
- Group: Status
- Import: `import { ContextBreakdown } from "@sinups/ai-kit";`

### When to use

- A settings or usage page that shows what fills the context, group by group
- Suggestions to free space, each with an action

### When not to use

- Inside a chat – pass `breakdown` to `ContextUsage` and the ring shows this in its details
- Spending and plan limits – use `UsagePanel`

### Usage

```tsx
import {
  ContextBreakdown,
  type ContextBreakdownGroup,
  type ContextSuggestion,
} from "@sinups/ai-kit";

const groups: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 6_200 },
  {
    id: "mcpTools",
    label: "MCP tools",
    items: [
      { id: "postgres", label: "postgres", tokens: 11_800, description: "14 tools" },
      { id: "git", label: "git", tokens: 4_300, description: "9 tools" },
    ],
  },
  { id: "messages", label: "Messages", tokens: 71_500 },
];

export function Example({ disableServers }: { disableServers: () => void }) {
  const suggestions: ContextSuggestion[] = [
    {
      severity: "warning",
      title: "Disable unused MCP servers",
      savings: 11_800,
      action: { label: "Review", onClick: disableServers },
    },
  ];

  return (
    <ContextBreakdown
      groups={groups}
      total={200_000}
      suggestions={suggestions}
      defaultExpanded={["mcpTools"]}
    />
  );
}
```

### Notes

Show what fills the context window, group by group: a stacked usage bar, one row per group with tokens and percent, and optional suggestions to free space. A group with `items` expands to its items, sorted by tokens. `used` defaults to the sum of the groups. Suggestions are sorted critical first, then by `savings`; each can carry an action button. Use `variant="full"` (default) on a settings or usage page and `variant="compact"` in a popover: compact hides item and suggestion descriptions and bar tooltips. You rarely render it directly inside a chat: pass `breakdown` and `suggestions` to ContextUsage and the ring shows this component in its details. The layout is a single column and fits a 360px widget. Related pure helpers exported by the package: `getGroupTokens`, `getBreakdownTotal`, `sortBreakdownItems`, `sortSuggestions`, `getGroupShade`.

### Examples

#### Wide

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

#### Inside ContextUsage

```tsx
<ContextUsage
  used={120_500}
  total={200_000}
  breakdown={groups}
  suggestions={suggestions}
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
| labels | `Partial<ContextBreakdownLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On a group with items: expands or collapses it; on a suggestion action: runs it

### Accessibility

- The usage bar is named by `labels.bar`
- Expandable groups are buttons with `aria-expanded` and `aria-controls`
- A suggestion's severity is a color dot hidden from screen readers – say the urgency in its `title`

### Motion

- Groups unfold with Mantine `Collapse` and the chevron turns; under the kit theme `prefers-reduced-motion` makes the unfold instant

### Responsive behavior

- A single column that fits a 360px widget
- `variant="compact"` hides item and suggestion descriptions and bar tooltips for popovers
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `used` defaults to the sum of the groups; `total` is the window size
- Suggestions are sorted critical first, then by `savings`
- Use `defaultExpanded` with group ids to open groups on the first render
