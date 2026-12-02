# TextShimmer

TextShimmer is a lightweight loading state for text while the agent is thinking or a tool is still streaming.

- Page: https://sinups.github.io/ai-kit/docs/text-shimmer
- Group: Status
- Import: `import { TextShimmer } from "@sinups/ai-kit";`

### When to use

- In-progress labels such as `Thinking` or `Running task`
- Any short text that should read as live

### When not to use

- A full working line with time, tokens and stall detection – use `AgentStatus`
- A standalone loader – use `SpiralLoader`
- Finished states – render plain text

### Usage

```tsx
import { TextShimmer } from "@sinups/ai-kit";

export function Example() {
  return (
    <TextShimmer as="span" duration={1.4} spread={80}>
      Syncing metadata
    </TextShimmer>
  );
}
```

### Notes

Render shimmering status text. Tune duration, spread, and delay.

### Examples

#### Inline status

```tsx
<TextShimmer as="span" duration={1.4} spread={80}>
  Syncing metadata
</TextShimmer>
```

#### Delayed shimmer

```tsx
<TextShimmer as="span" duration={2.2} spread={140} delay={0.6}>
  Calculating risk score
</TextShimmer>
```

#### Fast shimmer

```tsx
<TextShimmer as="span" duration={0.9} spread={60}>
  Rapid sync
</TextShimmer>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| children (required) | `React.ReactNode` |  |  |
| as | `React.ElementType` | `'span'` | Element to render, `'span'` by default |
| duration | `number` | `2` | Duration of one shimmer sweep in seconds, `2` by default |
| delay | `number` | `0` | Delay before the animation starts in seconds, `0` by default |
| spread | `number` | `100` | Width of the highlight in px exposed as `--ae-shimmer-spread`, `100` by default |

### Accessibility

- The text stays real text; the highlight is a background clip, so screen readers read it normally
- It does not announce itself – wrap it in a status region if the change should be heard

### Motion

- A highlight sweeps across the text every `duration` seconds (2 by default); `spread` sets its width
- Shimmers on screen share one phase unless `delay` is set
- With `prefers-reduced-motion` the sweep stops and the text shows in the muted color

### Responsive behavior

- Inline, sized by its text
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Use `as` to render a different element, for example inside a heading
- Keep the shimmering text short; long text sweeps slowly and reads worse
