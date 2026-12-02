# ContextEventRow

Record something the agent pulled into its context: a file it read, a directory it listed, a memory file, an MCP resource, a skill, or diagnostics.

- Page: https://sinups.github.io/ai-kit/docs/context-event-row
- Group: Status
- Import: `import { ContextEventRow } from "@sinups/ai-kit";`

### When to use

- Recording what the agent pulled into its context: a file, a directory, memory, an MCP resource, a skill or diagnostics

### When not to use

- Calls that do work – use the tool components such as `SearchTool` or `GenericTool`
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

Record something the agent pulled into its context: a file it read, a directory it listed, a memory file, an MCP resource, a skill, or diagnostics. The row shows an icon per `kind`, a verb (`Read`, `Listed`, `Loaded memory`, `Attached`, `Loaded skill`, `Found diagnostics in`) and the label with an optional detail. With `items` the row expands to show them, closed unless `defaultExpanded`. Override verbs per kind with `labels`. MessageList renders it automatically for a `{ type: "context-event", kind, label, detail?, items? }` part, so in a chat you only emit the part. The row is one line and truncates its detail, so it works at any width.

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

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| defaultExpanded | `boolean` | `false` | Initial expanded state when `items` are given, `false` by default |
| labels | `Partial<ContextEventLabels>` |  | Verbs per kind, for example `{ file: 'Opened' }` |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| kind (required) | `ContextEventKind` |  |  |
| label (required) | `string` |  | Object of the event, for example a file path or a skill name |
| detail | `string` |  | Extra detail after the label, for example `120 lines` |
| items | `string[]` |  | Entries shown when the row is expanded, for example files of a directory |

### Keyboard

- Enter / Space: With `items`: expands or collapses the list

### Accessibility

- The verb (`Read`, `Listed`, `Loaded skill`, …) is text, and the kind icon is `aria-hidden`
- With `items`, the row is a button with `aria-expanded`; closed items are `inert` and `aria-hidden`

### Motion

- The items unfold and the chevron turns; with `prefers-reduced-motion` both switch instantly

### Responsive behavior

- One line at any width; the detail is clamped
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- In a chat, emit `{ type: "context-event", kind, label, detail?, items? }`
- Override verbs per kind with `labels`, for example `{ file: "Opened" }`
