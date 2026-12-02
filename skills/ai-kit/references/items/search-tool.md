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
};

export function Example() {
  return <SearchTool part={part} />;
}
```

### Notes

Render grouped search results. Provide input.query/pattern and output.results (or pass results directly with the results prop). Use defaultOpen to keep it expanded.

### Examples

#### Rich results

```tsx
<SearchTool
  part={part}
/>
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
- For `tool-Grep` and `tool-Glob` the finished label comes from the tool registry title
