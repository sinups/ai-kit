# SpiralLoader

SpiralLoader is a Lottie-based waiting animation tuned for agent pauses - tool prep, long plans, or approval gates.

- Page: https://sinups.github.io/ai-kit/docs/spiral-loader
- Group: Status
- Import: `import { SpiralLoader } from "@sinups/ai-kit";`

### When to use

- A small loader next to text while the assistant processes
- Rows where a spinner would be too heavy

### When not to use

- Animated label text – use `TextShimmer`
- A full working line with time and tokens – use `AgentStatus`
- Loading a page or panel – use Mantine `Skeleton`

### Usage

```tsx
import { SpiralLoader } from "@sinups/ai-kit";

export function Example() {
  return <SpiralLoader size={24} />;
}
```

### Notes

Render the spiral loader. Use size to control the square canvas and className for layout styling.

### Examples

#### Sizes

```tsx
<div className="flex items-center gap-4">
  <SpiralLoader size={16} />
  <SpiralLoader size={24} />
  <SpiralLoader size={32} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| size | `number` | `16` | Width and height in px, `16` by default |

### Accessibility

- The SVG is `aria-hidden`; pair it with visible or screen-reader text that says what is loading

### Motion

- The squiggle slides in four fast cycles, then two slow ones, and repeats
- With `prefers-reduced-motion` it stays still

### Responsive behavior

- `size` sets the square in px, 16 by default
- Drawn in `--ae-fg` of the nearest `AiKitProvider`, in light and dark; set `color` on it to recolor

### Notes for AI

- It has no label of its own – never use it as the only sign of loading
