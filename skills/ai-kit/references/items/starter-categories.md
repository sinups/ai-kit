# StarterCategories

Starter questions grouped by category for an empty chat.

- Page: https://sinups.github.io/ai-kit/docs/starter-categories
- Group: Chat
- Import: `import { StarterCategories } from "@sinups/ai-kit";`

### When to use

- An empty chat with many starter questions that read better grouped by topic
- The `emptyState.content` of `AgentChat`, under the greeting

### When not to use

- A short flat list of starters – use `Suggestions` or `emptyState.suggestions`
- Choosing a mode or a model – use `ModeSelector` or `ModelPicker`

### Usage

```tsx
import { useState } from "react";
import { AgentChat, StarterCategories } from "@sinups/ai-kit";

const categories = [
  { id: "code", label: "Code", starters: [{ id: "tests", label: "Write tests for a file", value: "Write tests for " }] },
  { id: "docs", label: "Docs", starters: [{ id: "readme", label: "Draft a README" }] },
];

export function Example({
  send,
  stop,
}: {
  send: (message: { role: "user"; content: string }) => void;
  stop: () => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <AgentChat
      messages={[]}
      status="ready"
      onSend={send}
      onStop={stop}
      draft={draft}
      onDraftChange={setDraft}
      emptyState={{
        title: "What are we working on?",
        content: (
          <StarterCategories categories={categories} onSelect={(item) => setDraft(item.value ?? item.label)} />
        ),
      }}
    />
  );
}
```

### Notes

Starter questions grouped by category for an empty chat. The category row is a group of buttons with `aria-pressed` that control the list under it; the starters are `Suggestions` chips. The first category is picked by default, also when `categories` arrive after the first render (an empty list or a placeholder first, the loaded list later) and when a new list no longer has the picked id; `defaultValue={null}` starts with none, and a category the person cleared stays cleared. When the component picks the first category itself in these cases, an uncontrolled `onChange` hears about it too. Pass `value` and `onChange` to control it; a second click on the picked category calls `onChange(null)`. Put it in `emptyState.content` of `AgentChat`, which renders host content under the greeting in both the `welcome` and `center` layouts, and fill the composer with the picked starter through `draft`. In the Modern look the categories are quiet 28px pills without a ring, 13px labels and muted icons, a level above the outlined starter chips; the picked one is a flat 6% tint, hover a lighter 3% tint. In Windows high contrast the picked category gets a highlight outline. On touch screens every category button is 40px tall.

### Examples

#### Empty chat with categories

```tsx
<AgentChat
  emptyState={{
    title: "What are we working on?",
    content: <StarterCategories categories={categories} onSelect={(item) => setDraft(item.value ?? item.label)} />,
  }}
  draft={draft}
  onDraftChange={setDraft}
  {...chat}
/>
```

#### None picked, centered

```tsx
<StarterCategories
  categories={categories}
  defaultValue={null}
  align="center"
  onSelect={(item) => setPicked(item)}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| categories (required) | `StarterCategory[]` |  | Categories shown as tabs, each with its own list of starter prompts |
| value | `string \| null` |  | Id of the picked category, `null` when none is; controlled |
| defaultValue | `string \| null` |  | Category picked initially when uncontrolled, the first one by default |
| onChange | `(id: string \| null) => void` |  | Called with the picked category, or with `null` when the picked one is clicked again |
| onSelect (required) | `(item: SuggestionItem) => void` |  | Called with the starter the user clicked |
| align | `'start' \| 'center'` | `'start'` | Alignment of both rows, `start` by default as in `ChatWelcome` |
| labels | `Partial<StarterCategoriesLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the category buttons, then the starters
- Enter / Space: On a category: picks it, or clears it when it is already picked; on a starter: calls `onSelect`

### Accessibility

- The category row is a `role="group"` named by `labels.categories`
- Each category button has `aria-pressed` and `aria-controls` pointing at the starter list, so the picked state is not carried by color alone

### Motion

- Category buttons fade their background and text color over 150 ms; nothing moves, so reduced motion needs no change

### Responsive behavior

- Takes the full width; the category row and the starter chips wrap onto more lines
- `align="center"` centers both rows for the centered empty-state layout
- Category buttons are 40px tall on touch screens
- In the Modern look categories are quiet 28px pills without a ring, 13px labels and muted icons; the picked one is a flat 6% tint, hover 3%, fades on the kit curve
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Fill the composer from `onSelect` through the `draft` prop of `AgentChat`
- `value` and `onChange` control the picked category; `null` means none is picked
- The first category is picked by default, also when the list loads after the first render; pass `defaultValue={null}` to start with none
