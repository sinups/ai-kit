# DiffView

A unified line diff of two strings with line numbers, add and remove gutter markers and, for replaced lines, highlighted changed words (`wordHighlight`, off by default).

- Page: https://sinups.github.io/ai-kit/docs/diff-view
- Group: Tools
- Import: `import { DiffView } from "@sinups/ai-kit";`

### When to use

- A unified line diff of two strings with line numbers and gutter marks
- Showing exactly which words changed inside replaced lines (`wordHighlight`)

### When not to use

- A `tool-Edit` or `tool-Write` part – use `EditTool`, which wraps this in a card
- Reviewing many files at once – use `DiffReview` or `DiffFileView`
- Only the `+`/`-` counts – use `DiffStats`

### Usage

```tsx
import { DiffView } from "@sinups/ai-kit";

export function Example({ before, after }: { before: string; after: string }) {
  return <DiffView oldText={before} newText={after} language="ts" />;
}
```

### Notes

A unified line diff of two strings with line numbers, add and remove gutter markers and, for replaced lines, highlighted changed words (`wordHighlight`, off by default). Pass a `highlighter` and `language` to color the code; highlighting is combined with the change marks. Long lines scroll horizontally; set `wrapLines` in narrow containers. It shows the whole file without collapsing unchanged regions, so use it for edits of a few dozen lines. EditTool and EditToolDiffCard render it for Edit and Write tool parts. For multi-file review with split view and collapsed context, use DiffReview. Related helpers: `diffLines` and `countDiffStats`.

### Examples

#### Wide

```tsx
<DiffView oldText={before} newText={after} />
```

#### Narrow, wrapped

```tsx
<div style={{ width: 360 }}>
  <DiffView oldText={before} newText={after} wrapLines />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| oldText (required) | `string` |  | Content before the change |
| newText (required) | `string` |  | Content after the change |
| wordHighlight | `boolean` | `false` | Highlights the changed words inside replaced lines, `false` by default |
| wrapLines | `boolean` | `false` | Wraps long lines instead of scrolling horizontally, `false` by default |
| highlighter | `SyntaxHighlighter` |  | Colors the code with this highlighter, plain text when omitted |
| language | `string` |  | Language passed to `highlighter`, for example `ts` |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- Removed lines have a dashed gutter and added lines a solid one, so the kind of change is not carried by color alone
- Changed words are wrapped in `<mark>`
- Line numbers can't be selected, so copying a range gives clean code

### Motion

- No motion of its own

### Responsive behavior

- Long lines scroll sideways by default; `wrapLines` wraps them and breaks long tokens
- The number column is as wide as the largest line number
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the full `oldText` and `newText` – the diff is computed in the component, not read from a patch
- For syntax colors pass a `highlighter` and a `language` such as `ts`
