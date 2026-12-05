# CodeBlock

A code block with a header (the `title`, or the language), a copy button, optional line numbers, marked lines and collapsing.

- Page: https://sinups.github.io/ai-kit/docs/code-block
- Group: Messages
- Import: `import { CodeBlock } from "@sinups/ai-kit";`

### When to use

- Code someone will copy: an install command, a config file, an API example, a snippet an agent wrote
- Tool inputs and outputs, logs or JSON that must keep their exact spacing – `maxHeight` keeps a long payload inside its card
- Pointing at a few lines – `highlightLines` marks them, `withLineNumbers` lets people refer to them

### When not to use

- Code inside answer text – `Markdown` renders fenced code with this component already
- A whole tool call with its arguments and result – use `ToolCallCard`
- Terminal output – use `ShellOutput`
- Changes between two versions – use `DiffView`
- A single command or identifier inside a sentence – use inline `code` in `Markdown`

### Usage

```tsx
import { CodeBlock, createShikiHighlighter } from "@sinups/ai-kit";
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
}
```

### Notes

A code block with a header (the `title`, or the language), a copy button, optional line numbers, marked lines and collapsing. Without `highlighter` the code is plain text; pass any function that returns token lines, or adapt a shiki instance you created with `createShikiHighlighter`, which uses a light and a dark theme so colors follow the color scheme. Results are cached, and async highlighters render plain text until tokens arrive. `highlightLines` tints the lines you point at, counted like the visible numbers from `startLineNumber`. `maxHeight` keeps long output inside the block, which then scrolls and becomes a focusable region. `collapsedLines` hides the rest behind `Show N more lines` only when at least 5 lines would be hidden; `expanded`, `defaultExpanded` and `onExpandedChange` control it from outside. `streaming` pauses highlighting and collapsing so new lines stay visible. Long lines scroll horizontally, or wrap with `wrapLines`, which reads better in narrow widgets. Markdown uses CodeBlock for fenced code, and AgentChat passes its `highlighter` prop down. Related helpers: `countCodeLines`, `getCollapsedLineCount`, `highlightCode`, `useHighlightedLines`, `clearHighlightCache`.

### Copying

The copy button writes the code to the clipboard, turns into a check for 1.4s and announces `Copied` through a polite status. Where the Clipboard API is missing or refused (plain http, an old WebView), it copies through a hidden selection and gives the focus back to the button. When both fail it announces `labels.copyFailed` and calls `onCopyError`; `onCopy` is called only after a copy that worked. Translate `copy`, `copied`, `copyFailed`, `showMore` and `showLess` through `labels`.

### Examples

#### A file and a command

```tsx
<CodeBlock
  code={code}
  language="ts"
  title="agents/reviewer.ts"
  withLineNumbers
  highlightLines={[8, 9]}
  highlighter={highlighter}
/>
<CodeBlock code={command} language="bash" title="Bash" highlighter={highlighter} />
```

#### Long output: scroll inside or collapse

```tsx
<CodeBlock code={json} language="json" title="review_files → result" maxHeight={260} highlighter={highlighter} />
<CodeBlock code={code} language="ts" title="src/upload/retry.ts" withLineNumbers collapsedLines={8} highlighter={highlighter} />
```

#### Streaming

```tsx
<CodeBlock
  code={codeSoFar}
  language="ts"
  title="src/upload/retry.ts"
  withLineNumbers
  maxHeight={200}
  collapsedLines={8}
  streaming={isStreaming}
  highlighter={highlighter}
/>
```

#### Plain, highlighted, numbered from 41, without copy

```tsx
<CodeBlock code={code} language="ts" title="Without a highlighter" />
<CodeBlock code={code} language="ts" title="With a highlighter" highlighter={highlighter} />
<CodeBlock
  code={stderr}
  title="stderr"
  withLineNumbers
  startLineNumber={41}
  highlightLines={[42]}
  labels={{ copy: "Copy error", copied: "Error copied" }}
/>
<CodeBlock code={command} language="bash" withCopy={false} />
```

#### Narrow: scroll or wrap

```tsx
<CodeBlock code={code} language="ts" withLineNumbers />
<CodeBlock code={code} language="ts" wrapLines />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| code (required) | `string` |  | Source code |
| language | `string` |  | Language passed to the highlighter and shown in the header, `text` by default |
| title | `React.ReactNode` |  | Header text shown instead of the language, for example a file name |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter, the code stays plain when omitted or when it returns `null` |
| withLineNumbers | `boolean` |  | Shows line numbers |
| startLineNumber | `number` |  | Number of the first line, `1` by default; a value that is not a finite number counts as `1` |
| wrapLines | `boolean` |  | Wraps long lines instead of scrolling horizontally, `false` by default |
| highlightLines | `number[]` |  | Lines to mark, counted from `startLineNumber`, with a tint and an accent edge |
| maxHeight | `number \| string` |  | After this height the code scrolls inside and becomes a focusable region, for example `320` or `"40vh"` |
| withCopy | `boolean` |  | Shows the copy button, `true` by default |
| onCopy | `(code: string) => void` |  | Called with the code after it was copied |
| onCopyError | `(error: unknown) => void` |  | Called when neither the clipboard nor the fallback could take the code |
| collapsedLines | `number \| false` |  | Collapses long code behind "Show N more lines" after this many lines (at least 1, rounded down; not a finite number turns it off), `false` by default |
| expanded | `boolean` |  | Controlled state of the lines hidden by `collapsedLines` |
| defaultExpanded | `boolean` |  | Initial state of the lines hidden by `collapsedLines`, `false` by default |
| onExpandedChange | `(expanded: boolean) => void` |  | Called when "Show N more lines" or "Show less" is pressed |
| streaming | `boolean` |  | Code is still arriving: highlighting and collapsing wait until it is complete |
| labels | `Partial<CodeBlockLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the copy button, then into the code when it scrolls, then to Show N more lines
- Enter / Space: On the copy button: copies the code; on Show N more lines: expands or collapses
- ArrowUp / ArrowDown / ArrowLeft / ArrowRight: Scroll the code when it has the focus

### Accessibility

- A `figure` with the header as its `figcaption`; the code is a real `pre` and `code` with a `lang-*` class
- The copy button is named `Copy code`, then `Copied`; a polite status announces the copy, and `labels.copyFailed` when the copy did not work
- After a fallback copy the focus returns to the copy button
- When the code scrolls it becomes a focusable region named after the file, so keyboard users can scroll it; when it fits it is not a tab stop
- Line numbers are hidden from screen readers and cannot be selected, so copying by hand gives clean code
- Marked lines keep a 2px edge in forced colors
- Code always runs left to right, also on right-to-left pages; the expand toggle has `aria-expanded` and `aria-controls` pointing at the code, and its chevron is hidden from screen readers

### Motion

- On copy the icon blurs into a check in 200ms (opacity) and 300ms (scale and blur) on `--ae-ease` and turns back after 1.4s; the button color and hover background change in 150ms
- A check shown after a click stays in the copied color while the pointer is still over the button
- Show N more lines opens and closes at once, without animation
- With `prefers-reduced-motion` the icon switches instantly; only the 150ms color change remains

### Responsive behavior

- Never wider than its container: long lines scroll inside the block, or wrap with `wrapLines`
- Line numbers scroll with long lines in Default; in the Modern look they stay in place and get the block's opaque background only while the code is scrolled sideways; the gutter grows with the number of digits
- On touch screens the header is 40px high, the copy button and Show N more lines are 40px touch targets
- In the Modern look the block is a flat panel with a hairline ring: a 36px header with the label at 12/16/500, code at 12/20 in the full text color, line numbers at 30%, a marked line tinted with the accent at 6–10% and a half-strength accent edge, and a thin scrollbar
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; a shiki highlighter uses its light and dark theme

### Notes for AI

- Without `highlighter` the code is plain text; build one once with `createShikiHighlighter` and pass it everywhere
- `highlightLines` counts from `startLineNumber`, like the visible numbers
- Prefer `maxHeight` for tool output people scan, `collapsedLines` for code people read from the top
- Set `streaming` while code arrives from the model and turn it off when the stream ends – highlighting and collapsing wait until it is complete
- `collapsedLines` only collapses when at least 5 lines would be hidden; it is rounded down and never below 1, and a value that is not a finite number turns collapsing off. Use `expanded` and `onExpandedChange` to keep the state across re-mounts
- Pass `language` as the fence name (`ts`, `bash`, `json`); without `title` it is the header text, and without both the header reads `text`
- Use `onCopyError` to show your own message when copying is blocked; do not wrap the block in another copy button
- Translate `labels` when the product is not in English
- Do not restyle the inner elements from outside. A look or a parent changes them through the `--ae-code-block-*` tokens
