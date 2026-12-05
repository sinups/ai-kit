# OutputStylePicker

OutputStylePicker lets users choose how the agent writes answers with radio cards showing a description and a sample answer.

- Page: https://sinups.github.io/ai-kit/docs/output-style-picker
- Group: Settings
- Import: `import { OutputStylePicker } from "@sinups/ai-kit";`

### When to use

- Choosing how answers are written – concise, explanatory, learning or your own styles – with a sample for each
- An output style section in settings or onboarding

### When not to use

- Choosing a model or effort – use `ModelPicker` or `EffortSelector`
- Choosing a chat mode – use `ModeSelector`

### Usage

```tsx
"use client";

import { useState } from "react";
import { OutputStylePicker, type OutputStyle } from "@sinups/ai-kit";

const styles: OutputStyle[] = [
  { id: "default", name: "Default", description: "Concise answers focused on the task", example: "Fixed the retry in client.ts." },
  { id: "explanatory", name: "Explanatory", description: "Explains the trade-offs behind each change" },
];

export function Example() {
  const [style, setStyle] = useState<string | null>("default");
  return <OutputStylePicker styles={styles} value={style} onChange={setStyle} label="Output style" />;
}
```

### Notes

Choose how the agent writes its answers. Each style is a radio card with its name, description and an optional sample answer; cards form one to three columns depending on the component width. `withExamples={false}` keeps the cards short.

### Examples

#### Wide

```tsx
<OutputStylePicker styles={outputStyles} value={style} onChange={setStyle} label="Output style" description="How the agent writes its answers" />
```

#### Narrow without examples

```tsx
<OutputStylePicker styles={outputStyles} value={style} onChange={setStyle} withExamples={false} />
```

#### Disabled while a session runs

```tsx
<OutputStylePicker
  styles={outputStyles}
  value="explanatory"
  onChange={setStyle}
  label="Output style"
  description="Applies from the next session"
  disabled
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| styles (required) | `OutputStyle[]` |  | Styles to choose from |
| value (required) | `string \| null` |  | Id of the selected style |
| onChange (required) | `(id: string) => void` |  | Called with the id of the picked style |
| label | `React.ReactNode` |  | Group label |
| description | `React.ReactNode` |  | Group description under the label |
| labelledBy | `string` |  | Id of an element that names the group when `label` is not set, for example a section heading |
| withExamples | `boolean` | `true` | Shows the example answer on each card, `true` by default |
| disabled | `boolean` | `false` | Disables every card |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down / Left / Right: Moves to the next or previous style and selects it
- Tab: Moves into and out of the group

### Accessibility

- A `radiogroup` of radio cards, each with `role="radio"` and `aria-checked`
- Named by `label`, or by another element through `labelledBy` when the heading lives outside
- The selected card has a radio dot and an accent border, not only a color change

### Motion

- No motion of its own

### Responsive behavior

- One column by default, two from 440 px and three from 760 px of the container's width
- In the Modern look the cards have more padding and each sample sits in a quiet well with upright text instead of an italic quote with a side rule; on the selected card the well takes the card surface so it stays visible on the tint
- With `disabled` the cards fade to 60% opacity and show a not-allowed pointer in both looks; the selected card stays readable
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `styles` is an array of `{ id, name, description, example? }`; `value` and `onChange` carry the `id`
- Hide the samples with `withExamples={false}` when space is tight
- Give the group a name: pass `label`, or `labelledBy` with the id of your section heading
