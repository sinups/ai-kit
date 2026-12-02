# Markdown

Markdown is a streaming-aware renderer for assistant output: GFM tables, code highlighting via Shiki, callouts, and incremental updates during LLM streaming.

- Page: https://sinups.github.io/ai-kit/docs/markdown
- Group: Messages
- Import: `import { Markdown } from "@sinups/ai-kit";`

### When to use

- Answer text, including while it streams
- Markdown inside panels, such as a plan, a memory entry or a compaction summary

### When not to use

- Code on its own – use `CodeBlock`
- Text the person typed – use `UserMessage`
- Changes to a file – use `DiffView`

### Usage

```tsx
import { Markdown } from "@sinups/ai-kit";

const content = [
  "# Release notes",
  "",
  "- Added streaming markdown",
  "- Improved tool rendering",
  "",
  "## Example",
  "",
  "Use \"Markdown\" to render assistant text as it streams.",
  "",
  "```ts",
  "console.log(\"Hello from markdown\");",
  "```",
].join("\n");

export function Example() {
  return <Markdown content={content} />;
}
```

### Notes

Render streaming markdown with headings, lists, tables, blockquotes, and code fences. External links get safe target/rel handling.

### Links and caret

Links render as links, except `javascript:`, `vbscript:`, `data:`, `blob:` and `file:` ones, which render as text. `onLinkClick(href, event)` sees every click, and `linkSchemes` names your own schemes such as `artifact:`: such a link never navigates and only reaches `onLinkClick`. Wrap a chat in `MarkdownLinksProvider` to set both for every answer. `streamingCaret` shows a caret after the growing text while `streaming`.

### Examples

#### Release note snippet

```tsx
const content = [
  "# Release notes",
  "",
  "- Added streaming markdown",
  "- Improved tool rendering",
  "",
  "## Example",
  "",
  "Use \"Markdown\" to render assistant text as it streams.",
  "",
  "```ts",
  "console.log(\"Hello from markdown\");",
  "```",
].join("\n");

<Markdown content={content} />
```

#### Tables + links

```tsx
const content = [
  "| Tool | Status |",
  "| --- | --- |",
  "| Search | Ready |",
  "| Bash | Ready |",
  "",
  "Visit [docs](https://example.com) for details.",
].join("\n");

<Markdown content={content} />
```

#### Streaming update

```tsx
import { useEffect, useState } from "react";

const fullContent = [
  "### Working plan",
  "",
  "- Parse input context",
  "- Extract constraints",
  "- Draft outline",
  "",
  "#### Draft",
  "We will deliver a tight summary, then provide supporting details.",
  "",
  "```ts",
  "const steps = [\"parse\", \"outline\", \"draft\"];",
  "```",
  "",
  "| Step | Status |",
  "| --- | --- |",
  "| Parse | Done |",
  "| Outline | Done |",
  "| Draft | Running |",
  "",
  "Final answer coming next...",
].join("\n");

export function Example() {
  const [content, setContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const runStream = () => {
    setContent("");
    setIsStreaming(true);
    let i = 0;
    const tick = () => {
      i += 1;
      setContent(fullContent.slice(0, i));
      if (i >= fullContent.length) {
        setIsStreaming(false);
        return;
      }
      setTimeout(tick, 18);
    };
    setTimeout(tick, 120);
  };

  useEffect(() => {
    runStream();
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-xs text-muted-foreground">
          {isStreaming ? "Streaming..." : "Idle"}
        </div>
        <button
          type="button"
          onClick={runStream}
          className="text-xs px-2 py-1 rounded-md border border-border bg-background hover:bg-muted transition-colors"
        >
          Replay
        </button>
      </div>
      <Markdown content={content} />
    </div>
  );
}
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| content (required) | `string` |  | Markdown source |
| className | `string` |  | Class name added to the root element |
| textContrast | `'normal' \| 'high'` |  |  |
| controls | `{ code?: boolean }` |  | Controls rendered in code blocks, `{ code: true }` by default |
| wrapLines | `boolean` | `false` | Wraps long lines in fenced code blocks instead of scrolling them horizontally, `false` by default |
| highlighter | `SyntaxHighlighter` |  | Syntax highlighter for fenced code blocks |
| streaming | `boolean` | `false` | Content is still arriving: finished blocks are parsed once and only the growing tail is re-parsed |
| frameBatched | `boolean` | `false` | Commits arriving text at most once per animation frame while streaming, `false` by default. A stream that ends, a hidden tab and `prefers-reduced-motion` commit right away. |
| tailGranularity | `MarkdownTailGranularity` | `'char'` | Reveals the growing tail by character (`'char'`, the default) or by finished line (`'line'`) |
| responsiveTables | `boolean` | `false` | Shows tables with too many columns for the available width as one card per row, `false` by default |
| streamingCaret | `boolean` | `false` | Shows a caret after the growing text while `streaming`, `false` by default |

### Accessibility

- Renders real headings, lists, tables and blockquotes, so the structure reaches screen readers
- External links open in a new tab with `rel="noopener noreferrer"`; `javascript:`, `data:`, `blob:` and `file:` links render as plain text
- With `responsiveTables`, a stacked table is one vertical table per row with header cells, not a grid of divs

### Motion

- `streamingCaret` blinks a caret after the growing text; `prefers-reduced-motion` stops the blink
- With `frameBatched`, the newest words fade in; with `prefers-reduced-motion` they appear at once and buffered text commits immediately

### Responsive behavior

- Long words break; wide tables scroll horizontally inside their frame
- `responsiveTables` turns a table with too many columns for the width into one card per row
- `wrapLines` wraps code lines instead of scrolling them; colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the whole text so far as `content`, not the delta, and `streaming` while it grows
- Create `highlighter` once; results are cached per code and language
- For your own link schemes such as `artifact:` set `linkSchemes` and `onLinkClick`, or wrap the chat in `MarkdownLinksProvider`
