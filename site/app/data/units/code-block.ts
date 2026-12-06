import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'CodeBlock',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { CodeBlock, createShikiHighlighter } from "@sinups/ai-kit";
import { createHighlighter } from "shiki";

const shiki = await createHighlighter({
  themes: ["github-light", "github-dark"],
  langs: ["ts", "bash"],
});
const highlighter = createShikiHighlighter(shiki, { light: "github-light", dark: "github-dark" });

export function Example({ code }: { code: string }) {
  return (
    <CodeBlock
      code={code}
      language="ts"
      title="src/upload/retry.ts"
      highlighter={highlighter}
      withLineNumbers
      highlightLines={[8, 9]}
      collapsedLines={20}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'A code block with a header (the `title`, or the language), a copy button, optional line numbers, marked lines and collapsing. Without `highlighter` the code is plain text; pass any function that returns token lines, or adapt a shiki instance you created with `createShikiHighlighter`, which uses a light and a dark theme so colors follow the color scheme. Results are cached, and async highlighters render plain text until tokens arrive. `highlightLines` tints the lines you point at, counted like the visible numbers from `startLineNumber`. `maxHeight` keeps long output inside the block, which then scrolls and becomes a focusable region. `collapsedLines` hides the rest behind `Show N more lines` only when at least 5 lines would be hidden; `expanded`, `defaultExpanded` and `onExpandedChange` control it from outside. `streaming` pauses highlighting and collapsing so new lines stay visible. Long lines scroll horizontally, or wrap with `wrapLines`, which reads better in narrow widgets. Markdown uses CodeBlock for fenced code, and AgentChat passes its `highlighter` prop down. Related helpers: `countCodeLines`, `getCollapsedLineCount`, `highlightCode`, `useHighlightedLines`, `clearHighlightCache`.',
      },
      {
        type: 'usage',
        title: 'Copying',
        content:
          'The copy button writes the code to the clipboard, turns into a check for 1.4s and announces `Copied` through a polite status. Where the Clipboard API is missing or refused (plain http, an old WebView), it copies through a hidden selection and gives the focus back to the button. When both fail it announces `labels.copyFailed` and calls `onCopyError`; `onCopy` is called only after a copy that worked. Translate `copy`, `copied`, `copyFailed`, `showMore` and `showLess` through `labels`.',
      },
      {
        type: 'example',
        title: 'A file and a command',
        previewId: 'CodeBlock/basic',
        code: `<CodeBlock
  code={code}
  language="ts"
  title="agents/reviewer.ts"
  withLineNumbers
  highlightLines={[8, 9]}
  highlighter={highlighter}
/>
<CodeBlock code={command} language="bash" title="Bash" highlighter={highlighter} />`,
      },
      {
        type: 'example',
        title: 'Long output: scroll inside or collapse',
        previewId: 'CodeBlock/long',
        code: `<CodeBlock code={json} language="json" title="review_files → result" maxHeight={260} highlighter={highlighter} />
<CodeBlock code={code} language="ts" title="src/upload/retry.ts" withLineNumbers collapsedLines={8} highlighter={highlighter} />`,
      },
      {
        type: 'example',
        title: 'Streaming',
        previewId: 'CodeBlock/streaming',
        code: `<CodeBlock
  code={codeSoFar}
  language="ts"
  title="src/upload/retry.ts"
  withLineNumbers
  maxHeight={200}
  collapsedLines={8}
  streaming={isStreaming}
  highlighter={highlighter}
/>`,
      },
      {
        type: 'example',
        title: 'Plain, highlighted, numbered from 41, without copy',
        previewId: 'CodeBlock/variants',
        code: `<CodeBlock code={code} language="ts" title="Without a highlighter" />
<CodeBlock code={code} language="ts" title="With a highlighter" highlighter={highlighter} />
<CodeBlock
  code={stderr}
  title="stderr"
  withLineNumbers
  startLineNumber={41}
  highlightLines={[42]}
  labels={{ copy: "Copy error", copied: "Error copied" }}
/>
<CodeBlock code={command} language="bash" withCopy={false} />`,
      },
      {
        type: 'example',
        title: 'Narrow: scroll or wrap',
        previewId: 'CodeBlock/narrow',
        code: `<CodeBlock code={code} language="ts" withLineNumbers />
<CodeBlock code={code} language="ts" wrapLines />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  CodeBlock: {
    whenToUse: [
      'Code someone will copy: an install command, a config file, an API example, a snippet an agent wrote',
      'Tool inputs and outputs, logs or JSON that must keep their exact spacing – `maxHeight` keeps a long payload inside its card',
      'Pointing at a few lines – `highlightLines` marks them, `withLineNumbers` lets people refer to them',
    ],
    whenNotToUse: [
      'Code inside answer text – `Markdown` renders fenced code with this component already',
      'A whole tool call with its arguments and result – use `ToolCallCard`',
      'Terminal output – use `ShellOutput`',
      'Changes between two versions – use `DiffView`',
      'A single command or identifier inside a sentence – use inline `code` in `Markdown`',
    ],
    keyboard: [
      {
        keys: ['Tab'],
        action:
          'Moves to the copy button, then into the code when it scrolls, then to Show N more lines',
      },
      {
        keys: ['Enter', 'Space'],
        action: 'On the copy button: copies the code; on Show N more lines: expands or collapses',
      },
      {
        keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
        action: 'Scroll the code when it has the focus',
      },
    ],
    accessibility: [
      'A `figure` with the header as its `figcaption`; the code is a real `pre` and `code` with a `lang-*` class',
      'The copy button is named `Copy code`, then `Copied`; a polite status announces the copy, and `labels.copyFailed` when the copy did not work',
      'After a fallback copy the focus returns to the copy button',
      'When the code scrolls it becomes a focusable region named after the file, so keyboard users can scroll it; when it fits it is not a tab stop',
      'Line numbers are hidden from screen readers and cannot be selected, so copying by hand gives clean code',
      'Marked lines keep a 2px edge in forced colors',
      'Code always runs left to right, also on right-to-left pages; the expand toggle has `aria-expanded` and `aria-controls` pointing at the code, and its chevron is hidden from screen readers',
    ],
    motion: [
      'On copy the icon blurs into a check in 200ms (opacity) and 300ms (scale and blur) on `--ae-ease` and turns back after 1.4s; the button color and hover background change in 150ms',
      'A check shown after a click stays in the copied color while the pointer is still over the button',
      'Show N more lines opens and closes at once, without animation',
      'With `prefers-reduced-motion` the icon switches instantly; only the 150ms color change remains',
    ],
    responsive: [
      'Never wider than its container: long lines scroll inside the block, or wrap with `wrapLines`',
      "Line numbers scroll with long lines in Default; in the Modern look they stay in place and get the block's opaque background only while the code is scrolled sideways; the gutter grows with the number of digits",
      'On touch screens the header is 40px high, the copy button and Show N more lines are 40px touch targets',
      'In the Modern look the block is a flat panel with a hairline ring: a 36px header with the label at 12/16/500, code at 12/20 in the full text color, line numbers at 30%, a marked line tinted with the accent at 6–10% and a half-strength accent edge, and a thin scrollbar',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; a shiki highlighter uses its light and dark theme',
    ],
    notesForAi: [
      'Without `highlighter` the code is plain text; build one once with `createShikiHighlighter` and pass it everywhere',
      '`highlightLines` counts from `startLineNumber`, like the visible numbers',
      'Prefer `maxHeight` for tool output people scan, `collapsedLines` for code people read from the top',
      'Set `streaming` while code arrives from the model and turn it off when the stream ends – highlighting and collapsing wait until it is complete',
      '`collapsedLines` only collapses when at least 5 lines would be hidden; it is rounded down and never below 1, and a value that is not a finite number turns collapsing off. Use `expanded` and `onExpandedChange` to keep the state across re-mounts',
      'Pass `language` as the fence name (`ts`, `bash`, `json`); without `title` it is the header text, and without both the header reads `text`',
      'Use `onCopyError` to show your own message when copying is blocked; do not wrap the block in another copy button',
      'Translate `labels` when the product is not in English',
      'Do not restyle the inner elements from outside. A look or a parent changes them through the `--ae-code-block-*` tokens',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'CodeBlock',
      description:
        'Default change: The copy button is as high as other icon buttons in card headers (`--ae-control-height-sm`: 24px in Default, 28px in Modern, smaller in compact density) and takes `--ae-row-radius`, so it follows the `radius` setting like the copy button of DiffFileView. In the Modern look the block is a flat panel with a hairline ring instead of a raised card, the header and the Show more line are hairlines, code takes the full text color, the copy icon is quieter and the check after copying takes the text color, line numbers are lighter, a marked line has a softer tint, a half-strength accent edge and a darker number, the header label passes 4.5:1, the copy button hover is lighter, line numbers stay in place and get the panel background only while the code is scrolled sideways, and the scrollbar is thin. In Default line numbers scroll with the code and never paint a background, so no strip shows under them on a colored surface. In both looks: the focus ring of Show N more lines is drawn inside the button so the block does not clip it; the check after copying keeps its color while the pointer stays on the button; a long title keeps 8px from the copy button; on touch screens the header and the copy button are 40px; marked lines keep an edge in forced colors; copying falls back to a selection copy where the Clipboard API is missing and announces a failure. New: `onCopyError`, `expanded`, `defaultExpanded`, `onExpandedChange` and `labels.copyFailed`; `collapsedLines` below 1 keeps one line and a value that is not a number no longer collapses, `startLineNumber` that is not a number counts from 1 instead of printing NaN, and Show N more lines points at the code with `aria-controls`; tokens `--ae-code-block-number-position` and `--ae-code-block-copy-hover-bg`',
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  'code-block': '360px',
  'CodeBlock/basic': '500px',
  'CodeBlock/long': '940px',
  'CodeBlock/streaming': '420px',
  'CodeBlock/variants': '780px',
  'CodeBlock/narrow': '560px',
};
