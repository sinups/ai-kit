# ContextEventRow

Record something the agent pulled into its context: a file it read, a directory it listed, a memory file, an MCP resource, a skill, or diagnostics.

- Page: https://sinups.github.io/ai-kit/docs/context-event-row
- Group: Status
- Import: `import { ContextEventRow } from "@sinups/ai-kit";`

### When to use

- Recording what the agent pulled into its context: a file, a directory, memory, an MCP resource, a skill or diagnostics
- A reasoning trail where each step should read as a short verb and an object

### When not to use

- Calls that do work – use the tool components such as `SearchTool` or `GenericTool`
- Many reads in a row – let MessageList collapse them with `collapseToolRuns`
- A saved memory – use `MemoryNotice`
- Context window usage – use `ContextUsage`

### Usage

```tsx
import { ContextEventRow } from "@sinups/ai-kit";

export function Example() {
  return (
    <>
      <ContextEventRow kind="file" label="src/upload/client.ts" detail="214 lines" />
      <ContextEventRow
        kind="directory"
        label="src/upload"
        items={["client.ts", "retry.ts", "types.ts"]}
      />
      <ContextEventRow kind="skill" label="release-notes" labels={{ skill: "Activated skill" }} />
    </>
  );
}
```

### Notes

Record something the agent pulled into its context: a file it read, a directory it listed, a memory file, an MCP resource, a skill, or diagnostics. The row shows an icon per `kind`, a verb (`Read`, `Listed`, `Loaded memory`, `Attached`, `Loaded skill`, `Found diagnostics in`) and the label with an optional `detail` after a dot. With a non-empty `items` list the row becomes a button that unfolds the items; it starts closed unless `defaultExpanded`, or is controlled with `expanded` and `onExpandedChange`. Without items it is a static line. Override verbs per kind with `labels`; an unknown kind falls back to the file icon and the kind itself as the verb. The row is one line and truncates its detail, so it fits any width. In the Modern look the row lines up with ThinkingTool and other tool rows (32px, 16px icon in the idle icon color, chevron shown on hover or focus), the verb is a regular-weight step label in the muted text color with the object after it in the main text color, and the items become chips on the tool surface with a hairline ring that flow into rows, hung on a thin rail at 12% ink that runs down from the kind icon. A long name chip is cut to one line with an ellipsis and keeps its full text in a `title`; `diagnostics` items are messages, so they always wrap and are never cut. In Default the items are a column of code chips that wrap long text, and every item also carries its text in a `title`. MessageList renders it automatically for a `{ type: "context-event", kind, label, detail?, items? }` part.

### Examples

#### All kinds

```tsx
<ContextEventRow kind="file" label="src/upload/client.ts" detail="214 lines" />
<ContextEventRow kind="directory" label="src/upload" detail="5 entries" items={files} defaultExpanded />
<ContextEventRow kind="memory" label="AGENTS.md" />
<ContextEventRow kind="mcp-resource" label="postgres://schema/public" />
<ContextEventRow kind="skill" label="release-notes" />
<ContextEventRow kind="diagnostics" label="src/upload/retry.ts" detail="2 errors" />
```

#### Long items and a long path

```tsx
<ContextEventRow
  kind="diagnostics"
  label="src/upload/retry.ts"
  detail="2 errors"
  items={[
    "TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'",
    "TS7006: Parameter 'attempt' implicitly has an 'any' type",
  ]}
  defaultExpanded
/>
<ContextEventRow
  kind="file"
  label="packages/upload-queue/src/internal/persistence/indexed-db-store.ts"
  detail="412 lines"
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| defaultExpanded | `boolean` | `false` | Initial expanded state when `items` are given, `false` by default |
| expanded | `boolean` |  | Controlled expanded state when `items` are given |
| onExpandedChange | `(expanded: boolean) => void` |  | Called with the new expanded state when the row is toggled |
| labels | `Partial<ContextEventLabels>` |  | Verbs per kind, for example `{ file: 'Opened' }` |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| kind (required) | `ContextEventKind` |  | What was pulled in: file, directory, memory, skill or diagnostics; picks the icon and the verb |
| label (required) | `string` |  | Object of the event, for example a file path or a skill name |
| detail | `string` |  | Extra detail after the label, for example `120 lines` |
| items | `string[]` |  | Entries shown when the row is expanded, for example files of a directory |

### Keyboard

- Tab: With items: moves to the row
- Enter / Space: With items: expands or collapses the list

### Accessibility

- The verb (`Read`, `Listed`, `Loaded skill`, …) is text, and the kind icon is `aria-hidden`
- With items, the row is a button with `aria-expanded` and `aria-controls`; closed items are `inert` and `aria-hidden`
- In forced colors the item chips keep an outline in place of their shadow ring

### Motion

- The items unfold in 380ms and the chevron turns, both on `--ae-ease`
- In Modern the chevron fades in on hover or keyboard focus and is always shown on touch
- With `prefers-reduced-motion` the unfold and the turn are instant

### Responsive behavior

- One line at any width; the detail is cut with an ellipsis
- Items wrap inside the row: a column in Default where long items break; in Modern chips flow into rows, long names are cut with an ellipsis and keep a `title`, and `diagnostics` messages wrap in full
- In Modern the chips keep the row padding at the end, so the ring of a long chip is never clipped
- On touch screens an expandable row is at least 40px tall
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "context-event", kind, label, detail?, items? }`
- Override verbs per kind with `labels`, for example `{ file: "Opened" }`
- Use `expanded` and `onExpandedChange` to keep the open state when the list re-renders or virtualizes
- Put the count in `detail` (`5 entries`) and the names in `items`, not both in the label
