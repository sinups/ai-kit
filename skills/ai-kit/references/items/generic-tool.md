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
import { IconDatabase } from "@tabler/icons-react";

export function Example({ running, failed }: { running: boolean; failed: boolean }) {
  return (
    <GenericTool
      icon={IconDatabase}
      title={running ? "Fetching records" : "Fetched records"}
      subtitle="db.orders"
      isPending={running}
      isError={failed}
      lookStatusMark
    />
  );
}
```

### Notes

One line for a tool call that has no card of its own: an optional `icon` component, a `title` that shimmers while `isPending`, a muted `subtitle` cut with an ellipsis, and `trailingContent` (for example `ToolActivity` with elapsed time) at the end. `duration` is the time a finished call took in ms; Modern shows it after the check, Default does not. Write `title` for the current state yourself. `isError` turns the title red and heavier and sets `data-error`. `tone="quiet"` dims a row for a call that has not started. `lookIcon` and `lookStatusMark` are drawn only by a look with a leading icon column and status marks (Modern): there the row is a 44px card whose icon, title and right-edge status mark line up with the other tool cards; Default stays a plain line. The row is not interactive; for a row that opens use `ToolRowBase` with `expandable`.

### Examples

#### Completed

```tsx
<GenericTool
  title="Custom tool"
  subtitle="Preview"
  isPending={false}
  lookStatusMark
/>
```

#### Pending

```tsx
<GenericTool
  title="Fetching records"
  subtitle="db.orders"
  isPending
  lookStatusMark
/>
```

#### Failed

```tsx
<GenericTool
  title="Write failed"
  subtitle="permissions"
  isPending={false}
  isError
  lookStatusMark
/>
```

#### Quiet, not started yet

```tsx
<GenericTool
  title="Waiting for approval"
  subtitle="Deploy"
  isPending={false}
  tone="quiet"
  lookStatusMark
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| icon | `React.ComponentType<{ className?: string }>` |  | Icon component rendered in the 12x12 slot before the title |
| lookIcon | `React.ComponentType<{ className?: string }>` | `IconTool` | Look-only icon: drawn only by a look that turns the leading icon column on (Modern) and only when `icon` is not set, so every row of a list starts at the same x; Default shows no icon for it. `IconTool` by default |
| lookStatusMark | `boolean` | `false` | Look-only status mark at the end of the row (spinner, check or warning from `isPending` / `isError`), drawn only by a look that turns it on (Modern); Default shows nothing. `false` by default |
| title (required) | `string` |  | Row label, shown with shimmer while `isPending` |
| subtitle | `string` |  | Muted, truncated text after the title |
| isPending (required) | `boolean` |  | Whether the tool is still running |
| isError | `boolean` | `false` | Whether the tool failed, the label turns the danger color |
| tone | `'default' \| 'quiet'` | `'default'` | `quiet` dims the row for a call that is not running yet, `default` by default |
| trailingContent | `React.ReactNode` |  | Content rendered at the end of the row, for example `ToolActivity` with elapsed time |
| duration | `number` |  | Time the finished call took in ms, see `getToolPartDuration`. With `lookStatusMark` a look that turns it on (Modern) shows it after the check and hides `trailingContent` of the finished row so the time is not repeated; Default shows nothing for it |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Skips the row: it is a status line without controls; controls passed in `trailingContent` keep their own focus

### Accessibility

- The row is plain text with no interactive parts
- State is in the title text and the shimmer; a failed call also gets a heavier label, not only red, and sets `data-error`

### Motion

- The title shimmers while `isPending` and stays at least 600 ms before it changes
- With `prefers-reduced-motion` the shimmer becomes plain muted text

### Responsive behavior

- The title never wraps; the subtitle fills the rest of the line and is cut with an ellipsis
- Modern: the icon takes the idle icon color (`--ae-icon-idle`), 45% ink; inside `ToolGroup` and `SubagentTool` it grows to 16px on a 44px card
- Modern: the row is a 44px card (14px inline padding, 16px icon, tool surface and card shadow) with `trailingContent` and the status mark at its right edge, and the `duration` of a finished call 6px after the mark in 12px muted tabular figures; Default keeps a plain line
- Modern: a row without `icon` still shows a leading icon (`lookIcon`, `IconTool` by default) so a list of rows keeps one left edge; Default hides that column (`--ae-generic-tool-look-icon-display`)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `icon` shows in every look; `lookIcon` is drawn only when `icon` is missing and only by a look that turns the icon column on (Modern). Do pass `icon` when the icon carries meaning; do not pass `lookIcon` expecting it in Default
- `lookStatusMark` adds a spinner, check or warning at the right edge of the row from `isPending` / `isError`, shown only by Modern; quiet rows (`tone="quiet"`) never get one. `ToolRenderer` and `SubagentTool` turn it on; `ToolGroup` turns it on once the group has finished
- Write `title` in past tense for a finished call and present progressive while `isPending`; `subtitle` is cut with an ellipsis
- Pass `duration` in ms for a finished call, from `getToolPartDuration(part)` when you have the tool part. With `lookStatusMark` Modern shows it after the check and hides `trailingContent` of that finished row so the time is not repeated; Default shows nothing for it
