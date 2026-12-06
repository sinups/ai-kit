# ToolRowBase

The single-line row most tool cards are built on: a 12px icon, a label that shimmers while `isAnimating` (`shimmerLabel`) and settles to `completeLabel`, a muted truncated `detail`, and optional `trailingContent` such as elapsed time.

- Page: https://sinups.github.io/ai-kit/docs/tool-row-base
- Group: Tools
- Import: `import { ToolRowBase } from "@sinups/ai-kit";`

### When to use

- Building your own tool row that should match the kit – label with shimmer, muted detail, trailing content
- A one-line row that opens into any content (`expandable`)

### When not to use

- A plain row from registry metadata – use `GenericTool`
- A group of nested tool calls – use `ToolGroup`
- A card with a header and body – use `BashTool`, `EditTool` or your own `Paper`

### Usage

```tsx
import { Code } from "@mantine/core";
import { ToolRowBase } from "@sinups/ai-kit";
import { IconFileText } from "@tabler/icons-react";

export function Example({ running, preview }: { running: boolean; preview: string }) {
  return (
    <ToolRowBase
      icon={<IconFileText size={12} />}
      shimmerLabel="Reading"
      completeLabel="Read"
      detail="src/upload/retry.ts"
      isAnimating={running}
      expandable={!running}
    >
      <Code block>{preview}</Code>
    </ToolRowBase>
  );
}
```

### Notes

The single-line row most tool cards are built on: a 12px icon, a label that shimmers while `isAnimating` (`shimmerLabel`) and settles to `completeLabel`, a muted truncated `detail`, and optional `trailingContent` such as elapsed time. With `expandable` the row becomes a button with a chevron and reveals `children` in a Collapse; it works uncontrolled (`defaultOpen`) or controlled (`expanded` with `onToggleExpand`). Other Mantine Box props pass through to the root, so you can add `data-*` attributes and style props. Use it to build a custom tool renderer that sits in the same visual rhythm as the built-in cards. ContextEventRow, HookActivity, ActionRow and GenericToolRow are built on it. The detail truncates, so the row fits any width.

### Examples

#### Running and expandable

```tsx
<ToolRowBase
  icon={<IconGitBranch size={12} />}
  shimmerLabel="Checking out branch"
  completeLabel="Checked out"
  detail="fix/upload-retry"
  isAnimating={running}
/>
<ToolRowBase
  icon={<IconFileText size={12} />}
  completeLabel="Read"
  detail="src/upload/retry.ts"
  isAnimating={false}
  expandable
  trailingContent={<Text span size="xs" c="dimmed">24 lines</Text>}
>
  <Code block>{preview}</Code>
</ToolRowBase>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| icon | `React.ReactNode` |  | Icon rendered before the label, 12x12 box |
| shimmerLabel | `string` |  | Label shown with shimmer while `isAnimating` is true |
| completeLabel (required) | `string` |  | Label shown when the tool has completed |
| isAnimating (required) | `boolean` |  | Whether the tool is still running: shows `shimmerLabel` with a shimmer instead of `completeLabel` |
| detail | `string` |  | Muted, truncated text after the label |
| detailLines | `number` | `1` | Lines the detail may wrap to before the ellipsis, `1` by default |
| trailingContent | `React.ReactNode` |  | Content rendered at the end of the row, for example elapsed time |
| minStatusMs | `number` |  | How long a status stays readable before the next one replaces it in ms, `600` by default, `0` disables |
| expandable | `boolean` | `false` | Whether the row can be expanded to reveal `children` |
| expanded | `boolean` |  | Controlled expanded state |
| defaultOpen | `boolean` | `false` | Initial expanded state in uncontrolled mode |
| onToggleExpand | `() => void` |  | Called when the row is toggled; in controlled mode the host flips `expanded` here |
| announcement | `string` |  | Text a screen reader announces politely when it changes, such as the finished label; an empty string stays silent |
| children | `React.ReactNode` |  | Body revealed when an expandable row is open |

### Keyboard

- Tab: Moves to the row when `expandable`
- Enter / Space: Opens or closes the body

### Accessibility

- When `expandable`, the row is an `UnstyledButton` with `aria-expanded` and `aria-controls` pointing at the body
- A closed body is `inert` and `aria-hidden`, so its content can't be focused or read
- State is carried by the label text (`shimmerLabel` vs `completeLabel`), not by color

### Motion

- The label shimmers while `isAnimating` and each status stays at least `minStatusMs` (600 ms) before the next replaces it
- The body unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text

### Responsive behavior

- The label never wraps; `detail` fills the rest of the line and is cut with an ellipsis, or wraps to `detailLines`
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `completeLabel` and `isAnimating` are required; write `shimmerLabel` in present progressive and `completeLabel` in past tense
- Pass `expanded` with `onToggleExpand` to control the row, or `defaultOpen` to start open
- `icon` is an element sized to 12×12, for example `<IconFileText size={12} />`
