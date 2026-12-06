# CitationChip

CitationChip is the inline mark after a claim.

- Page: https://sinups.github.io/ai-kit/docs/citation-chip
- Group: Messages
- Import: `import { CitationChip } from "@sinups/ai-kit";`

### When to use

- Inline citations after a claim in an answer you render yourself, for example next to `Markdown` paragraphs
- A compact mark that previews its sources on hover or tap without leaving the text

### When not to use

- A whole answer with citations – use `CitedText`, which wires the chips to the sentences and the source cards
- A link to one page in running text – a plain link reads better
- A label or tag – use `Badge`

### Usage

```tsx
"use client";

import { CitationChip, type Source } from "@sinups/ai-kit";

export function Claim({ sources }: { sources: Source[] }) {
  return (
    <div>
      Alfama fits the budget you{" "}
      <span style={{ whiteSpace: "nowrap" }}>
        set <CitationChip sources={sources} ids={["notion", "wiki"]} />
      </span>
      .
    </div>
  );
}
```

### Notes

CitationChip is the inline mark after a claim. `sources` is the full list of the answer and `ids` the sources this claim cites; numbers come from the order of `sources`, unknown ids are skipped and a chip with no known id renders nothing, so a hallucinated citation never shows a broken mark. `display="name"` (default) shows the site of the first source and `+N`; `display="number"` shows its number as a small marker. Hover, focus or tap opens a preview with each cited source: favicon, host and date, the number, the title and the `snippet` your retrieval step used. Click or Enter pins the preview and moves focus into it; Escape closes it and returns focus to the chip. A source with a safe url is a link that opens in a new tab, or pass `onSourceClick`. `active` lights the chip from outside and `onActiveChange` reports when it is pointed at, focused or open, which is how `CitedText` lights the sentence and its source cards. `withPreview={false}` keeps only the mark.

### Examples

#### Numbered markers

```tsx
Caching cuts time to first token by up to{" "}
<span style={{ whiteSpace: "nowrap" }}>
  80%.
  <CitationChip sources={sources} ids={["tokenwise", "latency"]} display="number" />
</span>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sources (required) | `Source[]` |  | All sources of the answer; a source's number is its position here, from 1 |
| ids (required) | `string[]` |  | Ids of the sources this chip cites; unknown ids are skipped and a chip without known ids renders nothing |
| display | `'name' \| 'number'` | `'name'` | `name` shows the site of the first source and `+N`; `number` shows its number. Default `name` |
| active | `boolean` |  | Lights the chip, for example while its source card is pointed at |
| dimmed | `boolean` |  | Quiets the chip while another source is lit |
| onActiveChange | `(active: boolean) => void` |  | Called when the chip is pointed at, focused or its preview opens, and when that ends |
| onSourceClick | `(source: Source) => void` |  | Called when a source in the preview is chosen; without it a source with an `http(s)` url opens in a new tab |
| withPreview | `boolean` | `true` | Shows the sources in a preview on hover, focus and click. Default `true` |
| labels | `Partial<SourcesLabels>` |  | Overrides of `DEFAULT_SOURCES_LABELS`, merged key by key |
| className | `string` |  | Class name added to the root element |

### Keyboard

- Tab: Focuses the chip and lights its sources; the preview shows while it has focus
- Enter / Space: Pins the preview and moves focus into it
- Esc: Closes the preview and puts focus back on the chip

### Accessibility

- The chip is a button named after its sources: "Source 1: Notion – Offsite plan, Source 3: …" (`labels.citation`)
- It has `aria-expanded` and `aria-controls` pointing at the preview dialog
- On touch screens the chip keeps its size; its hit area is at least 40px wide and stays inside its line, so it is as tall as the chip (18px, or 16px for a number). This is the inline exception of WCAG 2.5.8: a taller target would cover the chips on the lines above and below
- In forced colors the chip gets a real border and the lit chip an outline

### Motion

- Fill and text color change in 150ms when the chip is pointed at or lit
- The preview grows from the chip with the menu motion of the theme and stops with `prefers-reduced-motion`

### Responsive behavior

- Sits inline in text of any width; the preview is 300px wide and never wider than the screen
- Tap opens the preview on touch screens; a second tap on the chip or a tap outside closes it
- The hit area grows to 40px sideways only and stays inside its line, so chips on two lines never cover each other
- In Modern the chip is 18px on a 4.5% tint with a hairline inset edge and a 5px radius, the number marker 16px with 10px digits

### Notes for AI

- Pass the full `sources` of the answer and the cited `ids`; do not renumber – numbers follow the order of `sources`
- Unknown ids are skipped and a chip without known ids renders nothing, so pass the model's citations as they are
- Use `display="number"` for dense academic answers and the default `name` for chat answers
- Put `snippet` on each source: it is the passage people check in the preview
- In running text, keep the chip with the word before it: wrap the last word and the chip in a `white-space: nowrap` span and put the closing punctuation after the span, or use `CitedText`, which does this for you
- On touch screens give each claim one chip with all its ids rather than several adjacent number markers, so neighbouring markers do not share a target; inline markers are 40px wide but only as tall as the line allows
