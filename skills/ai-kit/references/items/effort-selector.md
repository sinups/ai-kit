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
- Choosing a chat mode such as plan or auto-accept – use `ModeSelector`
- Showing reasoning the model produced – use `ThinkingTool`
- Any other choice between a few options – use Mantine `SegmentedControl` directly; it gets the same look from the kit theme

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

Pick the reasoning effort: Low, Medium, High or Max by default, or your own `levels`. A level is an `EffortLevel`: `value` (passed to `onChange`), `label` and an optional `description` shown under the control while that level is selected. From `breakpoint` (380px of its own width) the levels are a segmented control, below that a select; levels whose labels do not fit the width stay a select even past the breakpoint, so a long label is never cut. `variant="inline"` renders a compact menu button for a composer toolbar: the brain icon, the level name and a chevron. In the Modern look it is a 28px button with 13/20 text, 6px padding, the control radius and a 14px chevron; inside the `InputBar` toolbar it takes the size of the mode and model pickers there (32px, 15/22), and below 36em it shows only the icon and the chevron, like them, with the name kept in its accessible label. Its geometry reads the `--ae-effort-selector-trigger-*` tokens and `--ae-effort-selector-chevron-size`. Pass `thinking` together with `onThinkingChange` to add an extended thinking switch, 12px below the level description (`--ae-effort-selector-section-gap`). `labels` translates the field label, the switch label and its description (`EffortSelectorLabels`: `label`, `thinking`, `thinkingDescription`; English defaults in `DEFAULT_EFFORT_SELECTOR_LABELS`). The default levels are exported as `DEFAULT_EFFORT_LEVELS`, so you can translate their labels and descriptions and pass them back as `levels`. `disabled` locks the levels, the switch and the inline button. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. In the Modern look the segments are sized by their labels instead of stretching across the component, and the inline menu is as wide as its longest description so every level stays one line.

### Examples

#### Wide and narrow

```tsx
// Full width: segments with the thinking switch. A 360px widget: a select
<EffortSelector value={effort} onChange={setEffort} thinking={thinking} onThinkingChange={setThinking} />
<EffortSelector value={effort} onChange={setEffort} breakpoint={400} />
```

#### Inline in a toolbar

```tsx
<EffortSelector variant="inline" value={effort} onChange={setEffort} thinking={thinking} onThinkingChange={setThinking} />
```

#### Long labels

```tsx
// Past the breakpoint, but the labels need more room than the column has: a select
<EffortSelector
  value={effort}
  onChange={setEffort}
  levels={[
    { value: "low", label: "Low effort", description: "Fastest answers, minimal reasoning" },
    { value: "medium", label: "Medium (recommended)", description: "Balanced speed and depth" },
    { value: "high", label: "High reasoning effort", description: "Thinks longer on harder problems" },
    { value: "max", label: "Maximum", description: "Deepest reasoning, slowest and most expensive" },
  ]}
/>
```

#### Your own levels, one without a description

```tsx
<EffortSelector
  value={effort}
  onChange={setEffort}
  levels={[
    { value: "quick", label: "Quick" },
    { value: "standard", label: "Standard", description: "Reads the files it needs before answering" },
    { value: "deep", label: "Deep", description: "Plans, checks its work and runs the tests" },
  ]}
/>
```

#### Disabled

```tsx
<EffortSelector value="high" onChange={setEffort} thinking onThinkingChange={setThinking} disabled />
<EffortSelector variant="inline" value="high" onChange={setEffort} disabled />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| value (required) | `EffortLevelValue` |  | Selected level value, controlled; one of `levels[].value` |
| onChange (required) | `(value: EffortLevelValue) => void` |  | Called with the picked level value |
| levels | `EffortLevel[]` | `DEFAULT_EFFORT_LEVELS` | Levels in order from the least to the most effort, `low`, `medium`, `high`, `max` by default |
| thinking | `boolean` | `false` | State of the extended thinking switch; the switch is rendered only together with `onThinkingChange` |
| onThinkingChange | `(thinking: boolean) => void` |  | Called when extended thinking is toggled |
| variant | `'default' \| 'inline'` | `'default'` | `default` renders a labeled control, `inline` renders a compact menu button for a composer toolbar, `default` by default |
| breakpoint | `number` | `380` | Component width in px from which the levels are a segmented control instead of a select, `380` by default. Levels whose labels do not fit the width stay a select |
| disabled | `boolean` |  | Disables the levels, the switch and the inline button. Inside a disabled `InputBar` it is on by default; pass `false` to keep the selector working there |
| labels | `Partial<EffortSelectorLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the levels, then to the thinking switch
- Left / Right / Up / Down: In the segments: selects the previous or next level, wrapping around
- Home / End: In the segments: selects the first or the last level
- Space: Toggles the thinking switch
- Up / Down: In the select or the inline menu: moves through levels
- Enter: In the select or the inline menu: picks the highlighted level or toggles thinking
- Esc: Closes the select or the inline menu; the menu returns focus to its button

### Accessibility

- The segments are a radio group and the select a combobox, both named by the visible label; the label is tied to the select, so a click on it focuses the field
- The description of the selected level is a permanent `aria-live="polite"` region referenced by `aria-describedby`, so a change of level is announced even when the previous level had no description
- When the width crosses the breakpoint while the levels have focus, the focus moves to the new control instead of the page
- In the inline menu the levels are `menuitemradio` and extended thinking is a `menuitemcheckbox`, each with `aria-checked`; the switch drawn inside the item is decorative and hidden from assistive technology
- The inline button's `aria-label` includes the current level

### Motion

- The selected segment's indicator slides to the new level over 320 ms on the kit curve, text color changes over 150 ms; with `prefers-reduced-motion` the indicator moves instantly
- The inline menu and the select dropdown scale in from their button over 220 ms on the kit curve inside `AiKitProvider`, without animation with `prefers-reduced-motion`

### Responsive behavior

- From 380 px of its own width (`breakpoint`) levels are a segmented control, below that a select; levels whose labels need more room than the width stay a select
- On touch screens the select, the inline button and the menu items are at least 40 px tall
- Default stretches the segments across the component; Modern sizes each segment by its label, so the segments appear as soon as their labels fit
- The inline menu is 260 px in Default; in Modern it is as wide as its longest description, never wider than the viewport
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Controlled only: `value` and `onChange` carry the level's `value` string
- The thinking switch renders only when `onThinkingChange` is passed; `thinking` alone shows nothing
- Pass your provider's levels as `levels`, ordered from least to most effort, each with `value`, `label` and optional `description`
- A `value` that is not one of the `levels` selects no segment, and the inline button shows the raw value – map unknown provider values to a level first
- Lower `breakpoint` to keep segments in a narrow widget when your labels are short; long labels fall back to a select on their own
- It has no card of its own: on a settings page put several pickers in one `Paper variant="card"` about 440 px wide, separated by `Divider`, as the main preview does; in a card that narrow lower `breakpoint` (300 fits the default levels) so the levels stay segments
- One `EffortSelector` per setting: give each its own `levels` and `labels.label`, for example a second picker for code review depth
- A look changes the width of the segments, the width of the inline menu and the description line through `--ae-effort-selector-*` tokens; the segments themselves are styled by the theme's `--ae-segmented-*` tokens
