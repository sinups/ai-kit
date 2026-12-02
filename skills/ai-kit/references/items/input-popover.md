# InputPopover

A thin wrapper over Mantine Popover with the dropdown look of the composer pickers (ModelPicker, ModeSelector).

- Page: https://sinups.github.io/ai-kit/docs/input-popover
- Group: Input
- Import: `import { InputPopover } from "@sinups/ai-kit";`

### When to use

- A custom picker in the composer toolbar that should look like `ModelPicker` and `ModeSelector`
- Small panels opened from a toolbar button – a list of options, a short form

### When not to use

- Choosing a model or a mode – use `ModelPicker` or `ModeSelector`
- A searchable list of many commands – use `CommandPalette`
- A panel with a form and a confirm step – use `ConfirmDialog` or a Mantine `Modal`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button, Stack } from "@mantine/core";
import { InputPopover } from "@sinups/ai-kit";

export function Example({ branches }: { branches: string[] }) {
  const [branch, setBranch] = useState(branches[0]);
  const [open, setOpen] = useState(false);

  return (
    <InputPopover
      open={open}
      onOpenChange={setOpen}
      trigger={<Button size="xs" variant="default">{branch}</Button>}
    >
      <Stack gap={2} p={4}>
        {branches.map((name) => (
          <Button
            key={name}
            size="xs"
            variant="subtle"
            onClick={() => {
              setBranch(name);
              setOpen(false);
            }}
          >
            {name}
          </Button>
        ))}
      </Stack>
    </InputPopover>
  );
}
```

### Notes

A thin wrapper over Mantine Popover with the dropdown look of the composer pickers (ModelPicker, ModeSelector). Use it for your own toolbar controls in InputBar `leftActions` or `rightActions` so they match. The trigger element's own `onClick` still runs and then toggles the dropdown; a non-element trigger is wrapped in a span. It works controlled (`open` and `onOpenChange`) or uncontrolled (`defaultOpen`). `side` and `align` map to Mantine positions (`top` and `start` by default, so it opens above the composer), `sideOffset` sets the gap. The dropdown renders in a portal, so it is not clipped by a narrow widget.

### Examples

#### Branch picker

```tsx
<InputPopover
  open={open}
  onOpenChange={setOpen}
  side="bottom"
  trigger={<Button size="xs" variant="default">{branch}</Button>}
>
  {branchList}
</InputPopover>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| trigger (required) | `React.ReactNode` |  | Element that toggles the popover |
| children (required) | `React.ReactNode` |  | Dropdown content |
| open | `boolean` |  | Controlled opened state |
| defaultOpen | `boolean` |  | Initial opened state in uncontrolled mode |
| onOpenChange | `(open: boolean) => void` |  |  |
| side | `PopoverSide` | `'top'` | Side of the trigger the dropdown is placed on, `'top'` by default |
| align | `PopoverAlign` | `'start'` | Alignment along the chosen side, `'start'` by default |
| sideOffset | `number` | `8` | Distance between the trigger and the panel in px, `8` by default |
| className | `string` |  | Class name applied to the dropdown |
| style | `React.CSSProperties` |  |  |

### Keyboard

- Enter / Space: On a button trigger: opens or closes the panel
- Escape: Closes the panel without closing a modal around it

### Accessibility

- Built on Mantine `Popover` with `returnFocus`, so focus goes back to the trigger on close
- Pass a real button as `trigger`; a non-element trigger is wrapped in a `span` that can't be focused

### Motion

- The panel scales in from the trigger over 220 ms, from below when it opens above; with `prefers-reduced-motion` it appears without animation

### Responsive behavior

- At least 180 px wide; `side`, `align` and `sideOffset` place it around the trigger
- Rendered in a portal, with colors, radius and density of the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Control it with `open` and `onOpenChange` and close it yourself after a pick
- The trigger's own `onClick` and `onKeyDown` still run; the popover adds its toggle after them
