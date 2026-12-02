# CodeBlock

A code block with a header (the `title`, or the language), a copy button, optional line numbers and optional collapsing.

- Page: https://sinups.github.io/ai-kit/docs/code-block
- Group: Messages
- Import: `import { CodeBlock } from "@sinups/ai-kit";`

### When to use

- Code shown outside an answer, such as a file in `ArtifactPanel` or tool output
- Code that needs line numbers, a file name in the header or collapsing

### When not to use

- Code inside answer text – `Markdown` renders fenced code with this component already
- Terminal output – use `ShellOutput`
- Changes between two versions – use `DiffView`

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
      collapsedLines={20}
    />
  );
}
```

### Notes

A code block with a header (the `title`, or the language), a copy button, optional line numbers and optional collapsing. Without `highlighter` the code is plain text; pass any function that returns token lines, or adapt a shiki instance you created with `createShikiHighlighter`, which uses a light and a dark theme so colors follow the color scheme. Results are cached, and async highlighters render plain text until tokens arrive. `collapsedLines` hides the rest behind `Show N more lines` only when at least 5 lines would be hidden; `streaming` pauses collapsing so new lines stay visible. Long lines scroll horizontally, or wrap with `wrapLines`, which reads better in narrow widgets. Markdown uses CodeBlock for fenced code, and AgentChat passes its `highlighter` prop down. Related helpers: `countCodeLines`, `getCollapsedLineCount`, `highlightCode`, `useHighlightedLines`, `clearHighlightCache`.

### Examples

#### Line numbers and collapsing

```tsx
<CodeBlock code={code} language="ts" title="src/upload/retry.ts" withLineNumbers collapsedLines={12} />
<CodeBlock code="yarn test src/upload --watch=false" language="bash" />
```

#### Narrow: scroll or wrap

```tsx
<CodeBlock code={code} language="ts" />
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
| startLineNumber | `number` |  | Number of the first line, `1` by default |
| wrapLines | `boolean` |  | Wraps long lines instead of scrolling horizontally, `false` by default |
| withCopy | `boolean` |  | Shows the copy button, `true` by default |
| collapsedLines | `number \| false` |  | Collapses long code behind "Show N more lines" after this many lines, `false` by default |
| streaming | `boolean` |  | Code is still arriving: highlighting and collapsing wait until it is complete |
| labels | `Partial<CodeBlockLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the copy button: copies the code; on Show N more lines: expands or collapses

### Accessibility

- The copy button is named `Copy code` and becomes `Copied` for two seconds after a copy
- The expand toggle has `aria-expanded`
- The body is a real `pre` and `code` with a `lang-*` class

### Motion

- The copy icon turns into a check with a short scale and fade; with `prefers-reduced-motion` it switches instantly

### Responsive behavior

- Long lines scroll horizontally; `wrapLines` wraps them, which reads better in narrow widgets
- The line-number gutter grows with the number of digits
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; a shiki highlighter uses its light and dark theme

### Notes for AI

- Without `highlighter` the code is plain text; build one once with `createShikiHighlighter`
- Set `streaming` while code arrives – highlighting and collapsing wait until it is complete
- `collapsedLines` only collapses when at least 5 lines would be hidden
