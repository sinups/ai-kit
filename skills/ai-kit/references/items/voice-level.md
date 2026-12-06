# VoiceLevel

Bars that follow a sound level you pass in, for the microphone (`source="user"`) or for speech the app plays (`source="assistant"`).

- Page: https://sinups.github.io/ai-kit/docs/voice-level
- Group: Voice
- Import: `import { VoiceLevel } from "@sinups/ai-kit";`

### When to use

- A few bars that follow a sound level – the microphone (`source="user"`) or speech the app plays (`source="assistant"`)
- Next to a recording timer, a `MicButton` or inside a custom voice control

### When not to use

- A dictation button – use `MicButton`, which has its own level ring
- The assistant speaking with a stop button and an announcement – use `SpeakingIndicator`
- A recorded waveform over time – the bars show the current level only

### Usage

```tsx
import { VoiceLevel } from "@sinups/ai-kit";

<VoiceLevel levels={[0.2, 0.7, 0.4, 0.9, 0.3]} />
<VoiceLevel levels={0.6} source="assistant" size="xs" />
```

### Notes

Bars that follow a sound level you pass in, for the microphone (`source="user"`) or for speech the app plays (`source="assistant"`). Give one level per bar, three to five read best, or a single number for three bars around it; an empty array draws three flat bars, so the width does not jump when the first level arrives. Levels are clamped to 0..1 and drawn with `transform`, without canvas or animation loops; `active={false}` flattens and dims them. `size` is `sm` (16px tall) or `xs` (12px). The bars are hidden from screen readers: the component that owns the state announces it. In the Default look the bars are 3px wide, the microphone in the main text color and the assistant in the muted one. In the Modern look they are 2px wide 4px apart with a 2px dot at silence, the microphone in muted ink and the assistant in the accent chart blue, the way a voice call tells a person from the agent.

### Examples

#### Input and output

```tsx
<VoiceLevel levels={inputLevels} />
<VoiceLevel levels={outputLevels} source="assistant" />
<VoiceLevel levels={0.7} size="xs" />
```

#### States

```tsx
<VoiceLevel levels={inputLevels} />
<VoiceLevel levels={outputLevels} source="assistant" />
<VoiceLevel levels={0.6} size="xs" />
<VoiceLevel levels={inputLevels} active={false} />
<VoiceLevel levels={[]} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| levels (required) | `number[] \| number` |  | Level from 0 to 1 per bar, three to five bars read best; one number draws three bars around it, an empty array three flat bars |
| source | `'user' \| 'assistant'` | `'user'` | `user` for the microphone, `assistant` for speech the app plays, `user` by default |
| active | `boolean` | `true` | Flattens the bars when `false`, `true` by default |
| size | `'xs' \| 'sm'` | `'sm'` | Height of the bars, `sm` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Skips the bars: they are `aria-hidden` and take no focus; put the label and the control next to them

### Accessibility

- Decorative and `aria-hidden` – the component that owns it must announce the state
- Inactive bars are flattened and dimmed, so the off state is visible without color

### Motion

- Bars scale to the level with a short transition – 90ms linear in Default, 120ms on `--ae-ease` in Modern; with `prefers-reduced-motion` they jump without easing

### Responsive behavior

- Inline and fixed height – 16px for `sm`, 12px for `xs`
- Bar color follows the nearest `AiKitProvider`, in light and dark; the Modern look sets width, gap, the silent dot and colors through `--ae-voice-level-*` tokens

### Notes for AI

- Pass `levels` from 0 to 1 – an array of three to five values, or one number that draws three bars around it
- Start with `[]` or `0` before the first analyser frame – both draw three flat bars
- Throttle updates to animation frames; the component re-renders on every new value
