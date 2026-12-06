# SearchTool

SearchTool renders grouped web search results - tabs per source, snippets, and dates - so agents can cite and the user can verify at a glance.

- Page: https://sinups.github.io/ai-kit/docs/search-tool
- Group: Tools
- Import: `import { SearchTool } from "@sinups/ai-kit";`

### When to use

- `tool-WebSearch`, `tool-Grep` and `tool-Glob` parts – one row that says how many results came back
- Searches where people only sometimes want the list of hits – the row opens into the query and the results

### When not to use

- Search results the answer cites – show them in the message with `Markdown`
- Searching past conversations – use `TranscriptSearch`
- A search that ran inside a sub-agent with other tools – let `ToolGroup` show it as a nested row

### Usage

```tsx
import { SearchTool } from "@sinups/ai-kit";

const mockResults = {
  results: [
    { source: "google", title: "United UA837 SFO→NRT · $1,105 economy", date: "google.com/flights" },
    { source: "expedia", title: "SFO–Tokyo · 14 results from $1,089", date: "expedia.com" },
  ],
};

const part = {
  type: "tool-WebSearch",
  toolCallId: "search-1",
  state: "output-available",
  input: { query: "best flights to Tokyo" },
  output: mockResults,
  durationMs: 1500,
};

export function Example() {
  return <SearchTool part={part} />;
}
```

### Notes

Render a `tool-WebSearch`, `tool-Grep` or `tool-Glob` part as one row that opens into the query and what came back. The query comes from `input.query` or `input.pattern`. Web results come from `output.results` as `{ source, title, date? }` (or the `results` prop); for `tool-Grep` and `tool-Glob` the row carries the tool icon, the registry title (`Grepped 2 files`, `Found 3 files`) and the pattern after it, and opens into the paths of `output.filenames` (or the `files` prop). The open panel always starts with `Searched for "…"` and the full query, because the pattern on the row is cut at 40 characters. A row with nothing to list does not open. `defaultOpen` starts it open. In Modern the whole 44px card is the button: a 16px icon (a search icon when none is passed), the title, and at the right edge a status mark (spinner, check, or warning for a failed call) and a down chevron; the open card shows a hairline and the results inside the same card.

### Examples

#### Rich results

```tsx
<SearchTool
  part={part}
/>
```

#### Grep with matched files

```tsx
const grepPart = {
  type: "tool-Grep",
  toolCallId: "grep-1",
  state: "output-available",
  input: { pattern: "refreshToken", path: "src" },
  output: { numFiles: 2, filenames: ["src/upload/client.ts", "src/auth/session.ts"] },
};

<SearchTool part={grepPart} defaultOpen />
```

#### Pending search

```tsx
const pendingPart = {
  type: "tool-WebSearch",
  toolCallId: "search-2",
  state: "input-streaming",
  input: { query: "redis sliding window rate limiting" },
};

<SearchTool part={pendingPart} />
```

#### Alt source set

```tsx
const altResults = {
  results: [
    { source: "arxiv", title: "Quantum error correction below threshold · Acharya 2024", date: "arxiv.org" },
    { source: "scholar", title: "Utility of quantum computing · Kim et al · 567 cites", date: "scholar.google.com" },
  ],
};

const altPart = {
  type: "tool-WebSearch",
  toolCallId: "search-3",
  state: "output-available",
  input: { query: "quantum error correction" },
  output: altResults,
};

<SearchTool part={altPart} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `ToolPart` |  | Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` |
| results | `SearchResult[]` |  | Results override, `part.output.results` is used when omitted |
| files | `string[]` |  | Matched file paths override, `part.output.filenames` of `tool-Grep` and `tool-Glob` is used when omitted |
| defaultOpen | `boolean` |  | Initial expanded state of the results panel |
| labels | `Partial<SearchToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the row when it has results
- Enter / Space: Opens or closes the results panel

### Accessibility

- The row is a real button with `aria-expanded` and `aria-controls` once there are results
- A closed panel is `inert` and `aria-hidden`
- The finished label states the count in text ("Found 3 results")

### Motion

- The label shimmers while the search runs and stays at least 600 ms before it changes, so a fast search does not flash
- The panel unfolds and the chevron turns; with `prefers-reduced-motion` both switch instantly and the shimmer becomes plain text

### Responsive behavior

- The query and result titles are cut with an ellipsis; the list scrolls past 200px
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- The query is read from `part.input.query` or `part.input.pattern`
- Results come from `part.output.results` as `{ source, title, date? }[]`; entries without a string `source` and `title` are dropped – pass `results` to map your own shape
- For `tool-Grep` and `tool-Glob` the finished label and the pattern after it come from the tool registry; the label counts `output.numFiles`, or the length of `output.filenames` when it is missing, and the row opens into the paths of `output.filenames` – pass `files` to list your own
- A repeated path in `files` or `output.filenames` is listed once
- The row `detail` of Grep and Glob is the pattern cut at 40 characters; the full pattern stays in the panel header, so do not rely on the row to show it
- Pass `isError` to `SearchGroupRich` for a failed search; `SearchTool` reads it from `part.state === 'output-error'`. Only a look with the status mark on (Modern) shows it
- Modern prints the time a finished search took after the check, read from `part.durationMs` or `part.startedAt` / `part.finishedAt` (`1.5s`, `800ms`); pass `duration` in ms to `SearchGroupRich` yourself. Default shows no time
