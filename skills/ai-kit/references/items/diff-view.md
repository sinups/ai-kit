# DiffView

A unified line diff of two strings for one file edit, with line numbers, a mark of the kind of every line and optional highlight of the changed words.

- Page: https://sinups.github.io/ai-kit/docs/diff-view
- Group: Tools
- Import: `import { DiffView } from "@sinups/ai-kit";`

### When to use

- A unified line diff of two strings with line numbers and a mark of the kind of every line
- Showing exactly which words changed inside replaced lines (`wordHighlight`)
- A short edit of up to a few dozen lines next to the text that explains it

### When not to use

- A `tool-Edit` or `tool-Write` part – use `EditTool`, which wraps this in a card with the file name and counts
- Reviewing many files or a large file – use `DiffReview` or `DiffFileView`, which collapse unchanged regions
- Only the `+`/`-` counts – use `DiffStats`
- Edits to prose that people accept one by one – the kit has no inline prose diff yet; show the text with `Markdown` and the edit as a `DiffView` with `wrapLines`

### Usage

```tsx
import { DiffView } from "@sinups/ai-kit";

export function Example({ before, after }: { before: string; after: string }) {
  return <DiffView oldText={before} newText={after} wordHighlight language="ts" />;
}
```

### Notes

A unified line diff of two strings for one file edit, with line numbers, a mark of the kind of every line and optional highlight of the changed words. Every line has its number (the old one for a removed line, the new one for an added line), a tinted background and a mark of its kind: a solid or dashed bar in the Default look, a `+` or `−` column in the Modern look. `wordHighlight` marks the words that changed inside replaced lines; lines are paired by similarity, so a line inserted at the top of a block does not shift the pairs. Pass a `highlighter` and `language` to color the code; the colors are combined with the change marks. Long lines scroll sideways and the numbers stay in place while they do; `wrapLines` wraps them instead, which suits narrow panels. When the texts are a hunk cut from a longer file, `startLine` sets the number of their first line. Two empty texts show `No changes`. In the Modern look a standalone diff sits in a light well with rounded corners; inside EditTool the card is the surface and the well is dropped. The whole file is drawn without collapsing unchanged regions, so keep it to edits of a few dozen lines and use DiffReview for large files. EditTool and EditToolDiffCard render it for Edit and Write tool parts. All text comes from `labels`. Related helpers: `diffLines` and `countDiffStats`.

### Examples

#### Rest

```tsx
<DiffView oldText={before} newText={after} />
```

#### Changed words and syntax colors

```tsx
<DiffView
  oldText={before}
  newText={after}
  wordHighlight
  highlighter={highlighter}
  language="ts"
/>
```

#### Long lines, narrow

```tsx
<div style={{ width: 360 }}>
  <DiffView oldText={before} newText={after} wordHighlight />
</div>
```

#### Wrapped

```tsx
<div style={{ width: 360 }}>
  <DiffView oldText={before} newText={after} wordHighlight wrapLines />
</div>
```

#### No changes

```tsx
<DiffView oldText={text} newText={text} />
<DiffView oldText="" newText="" />
```

#### Inside a file edit card

```tsx
<EditTool part={part} wordHighlight highlighter={highlighter} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| oldText (required) | `string` |  | Content before the change |
| newText (required) | `string` |  | Content after the change |
| wordHighlight | `boolean` | `false` | Highlights the changed words inside replaced lines, `false` by default |
| wrapLines | `boolean` | `false` | Wraps long lines instead of scrolling horizontally, `false` by default |
| startLine | `number` | `1` | Number of the first line of both texts, for a hunk cut from a longer file, `1` by default |
| highlighter | `SyntaxHighlighter` |  | Colors the code with this highlighter, plain text when omitted |
| language | `string` |  | Language passed to `highlighter`, for example `ts` |
| labels | `Partial<DiffViewLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the diff when its lines are wider than the box; a diff that fits is skipped
- ← / →: Scroll the focused diff sideways

### Accessibility

- Every added or removed line starts with hidden text (`labels.added`, `labels.removed`), so a screen reader tells the two apart; the hidden text and the line numbers are left out of a copied selection
- The kind of a line is not carried by color alone: a solid or dashed bar in Default, a `+` or `−` in Modern, and the `+`/`−` also appears under forced colors in both looks
- A diff that scrolls sideways is a focusable group named `labels.changes` with the kit focus ring
- The numbers and the marks stay in place while the code scrolls, so the kind of a line is never scrolled away
- Changed words are wrapped in `<mark>`
- Two equal texts are announced as `labels.noChanges`; two empty texts show it

### Motion

- No motion of its own

### Responsive behavior

- Long lines scroll sideways by default with the line numbers pinned; `wrapLines` wraps them and breaks long tokens
- The number column is as wide as the largest line number
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the full `oldText` and `newText` – the diff is computed in the component, not read from a patch
- For syntax colors pass a `highlighter` and a `language` such as `ts`
- Keep it to a few dozen lines: every line is rendered and highlighted, and above about 4 million line pairs the middle of the diff falls back to everything removed then everything added – use `DiffReview` for large files
- Translate `labels` (`added`, `removed`, `changes`, `noChanges`) together with the rest of the interface
- Do not tint lines or words through `--ae-diff-view-added-bg` and its siblings to match a screen: change the shared `--ae-diff-*` tokens, so DiffFileView and SuggestionDiff move with it
- Inside a card of your own, set `--ae-diff-view-bg: transparent`, `--ae-diff-view-radius: 0` and `--ae-diff-view-shadow: none` on the wrapper so the Modern well does not draw a box in a box
