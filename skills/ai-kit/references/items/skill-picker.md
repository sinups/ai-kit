# SkillPicker

SkillPicker selects several skills with search by name and tag, pills and disabled skill markers.

- Page: https://sinups.github.io/ai-kit/docs/skill-picker
- Group: Agents & skills
- Import: `import { SkillPicker } from "@sinups/ai-kit";`

### When to use

- Attaching several skills to an agent, a task or a message
- Long skill lists that need fuzzy search by name and tags

### When not to use

- Browsing and managing skills – use `SkillCatalog`
- Running a command or skill from the composer – use `CommandPalette`

### Usage

```tsx
"use client";

import { useState } from "react";
import { SkillPicker, type Skill } from "@sinups/ai-kit";

export function Example({ skills }: { skills: Skill[] }) {
  const [value, setValue] = useState<string[]>([]);
  return <SkillPicker skills={skills} value={value} onChange={setValue} label="Skills" />;
}
```

### Notes

Pick several skills by id in a form, for example the skills loaded for an agent. The combobox searches skill names and tags, shows picked skills as pills and marks disabled skills.

### Examples

#### Pick skills

```tsx
<SkillPicker skills={skills} value={value} onChange={setValue} label="Skills" description="Loaded for this agent" />
```

#### Disabled

```tsx
<SkillPicker skills={skills} value={["code-review", "pdf"]} onChange={setValue} label="Skills" disabled />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| skills (required) | `Skill[]` |  | Skills that can be picked |
| value (required) | `string[]` |  | Ids of picked skills |
| onChange (required) | `(value: string[]) => void` |  | Called with the new ids |
| label | `React.ReactNode` |  | Input label |
| description | `React.ReactNode` |  | Text under the label |
| error | `React.ReactNode` |  | Validation message |
| placeholder | `string` | `'Pick skills'` | Placeholder shown while nothing is picked, `Pick skills` by default |
| disabled | `boolean` | `false` | Disables the input |
| maxDropdownHeight | `number` | `240` | Maximum height of the options dropdown in px, `240` by default |
| labels | `Partial<SkillPickerLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- ↑ / ↓: Moves through matching skills
- Enter: Adds or removes the highlighted skill and keeps the list open
- Backspace: In an empty field: removes the last picked skill
- Esc: Closes the list

### Accessibility

- Options carry `aria-selected` and a check mark for picked skills
- The field is labelled by `label` when it's a string, by `placeholder` otherwise
- Disabled skills stay pickable and carry a Disabled badge
- A disabled picker does not open its options on click

### Motion

- The dropdown scales in over 220 ms; under `prefers-reduced-motion` it opens without animation

### Responsive behavior

- Picked skills wrap as pills inside the field; the dropdown scrolls past `maxDropdownHeight`, 240 px by default
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `value` holds skill ids, not names; `onChange` gets the full next array
- Typing highlights the first match, so Enter picks it right away
