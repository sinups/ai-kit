# TranscriptSearch

A find bar for a conversation: query input, a `3/12` counter, previous and next buttons and close.

- Page: https://sinups.github.io/ai-kit/docs/transcript-search
- Group: Chat
- Import: `import { TranscriptSearch } from "@sinups/ai-kit";`

### When to use

- A find bar over a custom transcript that is not `MessageList`
- Hosts that run the search themselves and only need the bar, the counter and the navigation

### When not to use

- Search inside a kit transcript – set `withSearch` on `AgentChat` or `MessageList`
- Finding an earlier prompt to send again – use `PromptHistorySearch`
- Searching commands or actions – use `CommandPalette`

### Usage

```tsx
"use client";

import { useState } from "react";
import { TranscriptSearch, stepMatchIndex } from "@sinups/ai-kit";

export function Example({ total, onClose }: { total: number; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  return (
    <TranscriptSearch
      value={query}
      onChange={(value) => {
        setQuery(value);
        setActiveIndex(0);
      }}
      activeIndex={total === 0 ? -1 : activeIndex}
      total={total}
      onNext={() => setActiveIndex((index) => stepMatchIndex(index, total, 1))}
      onPrevious={() => setActiveIndex((index) => stepMatchIndex(index, total, -1))}
      onClose={onClose}
    />
  );
}
```

### Notes

A find bar for a conversation: query input, a `3/12` counter, previous and next buttons and close. Enter goes to the next match, Shift+Enter to the previous one, Escape closes. The counter appears once the query is not empty and shows `0/0` when nothing matches; the arrows are disabled without matches. The component is controlled and does not search by itself. In most apps you do not render it: set `withSearch` on AgentChat or MessageList and Mod+F opens this bar, highlights matches in the transcript and scrolls to the active one. Render it yourself for a custom transcript, using the exported helpers: `findTextMatches` (case-insensitive matches in a string), `findDomMatches` (DOM ranges inside an element, skipping `[data-search-ignore]`) and `stepMatchIndex` (wrap-around navigation). The bar is a compact Paper that fits a 360px widget.

### Examples

#### Custom transcript

```tsx
const perMessage = messages.map((text) => findTextMatches(text, query));
const total = perMessage.reduce((sum, ranges) => sum + ranges.length, 0);

<TranscriptSearch
  value={query}
  onChange={setQuery}
  activeIndex={activeIndex}
  total={total}
  onNext={() => setActiveIndex(stepMatchIndex(activeIndex, total, 1))}
  onPrevious={() => setActiveIndex(stepMatchIndex(activeIndex, total, -1))}
  onClose={close}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `string` |  | Search query |
| onChange (required) | `(value: string) => void` |  | Called with the new query |
| activeIndex (required) | `number` |  | Index of the active match, `-1` when there is none |
| total (required) | `number` |  | Number of matches |
| onNext (required) | `() => void` |  | Moves to the next match, also on Enter |
| onPrevious (required) | `() => void` |  | Moves to the previous match, also on Shift+Enter |
| onClose (required) | `() => void` |  | Closes the search, also on Escape |
| inputRef | `React.Ref<HTMLInputElement>` |  | Ref of the input, for focusing it from a shortcut |
| labels | `Partial<TranscriptSearchLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter: Calls `onNext`
- Shift / Enter: Calls `onPrevious`
- Escape: Calls `onClose`

### Accessibility

- The bar has `role="search"` and the input is named by `labels.input`
- The `3/12` counter is a polite live region, so moving between matches is announced
- Previous, next and close are icon buttons with `aria-label`s; previous and next are disabled without matches
- The bar carries `data-search-ignore`, so its own text is never counted as a match

### Motion

- No motion of its own

### Responsive behavior

- One row that never wraps; the input shrinks first, so the bar fits a 360px widget
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Fully controlled: you own `value`, `activeIndex`, `total` and what `onNext`, `onPrevious` and `onClose` do
- `activeIndex` is 0-based and `-1` when there is no match
- Use the exported `findDomMatches` and `stepMatchIndex` instead of writing match and wrap-around logic
- The input has `autoFocus`, so mount the bar only when search opens
