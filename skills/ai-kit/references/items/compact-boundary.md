# CompactBoundary

CompactBoundary marks where earlier conversation history was replaced with a summary, with token counts and an expandable summary.

- Page: https://sinups.github.io/ai-kit/docs/compact-boundary
- Group: Status
- Import: `import { CompactBoundary } from "@sinups/ai-kit";`

### When to use

- Marking where earlier history was replaced by a summary
- Letting people read the summary that replaced it

### When not to use

- Choosing where to summarize – use `RewindDialog` with `onSummarize`
- Showing context usage – use `ContextUsage`

### Usage

```tsx
import { CompactBoundary } from "@sinups/ai-kit";

export function Example() {
  return (
    <CompactBoundary
      tokensBefore={182_400}
      tokensAfter={12_300}
      summary={"- Migrated the upload client\n- Tests for backoff are green"}
    />
  );
}
```

### Notes

Mark the place where earlier history was replaced by a summary. MessageList renders it automatically for a { type: "compaction", summary, tokensBefore, tokensAfter } part, including inside a system message; the summary opens on click.

### Examples

#### With summary

```tsx
<CompactBoundary tokensBefore={182_400} tokensAfter={12_300} summary={summary} />
```

#### Without summary

```tsx
<>
  <CompactBoundary tokensAfter={9_800} />
  <CompactBoundary label="History trimmed" />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| summary | `string` |  | Summary that replaced the compacted history, rendered as markdown when expanded |
| tokensBefore | `number` |  | Context size before compaction, in tokens |
| tokensAfter | `number` |  | Context size after compaction, in tokens |
| direction | `'from' \| 'up-to'` |  | Which side of the boundary was summarized, picks the default label |
| userContext | `string` |  | What the user asked the summary to keep, shown with the summary |
| label | `string` |  | Divider text that replaces the one picked from `labels` by `direction` |
| defaultExpanded | `boolean` | `false` | Show the summary on mount, `false` by default |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter for code blocks in the summary |
| labels | `Partial<CompactBoundaryLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the divider label: shows or hides the summary

### Accessibility

- When there is a summary, the label is a button with `aria-expanded`
- Token change is written as text (`182k → 12.3k tokens`)

### Motion

- The summary unfolds over 150 ms with Mantine `Collapse` and the chevron turns; under the kit theme `prefers-reduced-motion` makes the unfold instant

### Responsive behavior

- The divider label truncates in narrow widths
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "compaction", summary, tokensBefore, tokensAfter }` – the list renders it, also inside a system message
- `direction` picks the label (`Summarized from here`, `Summarized up to here`); `userContext` shows what the summary was asked to keep
