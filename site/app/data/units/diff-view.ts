import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "DiffView",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { DiffView } from "@sinups/ai-kit";

export function Example({ before, after }: { before: string; after: string }) {
  return <DiffView oldText={before} newText={after} wordHighlight language="ts" />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "A unified line diff of two strings for one file edit, with line numbers, a mark of the kind of every line and optional highlight of the changed words. Every line has its number (the old one for a removed line, the new one for an added line), a tinted background and a mark of its kind: a solid or dashed bar in the Default look, a `+` or `−` column in the Modern look. `wordHighlight` marks the words that changed inside replaced lines; lines are paired by similarity, so a line inserted at the top of a block does not shift the pairs. Pass a `highlighter` and `language` to color the code; the colors are combined with the change marks. Long lines scroll sideways and the numbers stay in place while they do; `wrapLines` wraps them instead, which suits narrow panels. When the texts are a hunk cut from a longer file, `startLine` sets the number of their first line. Two empty texts show `No changes`. In the Modern look a standalone diff sits in a light well with rounded corners; inside EditTool the card is the surface and the well is dropped. The whole file is drawn without collapsing unchanged regions, so keep it to edits of a few dozen lines and use DiffReview for large files. EditTool and EditToolDiffCard render it for Edit and Write tool parts. All text comes from `labels`. Related helpers: `diffLines` and `countDiffStats`.",
      },
      {
        type: "example",
        title: "Rest",
        previewId: "DiffView/wide",
        code: `<DiffView oldText={before} newText={after} />`,
      },
      {
        type: "example",
        title: "Changed words and syntax colors",
        previewId: "DiffView/highlight",
        code: `<DiffView
  oldText={before}
  newText={after}
  wordHighlight
  highlighter={highlighter}
  language="ts"
/>`,
      },
      {
        type: "example",
        title: "Long lines, narrow",
        previewId: "DiffView/scroll",
        code: `<div style={{ width: 360 }}>
  <DiffView oldText={before} newText={after} wordHighlight />
</div>`,
      },
      {
        type: "example",
        title: "Wrapped",
        previewId: "DiffView/narrow",
        code: `<div style={{ width: 360 }}>
  <DiffView oldText={before} newText={after} wordHighlight wrapLines />
</div>`,
      },
      {
        type: "example",
        title: "No changes",
        previewId: "DiffView/unchanged",
        code: `<DiffView oldText={text} newText={text} />
<DiffView oldText="" newText="" />`,
      },
      {
        type: "example",
        title: "Inside a file edit card",
        previewId: "DiffView/card",
        code: `<EditTool part={part} wordHighlight highlighter={highlighter} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  DiffView: {
    whenToUse: [
      "A unified line diff of two strings with line numbers and a mark of the kind of every line",
      "Showing exactly which words changed inside replaced lines (`wordHighlight`)",
      "A short edit of up to a few dozen lines next to the text that explains it",
    ],
    whenNotToUse: [
      "A `tool-Edit` or `tool-Write` part – use `EditTool`, which wraps this in a card with the file name and counts",
      "Reviewing many files or a large file – use `DiffReview` or `DiffFileView`, which collapse unchanged regions",
      "Only the `+`/`-` counts – use `DiffStats`",
      "Edits to prose that people accept one by one – the kit has no inline prose diff yet; show the text with `Markdown` and the edit as a `DiffView` with `wrapLines`",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action: "Moves to the diff when its lines are wider than the box; a diff that fits is skipped",
      },
      { keys: ["←", "→"], action: "Scroll the focused diff sideways" },
    ],
    accessibility: [
      "Every added or removed line starts with hidden text (`labels.added`, `labels.removed`), so a screen reader tells the two apart; the hidden text and the line numbers are left out of a copied selection",
      "The kind of a line is not carried by color alone: a solid or dashed bar in Default, a `+` or `−` in Modern, and the `+`/`−` also appears under forced colors in both looks",
      "A diff that scrolls sideways is a focusable group named `labels.changes` with the kit focus ring",
      "The numbers and the marks stay in place while the code scrolls, so the kind of a line is never scrolled away",
      "Changed words are wrapped in `<mark>`",
      "Two equal texts are announced as `labels.noChanges`; two empty texts show it",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Long lines scroll sideways by default with the line numbers pinned; `wrapLines` wraps them and breaks long tokens",
      "The number column is as wide as the largest line number",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the full `oldText` and `newText` – the diff is computed in the component, not read from a patch",
      "For syntax colors pass a `highlighter` and a `language` such as `ts`",
      "Keep it to a few dozen lines: every line is rendered and highlighted, and above about 4 million line pairs the middle of the diff falls back to everything removed then everything added – use `DiffReview` for large files",
      "Translate `labels` (`added`, `removed`, `changes`, `noChanges`) together with the rest of the interface",
      "Do not tint lines or words through `--ae-diff-view-added-bg` and its siblings to match a screen: change the shared `--ae-diff-*` tokens, so DiffFileView and SuggestionDiff move with it",
      "Inside a card of your own, set `--ae-diff-view-bg: transparent`, `--ae-diff-view-radius: 0` and `--ae-diff-view-shadow: none` on the wrapper so the Modern well does not draw a box in a box",
    ],
  },
  EditTool: {
    accessibility: [
      "The header text names the action and the file (\"Editing app.ts\", \"Created app.ts\"), so the state is not carried by the shimmer",
      "The expand toggle has an `aria-label` that switches between `labels.expand` and `labels.collapse`; its chevron shows on keyboard focus and is always visible on touch screens",
      "Diff stats keep their `+` and `-` signs as text; the diff reads out every added and removed line and marks them with a bar in Default and a `+`/`−` in Modern",
    ],
    motion: [
      "While the edit streams the header shimmers; the expand chevron fades in on hover or focus in 150ms on the kit curve",
      "With `prefers-reduced-motion` the shimmer becomes plain muted text",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "EditTool",
      description:
        "Modern look: the diff sits in an inset well with a hairline edge and 8px corners, 14px in from the card, like the output of BashTool and the bodies of the affectUI tool card; the line under the header is gone. Inside one answer, Edit and Bash cards now read the same. New tokens `--ae-edit-tool-diff-margin`, `--ae-edit-tool-diff-radius`, `--ae-edit-tool-diff-border` and `--ae-edit-tool-header-border`. Default is unchanged",
    },
    {
      name: "DiffView",
      description:
        "Modern look: diff lines are 20px tall like CodeBlock, DiffFileView and command output in the same answer, instead of 18px; new token `--ae-diff-view-line-height`",
    },
    {
      name: "EditTool",
      description: "Modern look: the header ends with a status mark (spinner, check or error) and the finished time, like the other tool cards; new optional `isError` and `duration` props on `EditToolDiffCard`. Default unchanged",
    },
    {
      name: "DiffView",
      description:
        "Modern look: a standalone diff sits in a light well with rounded corners and a hairline edge, every changed line shows a `+` or `−` column instead of the bar, line numbers are muted, and the `+`/`−` column takes the diff text color. Changed lines and words take the shared diff tints (`--ae-diff-added-bg`, `--ae-diff-removed-bg`, `--ae-diff-added-highlight`, `--ae-diff-removed-highlight`), the same values as DiffFileView and SuggestionDiff, so a review screen shows one green and one red; in Modern dark the lines were nearly invisible before. Both looks: lines keep their background, bar and number while the code scrolls sideways; added and removed lines are read out with hidden text from the new `labels` prop; a diff that scrolls sideways is a named, focusable group with the kit focus ring; the `+`/`−` appears under forced colors; `wordHighlight` pairs lines by similarity, so an inserted line no longer shifts the pairs; two empty texts show `No changes` and two equal texts announce it",
    },
    {
      name: "EditTool",
      description:
        "Fix: the diff inside the card no longer draws the Modern well. The expand chevron is shown on keyboard focus and on touch screens, and fades on the kit curve",
    },
  ],
  components: ["DiffView", "EditTool"],
};

export const heights: UnitHeights = {
  "diff-view": "260px",
  "DiffView/wide": "240px",
  "DiffView/highlight": "260px",
  "DiffView/scroll": "240px",
  "DiffView/narrow": "400px",
  "DiffView/unchanged": "300px",
  "DiffView/card": "300px",
};
