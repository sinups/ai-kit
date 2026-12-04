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

A find bar for a conversation: query input, a `3/12` counter, previous and next buttons and close. Enter goes to the next match, Shift+Enter to the previous one, Escape closes; while an input method is composing text (Chinese, Japanese, Korean) Enter and Escape stay with the input method. The counter appears once the query is not empty and shows `labels.noResults` (`0/0`) when nothing matches; the arrows are disabled without matches. The component is controlled and does not search by itself. In most apps you do not render it: set `withSearch` on AgentChat or MessageList and Mod+F opens this bar, highlights matches in the transcript and scrolls to the active one. Render it yourself for a custom transcript, using the exported helpers: `findTextMatches` (case-insensitive matches in a string), `findDomMatches` (DOM ranges inside an element, skipping `[data-search-ignore]`) and `stepMatchIndex` (wrap-around navigation). In the Default look the bar has a 1px border and the medium radius; in the Modern look it floats like a popover: no border, the popover shadow, the tool radius, an accent caret, a muted magnifier and tabular digits in the counter. It fits a 360px widget.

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

#### States: matches, no matches, empty query

```tsx
<TranscriptSearch value="retry" activeIndex={0} total={6} {...handlers} />
<TranscriptSearch value="timeout" activeIndex={-1} total={0} {...handlers} />
<TranscriptSearch value="" activeIndex={-1} total={0} {...handlers} />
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

- Enter: Calls `onNext`, unless an input method is composing text
- Shift / Enter: Calls `onPrevious`
- Escape: Calls `onClose`, unless an input method is composing text

### Accessibility

- The bar has `role="search"` and the input is named by `labels.input`
- The `3/12` counter is a polite live region: moving between matches and later changes of the count are announced. The counter mounts together with its first value, so the very first count after typing into an empty bar may not be read out
- Previous, next and close are icon buttons with `aria-label`s; previous and next are disabled without matches
- Enter and Escape are left to an input method while it composes text, so CJK input is not cut off
- The bar carries `data-search-ignore`, so its own text is never counted as a match

### Motion

- No motion of its own

### Responsive behavior

- One row that never wraps; the input shrinks first, so the bar fits a 360px widget
- Previous, next and close have a 40px touch zone on touch screens, in both looks; the visible buttons keep their size
- On touch screens the query is 16px in both looks, so mobile browsers do not zoom in on focus
- In the Modern look the bar floats like a popover: no border, the popover shadow and the tool radius; the query is 13px; close is the same subtle icon button as the arrows, in both looks
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Fully controlled: you own `value`, `activeIndex`, `total` and what `onNext`, `onPrevious` and `onClose` do
- `activeIndex` is 0-based and `-1` when there is no match
- Use the exported `findDomMatches` and `stepMatchIndex` instead of writing match and wrap-around logic
- The input has `autoFocus`, so mount the bar only when search opens
