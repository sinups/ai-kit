# VoiceLevel

Bars that follow a sound level you pass in, for the microphone (`source="user"`) or for speech the app plays (`source="assistant"`, a quieter color).

- Page: https://sinups.github.io/ai-kit/docs/voice-level
- Group: Voice
- Import: `import { VoiceLevel } from "@sinups/ai-kit";`

### When to use

- A few bars that follow a sound level – the microphone (`source="user"`) or speech the app plays (`source="assistant"`)
- Next to a recording timer or inside a custom voice control

### When not to use

- A dictation button – use `MicButton`, which has its own level ring
- The assistant speaking with a stop button and an announcement – use `SpeakingIndicator`

### Usage

```tsx
import { VoiceLevel } from "@sinups/ai-kit";

<VoiceLevel levels={[0.2, 0.7, 0.4, 0.9, 0.3]} />
<VoiceLevel levels={0.6} source="assistant" size="xs" />
```

### Notes

Bars that follow a sound level you pass in, for the microphone (`source="user"`) or for speech the app plays (`source="assistant"`, a quieter color). Give one level per bar, three to five read best, or a single number for three bars around it. Levels are clamped to 0..1 and drawn with `transform`, without canvas or animation loops; `active={false}` flattens them. The bars are hidden from screen readers: the component that owns the state announces it.

### Examples

#### Input and output

```tsx
<VoiceLevel levels={inputLevels} />
<VoiceLevel levels={outputLevels} source="assistant" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| levels (required) | `number[] \| number` |  | Level from 0 to 1 per bar, three to five bars read best; one number draws three bars around it |
| source | `'user' \| 'assistant'` | `'user'` | `user` for the microphone, `assistant` for speech the app plays, `user` by default |
| active | `boolean` | `true` | Flattens the bars when `false`, `true` by default |
| size | `'xs' \| 'sm'` | `'sm'` | Height of the bars, `sm` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- Decorative and `aria-hidden` – the component that owns it must announce the state
- Inactive bars are flattened and dimmed, so the off state is visible without color

### Motion

- Bars scale to the level with a short linear transition; with `prefers-reduced-motion` they jump without easing

### Responsive behavior

- Inline and fixed height – 16px for `sm`, 12px for `xs`
- Bar color follows the nearest `AiKitProvider`, in light and dark; assistant bars use the muted foreground

### Notes for AI

- Pass `levels` from 0 to 1 – an array of three to five values, or one number that draws three bars around it
- Throttle updates to animation frames; the component re-renders on every new value
