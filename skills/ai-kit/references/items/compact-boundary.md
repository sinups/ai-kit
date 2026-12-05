# CompactBoundary

CompactBoundary marks where earlier conversation history was replaced with a summary, with token counts and an expandable summary.

- Page: https://sinups.github.io/ai-kit/docs/compact-boundary
- Group: Status
- Import: `import { CompactBoundary } from "@sinups/ai-kit";`

### When to use

- Marking the place in a transcript where earlier history was replaced by a summary
- Letting people read the summary and what it was asked to keep, without leaving the chat

### When not to use

- Showing how full the context window is – use `ContextUsage`
- Showing what fills the context, group by group – use `ContextBreakdown`
- Choosing where to summarize – use `RewindDialog` with `onSummarize`
- A plain section break without a summary or token change – use Mantine `Divider`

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

A divider in the transcript that marks where earlier history was replaced by a summary. MessageList renders it for a `{ type: "compaction", summary, tokensBefore, tokensAfter, direction, userContext }` part, also inside a system message. The label is picked by `direction` (`History summarized`, `Summarized from here`, `Summarized up to here`) or set with `label`; the token change (`182k → 12.3k tokens`) follows it and stays visible when the label is cut short. `tokensBefore` is shown only together with `tokensAfter`, and a size that is not a finite number is left out. With a `summary` or `userContext` the label is a button that unfolds the summary under the divider; `defaultExpanded` opens it on mount, and `expanded` with `onExpandedChange` hands the state to the host, for example to open the summary from a link. `labels` replaces the texts: `summarized`, `summarizedFrom`, `summarizedUpTo`, `tokens` (a template with `{tokens}`) and `userContext`. In the Modern look the summary is muted 13px text indented under the label, and the chevron is subtle.

### Examples

#### With summary

```tsx
<CompactBoundary tokensBefore={182_400} tokensAfter={12_300} summary={summary} />
```

#### Open with kept context

```tsx
<CompactBoundary
  tokensBefore={182_400}
  tokensAfter={12_300}
  userContext="Decisions about the upload retry policy"
  summary={summary}
  defaultExpanded
/>
```

#### Without summary

```tsx
<>
  <CompactBoundary tokensAfter={9_800} />
  <CompactBoundary label="History trimmed" />
</>
```

#### Directions

```tsx
<>
  <CompactBoundary direction="up-to" tokensBefore={182_400} tokensAfter={12_300} summary={summary} />
  <CompactBoundary direction="from" tokensAfter={31_000} userContext="Failing test names" />
  <CompactBoundary direction="from" tokensBefore={96_000} tokensAfter={8_200} />
</>
```

#### Long label in a narrow column

```tsx
<CompactBoundary
  label="Summarized everything before the migration of the upload client"
  tokensBefore={1_240_000}
  tokensAfter={48_000}
  summary={summary}
/>
```

#### In a chat

```tsx
<MessageList
  status="ready"
  messages={[
    {
      id: "s1",
      role: "system",
      parts: [
        {
          type: "compaction",
          summary,
          tokensBefore: 182_400,
          tokensAfter: 12_300,
          direction: "up-to",
          userContext: "Decisions about the upload retry policy",
        },
      ],
    },
    ...rest,
  ]}
/>
```

#### Controlled

```tsx
const [expanded, setExpanded] = useState(false);

<>
  <Button size="xs" variant="default" onClick={() => setExpanded((open) => !open)}>
    {expanded ? "Hide summary" : "Show summary"}
  </Button>
  <CompactBoundary
    tokensBefore={182_400}
    tokensAfter={12_300}
    summary={summary}
    expanded={expanded}
    onExpandedChange={setExpanded}
  />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| summary | `string` |  | Summary that replaced the compacted history, rendered as markdown when expanded |
| tokensBefore | `number` |  | Context size before compaction, in tokens; shown only together with `tokensAfter`, left out when not a finite number |
| tokensAfter | `number` |  | Context size after compaction, in tokens; the token change is left out when it is not a finite number |
| direction | `'from' \| 'up-to'` |  | Which side of the boundary was summarized, picks the default label |
| userContext | `string` |  | What the user asked the summary to keep, shown with the summary |
| label | `string` |  | Divider text that replaces the one picked from `labels` by `direction` |
| defaultExpanded | `boolean` | `false` | Show the summary on mount, `false` by default |
| expanded | `boolean` |  | Controlled state of the summary; pair it with `onExpandedChange` |
| onExpandedChange | `(expanded: boolean) => void` |  | Called when the person shows or hides the summary |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter for code blocks in the summary |
| labels | `Partial<CompactBoundaryLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the divider label when there is a summary
- Enter / Space: On the divider label: shows or hides the summary

### Accessibility

- With a summary, the label is a button with `aria-expanded` and `aria-controls` pointing at the summary
- The closed summary is `inert` and `aria-hidden`, so Tab and screen readers skip it
- The token change is text (`182k → 12.3k tokens`) inside the button name; the chevron is `aria-hidden`

### Motion

- The summary unfolds on the kit curve `--ae-ease`: height in 420 ms, opacity in 240 ms; the chevron turns in 360 ms
- The label color changes in 150 ms on hover with a mouse
- With `prefers-reduced-motion` the summary, the chevron and the color switch instantly

### Responsive behavior

- Only the label truncates in a narrow column; the token change stays whole next to it
- On touch screens the label button is at least 40px high
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "compaction", summary, tokensBefore, tokensAfter }` – MessageList renders it, also inside a system message
- `direction` picks the label (`Summarized from here`, `Summarized up to here`); `userContext` shows what the summary was asked to keep
- Pass both `tokensBefore` and `tokensAfter` from the compaction result; `tokensBefore` alone is not shown, and a size that is not a finite number is left out rather than printed as `NaN`
- The `userContext` line reads `labels.userContext` followed by a colon and the text; translate the prefix, not the punctuation
- To open the summary from elsewhere (a link, a restored session), control it with `expanded` and `onExpandedChange`
