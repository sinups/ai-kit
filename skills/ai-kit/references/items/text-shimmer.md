# TextShimmer

TextShimmer is a lightweight loading state for text while the agent is thinking or a tool is still streaming.

- Page: https://sinups.github.io/ai-kit/docs/text-shimmer
- Group: Status
- Import: `import { TextShimmer } from "@sinups/ai-kit";`

### When to use

- In-progress labels such as `Thinking` or `Running task`
- A custom status row that should match the live labels of tool rows and AgentStatus

### When not to use

- A full working line with time, tokens and stall detection – use `AgentStatus`
- A tool step with an icon, a label and details – use `ToolRowBase`, which already shimmers its label
- A standalone loader – use `SpiralLoader` or `Spinner`
- Finished states – render plain text
- Long sentences – the sweep crawls across them and reads worse

### Usage

```tsx
import { TextShimmer } from "@sinups/ai-kit";

export function Example() {
  return (
    <TextShimmer as="span" duration={1.4}>
      Syncing metadata
    </TextShimmer>
  );
}
```

### Notes

Make a short label read as live: the text is drawn in the muted color and a light band sweeps across it every `duration` seconds (`2` by default). It is the building block of in-progress labels in the kit: ToolRowBase, ToolCallCard, HookActivity and AgentStatus use it, so a custom status that uses it matches them. `as` renders another element (`span` by default), `delay` holds the first sweep back in seconds, and shimmers on one screen share a phase unless `delay` is set. The text stays real text, so it can be selected and is read normally by screen readers. With `prefers-reduced-motion` the sweep stops and the text stays in the muted color. `spread` is exposed as the `--ae-shimmer-spread` variable but the built-in band does not read it yet: the band is a fixed 24% of the text width. The same recipe is used in both looks, only the colors follow the theme.

### Examples

#### Inline status

```tsx
<Group gap="xs" wrap="nowrap">
  <Text span c="dimmed">Status</Text>
  <TextShimmer as="span" duration={1.4}>Syncing metadata</TextShimmer>
</Group>
```

#### Delayed shimmer

```tsx
<TextShimmer as="span" duration={2.2} delay={0.6}>
  Calculating risk score
</TextShimmer>
```

#### Fast shimmer

```tsx
<TextShimmer as="span" duration={0.9}>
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
| spread | `number` |  | Width of the highlight in px exposed as `--ae-shimmer-spread`; without it the highlight takes about a quarter of the sweep |

### Accessibility

- The text stays real text; the highlight is a background clip, so screen readers read it normally
- It does not announce itself – put the label in a status region if the change should be heard
- Under reduced motion the text stays in the muted color, which keeps at least 4.5:1 in both schemes

### Motion

- A light band sweeps across the text every `duration` seconds (2 by default, 1.2 inside tool rows), linear and endless
- Shimmers on screen share one phase unless `delay` is set
- One shimmer per area: next to a spinner, shimmer only one of them
- With `prefers-reduced-motion` the sweep stops and the text shows in the muted color

### Responsive behavior

- Inline, sized by its text; it does not wrap the band to the next line, so keep the label short
- Colors follow the nearest `AiKitProvider`, in light and dark and in both looks

### Notes for AI

- Use `as` to render a different element, for example inside a heading
- Drive it from real work: render it while the request runs and swap it for plain text when it ends
- `spread` is not read by the built-in band yet; tune the speed with `duration`
