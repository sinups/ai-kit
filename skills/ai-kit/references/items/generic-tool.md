# GenericTool

GenericTool is the fallback renderer for any tool call - shows name, input JSON, output, and status. Use it before you add a custom renderer.

- Page: https://sinups.github.io/ai-kit/docs/generic-tool
- Group: Tools
- Import: `import { GenericTool } from "@sinups/ai-kit";`

### When to use

- Tools without a dedicated card – one line with an icon, a title and a muted subtitle
- Your own registry entries rendered the same way as the built-in rows
- A dimmed placeholder row for a call that has not started (`tone="quiet"`)

### When not to use

- A row that opens into details – use `ToolRowBase` with `expandable`
- Tools that have a card – `BashTool`, `EditTool`, `SearchTool`, `McpTool`
- Picking the right card from a tool part – use `ToolRenderer`

### Usage

```tsx
import { GenericTool } from "@sinups/ai-kit";

export function Example() {
  return (
    <GenericTool
      title="Custom tool"
      subtitle="Preview"
      isPending={false}
    />
  );
}
```

### Notes

Render a simple tool row for custom tools. Provide title/subtitle and control loading with isPending. icon lets you pass a custom icon component.

### Examples

#### Completed

```tsx
<GenericTool
  title="Custom tool"
  subtitle="Preview"
  isPending={false}
/>
```

#### Pending

```tsx
<GenericTool
  title="Fetching records"
  subtitle="db.orders"
  isPending={true}
/>
```

#### Compatibility flag

```tsx
<GenericTool
  title="Webhook dispatch"
  subtitle="events/git"
  isPending={false}
  isError={true}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| icon | `React.ComponentType<{ className?: string }>` |  | Icon component rendered in the 12x12 slot before the title |
| fallbackIcon | `React.ComponentType<{ className?: string }>` | `IconTool` | Icon of the leading column when `icon` is not set, shown only by a look that turns that column on (Modern) so every row starts at the same x, `IconTool` by default |
| title (required) | `string` |  | Row label, shown with shimmer while `isPending` |
| subtitle | `string` |  | Muted, truncated text after the title |
| isPending (required) | `boolean` |  | Whether the tool is still running |
| isError | `boolean` | `false` | Whether the tool failed, the label turns the danger color |
| tone | `'default' \| 'quiet'` | `'default'` | `quiet` dims the row for a call that is not running yet, `default` by default |
| trailingContent | `React.ReactNode` |  | Content rendered at the end of the row, for example `ToolActivity` with elapsed time |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- The row is plain text with no interactive parts
- State is in the title text and the shimmer; a failed call also gets a heavier label, not only red, and sets `data-error`

### Motion

- The title shimmers while `isPending` and stays at least 600 ms before it changes
- With `prefers-reduced-motion` the shimmer becomes plain muted text

### Responsive behavior

- The title never wraps; the subtitle fills the rest of the line and is cut with an ellipsis
- Modern: the icon takes the idle icon color (`--ae-icon-idle`), 45% ink; inside `ToolGroup` and `SubagentTool` it grows to 16px on a 44px card
- Modern: a row without `icon` still shows a leading icon (`fallbackIcon`, `IconTool` by default) so a list of rows keeps one left edge; Default hides that column (`--ae-generic-tool-fallback-icon-display`)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `icon` is a component (`IconSearch`), not an element (`<IconSearch />`)
- Write `title` for the current state yourself – the same string is used while pending and after
- Pass `ToolActivity` or elapsed time as `trailingContent`
