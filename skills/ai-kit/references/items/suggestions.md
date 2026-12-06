# Suggestions

Suggestions renders quick-action chips above the InputBar so users can kick off common agent flows like Write, Plan, Code, or Learn with one tap.

- Page: https://sinups.github.io/ai-kit/docs/suggestions
- Group: Input
- Import: `import { Suggestions } from "@sinups/ai-kit";`

### When to use

- A few starter prompts in the empty state of a chat
- Follow-up ideas above the composer that fill in a prompt on click

### When not to use

- Grouped starters with categories and descriptions – use `StarterCategories`
- Commands that stay pinned and toggle on and off – use `CommandToggles`
- Inside the composer – pass the items to `suggestions` of `InputBar` instead of rendering them yourself

### Usage

```tsx
import { InputBar } from "@sinups/ai-kit";
import { IconCalendar, IconCode, IconPencil, IconSearch } from "@tabler/icons-react";
import { useState } from "react";

const items = [
  {
    id: "write",
    label: "Write",
    value: "Write a concise project update with key milestones.",
    icon: <IconPencil className="h-3.5 w-3.5" aria-hidden />,
  },
  {
    id: "learn",
    label: "Learn",
    value: "Explain this codebase architecture in plain language.",
    icon: <IconSearch className="h-3.5 w-3.5" aria-hidden />,
  },
  {
    id: "code",
    label: "Code",
    value: "Generate a clean starter implementation for this feature.",
    icon: <IconCode className="h-3.5 w-3.5" aria-hidden />,
  },
  {
    id: "calendar",
    label: "From Calendar",
    value: "Draft my agenda from tomorrow's calendar events.",
    icon: <IconCalendar className="h-3.5 w-3.5" aria-hidden />,
  },
];

export function Example() {
  const [value, setValue] = useState("");

  return (
    <InputBar
      value={value}
      onChange={setValue}
      onSend={({ content }) => console.log(content)}
      status="ready"
      onStop={() => {}}
      suggestions={{
        items,
        className: "justify-center",
        itemClassName: "h-7 rounded-[6px] px-2 text-sm",
      }}
    />
  );
}
```

### Notes

Show quick prompt chips and write the selected suggestion into InputBar for fast message drafting. Use disabled to pause interaction and item.className for per-chip styling.

### Examples

#### Icons + text

```tsx
import { IconCalendar, IconCode, IconPencil, IconSearch } from "@tabler/icons-react";

const items = [
  { id: "write", label: "Write", icon: <IconPencil className="h-3.5 w-3.5" aria-hidden /> },
  { id: "learn", label: "Learn", icon: <IconSearch className="h-3.5 w-3.5" aria-hidden /> },
  { id: "code", label: "Code", icon: <IconCode className="h-3.5 w-3.5" aria-hidden /> },
  { id: "calendar", label: "From Calendar", icon: <IconCalendar className="h-3.5 w-3.5" aria-hidden /> },
];

<Suggestions
  items={items}
  onSelect={(item) => console.log(item)}
  className="justify-center"
  itemClassName="h-7 rounded-[6px] px-2 text-sm"
/>
```

#### Fill InputBar

```tsx
const [value, setValue] = useState("");

<InputBar
  value={value}
  onChange={setValue}
  onSend={handleSend}
  status="ready"
  onStop={handleStop}
  suggestions={{
    items,
    className: "justify-center",
    itemClassName: "h-7 rounded-[6px] px-2 text-sm",
  }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| items (required) | `SuggestionItem[]` |  | Chips to show, in order; an empty list renders nothing |
| onSelect (required) | `(item: SuggestionItem) => void` |  | Called with the clicked chip; insert `item.value ?? item.label` into the composer |
| disabled | `boolean` |  | Turns every chip off, for example while a response streams |
| className | `string` |  | Class name added to the root element |
| itemClassName | `string` |  | Class name applied to every suggestion chip |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves between the chips
- Enter / Space: Picks the focused chip

### Accessibility

- Every chip is a real button whose name is its `label`; icons are decorative
- `disabled` disables every chip, so they are skipped by Tab

### Motion

- Hover fades the background and text color over 150 ms; nothing moves

### Responsive behavior

- Chips wrap onto new lines when the row runs out of width
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `onSelect` gets the whole item; insert `item.value ?? item.label` into the composer or send it directly
- Give every item a stable `id`; it is the React key
- Nothing is rendered when `items` is empty, so no wrapper check is needed
