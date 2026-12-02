# EffortSelector

EffortSelector picks the reasoning effort level with an extended thinking switch, as a segmented control, a select or a compact toolbar menu.

- Page: https://sinups.github.io/ai-kit/docs/effort-selector
- Group: Settings
- Import: `import { EffortSelector } from "@sinups/ai-kit";`

### When to use

- Choosing how hard the model reasons – low, medium, high, max or your own levels
- Turning extended thinking on and off next to the effort level
- A compact effort menu in the composer toolbar – `variant="inline"`

### When not to use

- Choosing the model itself – use `ModelPicker`
- Showing reasoning the model produced – use `ThinkingTool`

### Usage

```tsx
"use client";

import { useState } from "react";
import { EffortSelector, type EffortLevelValue } from "@sinups/ai-kit";

export function Example() {
  const [effort, setEffort] = useState<EffortLevelValue>("high");
  const [thinking, setThinking] = useState(true);
  return (
    <EffortSelector value={effort} onChange={setEffort} thinking={thinking} onThinkingChange={setThinking} />
  );
}
```

### Notes

Pick the reasoning effort: Low, Medium, High or Max by default, or your own `levels`. The selected level's description is shown under the control. It is a segmented control from `breakpoint` (380px of its own width) and a select when narrower; `variant="inline"` renders a compact menu button for a composer toolbar. Pass `thinking` together with `onThinkingChange` to add an extended thinking switch.

### Examples

#### Wide and narrow

```tsx
<EffortSelector value={effort} onChange={setEffort} thinking={thinking} onThinkingChange={setThinking} />
```

#### Inline in a toolbar

```tsx
<EffortSelector variant="inline" value={effort} onChange={setEffort} thinking={thinking} onThinkingChange={setThinking} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `EffortLevelValue` |  | Selected level value |
| onChange (required) | `(value: EffortLevelValue) => void` |  | Called with the picked level value |
| levels | `EffortLevel[]` | `DEFAULT_EFFORT_LEVELS` | Levels in order from the least to the most effort, `low`, `medium`, `high`, `max` by default |
| thinking | `boolean` | `false` | State of the extended thinking switch; the switch is rendered only together with `onThinkingChange` |
| onThinkingChange | `(thinking: boolean) => void` |  | Called when extended thinking is toggled |
| variant | `'default' \| 'inline'` | `'default'` | `default` renders a labeled control, `inline` renders a compact menu button for a composer toolbar, `default` by default |
| breakpoint | `number` | `380` | Component width in px from which the levels are a segmented control instead of a select, `380` by default |
| disabled | `boolean` | `false` | Disables the control |
| labels | `Partial<EffortSelectorLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Left / Right: In the segmented control: moves to the next or previous level
- Up / Down: In the select or the inline menu: moves through levels
- Enter: Picks the highlighted level
- Esc: Closes the select or the inline menu

### Accessibility

- The segmented control and the select are labelled by the visible label through `aria-labelledby`
- The description of the selected level is an `aria-live="polite"` region
- The inline button's `aria-label` includes the current level, and the current level in the menu has `aria-current` and a check

### Motion

- The segmented control's indicator slides to the selected level; with `prefers-reduced-motion` it moves instantly
- The inline menu scales in over 220 ms inside `AiKitProvider`, without animation with `prefers-reduced-motion`

### Responsive behavior

- From 380 px of its own width (`breakpoint`) levels are a segmented control, below that a select
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Controlled only: `value` and `onChange` carry the level's `value` string
- The thinking switch renders only when `onThinkingChange` is passed; `thinking` alone shows nothing
- Pass your provider's levels as `levels`, ordered from least to most effort, each with `value`, `label` and optional `description`
