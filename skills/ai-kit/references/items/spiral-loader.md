# SpiralLoader

SpiralLoader is the mark of a thinking assistant: a short squiggle that runs along a curve. Put it before a word such as Thinking while the agent prepares a tool, a long plan or an approval.

- Page: https://sinups.github.io/ai-kit/docs/spiral-loader
- Group: Status
- Import: `import { SpiralLoader } from "@sinups/ai-kit";`

### When to use

- The assistant is thinking and there is nothing more specific to say yet
- The leading mark of a working line in a transcript, before a word such as Thinking

### When not to use

- A button, a status row or a tool header with work in progress – use `Spinner`
- Animated label text – use `TextShimmer`
- A full working line with time and tokens – use `AgentStatus`
- Loading a page or panel – use Mantine `Skeleton`

### Usage

```tsx
import { SpiralLoader } from "@sinups/ai-kit";

export function Example() {
  return <SpiralLoader />;
}
```

### Notes

The mark of an assistant that is thinking: a short squiggle that runs along a curve, four fast passes and then two slow ones. Put it before a word such as Thinking. size sets the square in px, 16 by default; rows of a transcript use 12. For work with a clear subject (saving, uploading, running a tool) use Spinner instead.

### Examples

#### Sizes

```tsx
<Group gap="xl">
  <SpiralLoader size={12} />
  <SpiralLoader />
  <SpiralLoader size={24} />
  <SpiralLoader size={32} />
</Group>
```

#### Before a label

```tsx
<Group gap={8} wrap="nowrap">
  <SpiralLoader size={12} />
  <Text size="sm" c="dimmed" truncate>
    Thinking
  </Text>
</Group>
```

#### Alone, with a label

```tsx
<SpiralLoader size={24} label="The assistant is thinking" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | `number` | `16` | Width and height in px, `16` by default |
| label | `string` |  | Names the wait for assistive tech: the loader becomes a `status` with this name. Without it the loader is decorative |

### Accessibility

- The SVG is `aria-hidden`; pair it with visible text that says what is going on
- With `label` the root is `role="status"` with that name, for a loader that stands alone

### Motion

- The squiggle runs in four fast passes of 0.5s, then two slow ones of 1s, and repeats
- Loaders on one screen run in phase with each other
- With `prefers-reduced-motion` it stays still as one arc inside its square

### Responsive behavior

- `size` sets the square in px, 16 by default; rows of a transcript use 12
- It is `inline-block` on the middle of the line and never shrinks in a flex row
- Color, opacity and stroke come from `--ae-spiral-color`, `--ae-spiral-opacity` and `--ae-spiral-stroke`; in the Default look it is the text color at 24%, so set these tokens rather than `color` alone

### Notes for AI

- Use it only for the thinking state; for work in progress in a button or a row use `Spinner`
- Without `label` it is decorative – never make it the only sign of loading
