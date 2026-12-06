# Markdown

Markdown is a streaming-aware renderer for assistant output: GFM tables, code highlighting via Shiki, callouts, and incremental updates during LLM streaming.

- Page: https://sinups.github.io/ai-kit/docs/markdown
- Group: Messages
- Import: `import { Markdown } from "@sinups/ai-kit";`

### When to use

- The text of an answer, including while it streams
- Markdown inside panels, such as a plan, a memory entry or a compaction summary

### When not to use

- A whole answer with its header, status, stop and retry – use `MessageList` or `AgentChat`; `Markdown` is only the text inside
- Actions under an answer such as copy and regenerate – use `MessageActions`
- Code on its own – use `CodeBlock`
- Text the person typed – use `UserMessage`
- Changes to a file – use `DiffView`
- A failed answer – use `ErrorMessage`; do not write the error into the Markdown text

### Usage

```tsx
import { Markdown } from "@sinups/ai-kit";

export function Answer({ text, streaming }: { text: string; streaming: boolean }) {
  return <Markdown content={text} streaming={streaming} streamingCaret frameBatched />;
}
```

### Notes

Renders the text of an answer: headings, paragraphs, ordered, unordered and task lists, tables, quotes, links, inline code and fenced code. Raw HTML in the text is not rendered. Fenced code is drawn by `CodeBlock` with a copy button; `controls={{ code: false }}` hides the button and `wrapLines` wraps long lines instead of scrolling them. Code is highlighted only when you pass `highlighter`, the same function `CodeBlock` takes. A GitHub alert such as `> [!TIP]` renders as a quote with a bold title. `textContrast="high"` gives body text the full text color in the Default look, where it is softened to 80%; the Modern look already uses the full color. The main example shows the answer inside a chat turn – the question, the agent name, a steering divider and a failure under the answer; in a product `MessageList` draws that turn around `Markdown`, so the answer itself stays plain text blocks.

### Streaming

Pass the whole text so far as `content` and set `streaming` while it grows. Finished blocks are parsed once and only the growing tail is parsed again, an unclosed code fence already renders as a code block, and the root carries `aria-busy`. `streamingCaret` shows a caret after the growing text. `frameBatched` commits arriving text at most once per animation frame. `tailGranularity` sets how the tail is revealed: `char` (default) shows every character, `word` holds back an unfinished word until its space arrives (a run without spaces longer than 32 characters is shown as it grows), `line` holds back an unfinished line. When `streaming` turns off, the rest of the text is shown at once and the caret goes away.

### Links and tables

Links render as links, except `javascript:`, `vbscript:`, `data:`, `blob:` and `file:` ones, which render as text. `onLinkClick(href, event)` sees every click, and `linkSchemes` names your own schemes such as `artifact`: such a link never navigates and only reaches `onLinkClick`. Wrap a chat in `MarkdownLinksProvider` to set both for every answer. A table wider than the answer scrolls inside its frame and becomes a focusable region named by `labels.table` (`Table` by default). `responsiveTables` shows a table with too many columns for the width as one card per row.

### Examples

#### Finished answer

```tsx
const content = [
  "# Release notes",
  "",
  "The retry queue now survives a restart of the worker.",
  "",
  "## What changed",
  "",
  "- Jobs are written to disk **before** they are acknowledged",
  "- A failed job waits `2s`, `8s` and `30s` before the next attempt",
  "- Read the [migration guide](https://example.com/migrate) before you upgrade",
  "",
  "```ts",
  "const queue = createQueue({ retries: 3, persist: true });",
  "```",
].join("\n");

<Markdown content={content} />
```

#### Streaming answer

```tsx
"use client";

import { useEffect, useState } from "react";
import { Markdown } from "@sinups/ai-kit";

export function Answer({ stream }: { stream: AsyncIterable<string> }) {
  const [content, setContent] = useState("");
  const [streaming, setStreaming] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for await (const delta of stream) {
        if (cancelled) return;
        setContent((current) => current + delta);
      }
      if (!cancelled) setStreaming(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [stream]);

  return (
    <Markdown
      content={content}
      streaming={streaming}
      streamingCaret
      frameBatched
      tailGranularity="word"
    />
  );
}
```

#### Tables and links

```tsx
const content = [
  "| Tool | Status | Last run |",
  "| --- | --- | --- |",
  "| Search | Ready | 2 minutes ago |",
  "| Bash | Ready | 14 minutes ago |",
  "| Browser | Needs sign-in | Yesterday |",
  "",
  "Visit the [docs](https://example.com) for the full list.",
].join("\n");

<Markdown content={content} />
```

#### Typography

```tsx
const content = [
  "# Heading 1",
  "## Heading 2",
  "### Heading 3",
  "#### Heading 4",
  "",
  "Body text with **bold**, *emphasis*, `inline code` and a [link](https://example.com).",
  "",
  "1. Read the failing test",
  "2. Find the regression",
  "   - It came with the cache change",
  "3. Ship the fix",
  "",
  "- [x] Reproduced locally",
  "- [ ] Covered by a test",
  "",
  "> A quote keeps the words of someone else apart from the answer.",
].join("\n");

<Markdown content={content} />
```

#### Long content in a narrow column

```tsx
<Box w={360}>
  <Markdown content={contentWithLongPathsAWideTableAndALongCommand} />
</Box>
```

#### Responsive tables

```tsx
<Box w={360}>
  <Markdown content={tableWithFiveColumns} responsiveTables />
</Box>
```

#### Your own link schemes

```tsx
const content = "The report is ready: [open the artifact](artifact:report-42).";

<Markdown
  content={content}
  linkSchemes={["artifact"]}
  onLinkClick={(href, event) => {
    event.preventDefault();
    openLink(href);
  }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| content (required) | `string` |  | Markdown source |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| textContrast | `'normal' \| 'high'` | `'normal'` | `'high'` gives paragraphs, lists and table cells the full text color instead of the softened one, `'normal'` by default |
| controls | `{ code?: boolean }` |  | Controls rendered in code blocks, `{ code: true }` by default |
| wrapLines | `boolean` | `false` | Wraps long lines in fenced code blocks instead of scrolling them horizontally, `false` by default |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter for fenced code blocks |
| streaming | `boolean` | `false` | Content is still arriving: finished blocks are parsed once and only the growing tail is re-parsed |
| frameBatched | `boolean` | `false` | Commits arriving text at most once per animation frame while streaming, `false` by default. A stream that ends, a hidden tab and `prefers-reduced-motion` commit right away. |
| tailGranularity | `MarkdownTailGranularity` | `'char'` | Reveals the growing tail by character (`'char'`, the default), by finished word (`'word'`) or by finished line (`'line'`) |
| responsiveTables | `boolean` | `false` | Shows tables with too many columns for the available width as one card per row, `false` by default |
| streamingCaret | `boolean` | `false` | Shows a caret after the growing text while `streaming`, `false` by default |
| labels | `Partial<MarkdownLabels>` |  | Overrides of the default English labels |

### Keyboard

- Tab: Moves through links, the copy button of each code block and a table that scrolls sideways
- Enter: Follows the focused link or copies the code of the focused copy button
- ← / →: Scroll a focused table that is wider than the answer

### Accessibility

- Renders real headings, lists, tables and blockquotes, so the structure reaches screen readers
- While `streaming` the root has `aria-busy`; it has no live region of its own, so announce the end of an answer where the answer is listed, as `MessageList` does
- Links with an `http`, `https` or `mailto` scheme (in any letter case) open in a new tab with `rel="noopener noreferrer"`; relative links stay in the tab; `javascript:`, `data:`, `blob:` and `file:` links render as plain text
- A link shows a 2px focus ring in the focus color. In the Modern look a link is underlined at rest, so it does not depend on color alone
- A table that scrolls sideways is a focusable `region` named by `labels.table`; a table that fits stays out of the tab order
- With `responsiveTables`, a stacked table is one vertical table per row with header cells, not a grid of divs
- Task list marks are read-only checkboxes outside the tab order
- The caret is decoration: it is drawn in CSS, is not announced, and stays visible in forced colors

### Motion

- `streamingCaret` shows a caret after the growing text: a hard blink once a second in the Default look, a soft 1.1s fade to 35% in the accent color in the Modern look
- While `streaming` the newest words fade in: 100ms in the Default look, 180ms from a 4px blur in the Modern look
- With `prefers-reduced-motion` the caret stays still, words appear at once and `frameBatched` commits text immediately
- A look changes the caret and the arrival of words through `--ae-markdown-caret-*` and `--ae-markdown-fresh-motion`

### Responsive behavior

- Long words, paths and URLs break; an image never grows wider than the answer
- A wide table scrolls horizontally inside its frame; `responsiveTables` turns it into one card per row instead
- `wrapLines` wraps code lines instead of scrolling them
- In the Modern look text is 13px on a 20px line with 10px between blocks, and fenced code is a flat panel; the Default look keeps 14px text and 8px between blocks
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the whole text so far as `content`, not the delta, and `streaming` while it grows; set `streaming` to false when the stream ends, fails or is stopped
- For a chat answer use `streaming`, `streamingCaret`, `frameBatched` and `tailGranularity="word"` together; use `tailGranularity="char"` for languages written without spaces
- Drive `content` from the real stream of the model, not from a timer
- Create `highlighter` once; results are cached per code and language. Without it code stays plain
- For your own link schemes such as `artifact:` set `linkSchemes` and `onLinkClick`, or wrap the chat in `MarkdownLinksProvider`
- Translate `labels.table` when the product is not in English; the default is `DEFAULT_MARKDOWN_LABELS`
- Size or place the answer with `className` and `style` on the root; both stay on it while streaming
- Do not wrap `Markdown` in a header, a status line or retry buttons of your own: `MessageList` renders the whole answer
- Do not restyle the inner elements from outside. A look or a parent changes them through the `--ae-markdown-*` tokens
