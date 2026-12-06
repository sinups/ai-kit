# ActionRow

A row for scripted timelines rather than live tool parts.

- Page: https://sinups.github.io/ai-kit/docs/action-row
- Group: Tools
- Import: `import { ActionRow } from "@sinups/ai-kit";`

### When to use

- Timeline demos and scripted replays where a step plays for `step.duration` and then completes
- A placeholder row with a rotating "Brewing…" style label before the tool name is known

### When not to use

- Real tool parts from a chat – use `ToolRenderer`
- A row with your own label and details – use `ToolRowBase` or `GenericTool`

### Usage

```tsx
"use client";

import { useState } from "react";
import { ActionRow, type StepState, type ToolCallStep } from "@sinups/ai-kit";

const step: ToolCallStep = {
  id: "step-1",
  type: "tool-call",
  toolName: "Updated upload client",
  toolDetail: "src/upload/client.ts",
  duration: 2_000,
};

export function Example() {
  const [state, setState] = useState<StepState>("animating");
  return <ActionRow step={step} state={state} index={0} onComplete={() => setState("complete")} />;
}
```

### Notes

A row for scripted timelines rather than live tool parts. While `state` is `animating` it shows a rotating shimmer label (`Brewing...`, `Crafting...`, chosen by `index`); after `step.duration` milliseconds it calls `onComplete`, and once complete it shows `step.toolName`. Use it for product tours, demos and onboarding replays built from `ToolCallStep` objects. For real agent output, render tool parts with ToolRenderer or MessageList instead. `useToolComplete` is the hook behind the timer.

### Examples

#### Animated step

```tsx
<ActionRow step={step} state={state} index={0} onComplete={() => setState("complete")} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| step (required) | `ToolCallStep` |  | Timeline step describing the tool call |
| state (required) | `StepState` |  | Animation state of the step, the card shows shimmer while `animating` |
| onComplete (required) | `() => void` |  | Called once `step.duration` elapses while animating |
| index (required) | `number` |  | Index of the action in the timeline, selects the shimmer label |
| shimmerLabels | `readonly string[]` |  | Shimmer labels picked in turn by `index`, the English `Brewing...` set by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Skips the row: it is a status line without controls

### Accessibility

- Plain text with no interactive parts; the finished row shows `step.toolName`

### Motion

- The label shimmers while `state` is `animating`; with `prefers-reduced-motion` it is plain muted text

### Responsive behavior

- One line; the label never wraps
- Modern: a 44px card (14px inline padding, a 16px tool icon, tool surface and card shadow) with the status mark at the right edge, so a timeline of action rows lines up with `GenericTool` and `ToolRenderer` cards; Default keeps a plain line without icon or mark
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `state="animating"` shows the shimmer label picked by `index` (Modern adds a spinner at the right edge); `state="complete"` shows `step.toolName` (Modern shows a check). `step.toolDetail` is not shown
- `onComplete` fires once after `step.duration` ms while `state` is `animating` – move `state` to `complete` there
- `index` picks the shimmer label in turn from `shimmerLabels`, the English `Brewing…`, `Crafting…`, `Processing…`, `Preparing…` by default; a negative or fractional `index` still picks a label
