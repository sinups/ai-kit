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

A thin wrapper over Mantine Popover with the dropdown look of the composer pickers (ModelPicker, ModeSelector). Use it for your own toolbar controls in InputBar `leftActions` or `rightActions` so they match. The trigger element's own `onClick` still runs and then toggles the dropdown; a non-element trigger is wrapped in a span. It works controlled (`open` and `onOpenChange`) or uncontrolled (`defaultOpen`). `disabled` keeps the dropdown closed: clicks and arrow keys on the trigger do nothing; turn the trigger itself off too. `side` and `align` map to Mantine positions (`top` and `start` by default, so it opens above the composer), `sideOffset` sets the gap. The dropdown renders in a portal, so it is not clipped by a narrow widget.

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
| children (required) | `React.ReactNode` |  | Dropdown content; rows marked with `data-popover-item` are walked with the arrow keys, Home and End |
| open | `boolean` |  | Controlled opened state |
| defaultOpen | `boolean` |  | Initial opened state in uncontrolled mode |
| onOpenChange | `(open: boolean) => void` |  | Called with the next opened state; in controlled mode the host updates `open` here |
| side | `PopoverSide` | `'top'` | Side of the trigger the dropdown is placed on: `'top'`, `'bottom'`, `'left'` or `'right'`; `'top'` by default |
| align | `PopoverAlign` | `'start'` | Alignment along the chosen side: `'start'`, `'center'` or `'end'`; `'start'` by default |
| sideOffset | `number` | `8` | Distance between the trigger and the panel in px, `8` by default |
| disabled | `boolean` | `false` | Keeps the panel closed: clicks and arrow keys on the trigger do nothing, `false` by default |
| trapFocus | `boolean` | `true` | Moves focus into the open panel and keeps Tab inside it, `true` by default; pass `false` when the page opens the panel on its own, so the page keeps the focus |
| className | `string` |  | Class name applied to the dropdown |
| style | `React.CSSProperties` |  | Inline styles applied to the dropdown |

### Keyboard

- Enter / Space: On a button trigger: opens or closes the panel; focus moves into the panel when it opens. On a panel that is already open while the focus is outside it (`trapFocus={false}`), moves the focus into it instead of closing it
- ↓ / ↑: On the trigger: opens the panel. On a row marked with `data-popover-item`: moves to the next or previous row, in a loop
- Home / End: On a marked row: moves to the first or last row
- Tab: Cycles through the controls of the open panel
- Escape: In the panel or on the trigger: closes the panel without closing a modal around it

### Accessibility

- Built on Mantine `Popover` with `trapFocus` and `returnFocus`: focus moves into the panel when it opens, to the element with `data-autofocus` or the first control, and goes back to the trigger on close. `trapFocus={false}` leaves the focus where it is, for a panel the page opens on its own
- The panel is a `dialog` labelled by its trigger
- Pass a real button as `trigger`; a non-element trigger is wrapped in a `span` that can't be focused

### Motion

- The panel scales in from the trigger over 220 ms, from below when it opens above; with `prefers-reduced-motion` it appears without animation

### Responsive behavior

- At least 180 px wide and never wider than the viewport minus 32 px; `side` (`'top'`, `'bottom'`, `'left'`, `'right'`), `align` (`'start'`, `'center'`, `'end'`) and `sideOffset` place it around the trigger. Near the left or right edge of the screen it moves in so 16 px stay free; near the top or bottom edge, which matters for `side` `'left'` or `'right'`, it keeps Mantine's 5 px
- Rendered in a portal, with colors, radius and density of the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Control it with `open` and `onOpenChange` and close it yourself after a pick
- Pass `trapFocus={false}` only while the page, not the person, holds the panel open; otherwise the page loses its focus and keyboard shortcuts to the panel
- Put `data-popover-item` on every row of a list inside it to get arrow keys, Home and End; put `data-autofocus` on the row that should take focus first
- The trigger's own `onClick` and `onKeyDown` still run; the popover adds its toggle after them
