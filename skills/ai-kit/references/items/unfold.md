# Unfold

Unfold opens and closes a block by animating grid rows, keeps hidden content inert and stops moving under reduced motion.

- Page: https://sinups.github.io/ai-kit/docs/unfold
- Group: Primitives
- Import: `import { Unfold } from "@sinups/ai-kit";`

### When to use

- The body of a card, a row or a section that opens under its header
- Content with buttons or fields that must be reachable on the frame it opens
- Content that should keep its state while closed

### When not to use

- A list of sections where one is open at a time – use Mantine `Accordion`
- A tool call with a header, a status and a body – use `ToolCallCard`
- A floating layer over the page – use Mantine `Popover` or `Menu`
- Heavy content that should not exist while closed – render it by condition inside your own wrapper

### Usage

```tsx
import { useId, useState } from "react";
import { Button } from "@mantine/core";
import { Unfold } from "@sinups/ai-kit";

export function Example() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <Button aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        Details
      </Button>
      <Unfold open={open} id={id}>
        The body of the disclosure
      </Unfold>
    </>
  );
}
```

### Notes

The body of a disclosure that grows to the height of its content. It is controlled: you keep `open` and render the trigger yourself. The content stays mounted while closed, so it keeps its state, and it is available on the very frame it opens: a button inside can be focused or clicked without waiting for the animation. While closed the body is `inert` and hidden from assistive tech. `contentClassName` styles the inner element that holds the content; put padding there or on your own wrapper, not on the root.

### Examples

#### Open and closed

```tsx
<Button aria-expanded={open} aria-controls={id} onClick={toggle}>
  {open ? "Hide details" : "Show details"}
</Button>
<Unfold open={open} id={id}>
  <Text size="xs" c="dimmed">214 tests passed and 2 failed.</Text>
  <Button size="xs" variant="default">Run again</Button>
</Unfold>
```

#### Long content

```tsx
<Unfold open={open} id={id}>
  <Text size="xs" c="dimmed">{report}</Text>
</Unfold>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| open (required) | `boolean` |  | Whether the content is shown |
| children | `React.ReactNode` |  | Content that unfolds; it stays mounted while closed |
| contentClassName | `string` |  | Class name added to the inner element that holds the content |
| ref | `React.Ref<HTMLDivElement>` |  | Ref of the root element |

### Keyboard

- Enter / Space: On your trigger: opens or closes the body
- Tab: Skips everything inside a closed body

### Accessibility

- Give the trigger `aria-expanded` and `aria-controls` with the `id` of the body
- A closed body is `inert` and `aria-hidden`: nothing inside takes focus or is read
- Focus stays on the trigger when the body opens or closes

### Motion

- The height grows from zero in `--ae-duration-unfold` on `--ae-ease`; the content fades in over 240ms
- Closing takes the same time
- With `prefers-reduced-motion` the body opens and closes at once

### Responsive behavior

- The body takes the width of its parent and the height of its content at any width
- Content is clipped by the body while it moves; put shadows and focus rings inside with a padding

### Notes for AI

- Keep `open` in your state and toggle it from a button with `aria-expanded` and `aria-controls`
- Do not wrap the content in a condition: `Unfold` keeps it mounted so the height can animate
- Put padding on `contentClassName` or on a wrapper inside, not on the root: the root must be able to shrink to zero
