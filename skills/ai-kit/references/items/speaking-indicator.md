# SpeakingIndicator

Shows that the assistant is speaking, with its level and a stop button.

- Page: https://sinups.github.io/ai-kit/docs/speaking-indicator
- Group: Voice
- Import: `import { SpeakingIndicator } from "@sinups/ai-kit";`

### When to use

- Text-to-speech playback – a "Speaking" line with the output level and a stop button
- Voice modes where people need a visible way to cut the assistant off

### When not to use

- Recording the user's voice – use `MicButton`
- Levels without a caption or stop button – use `VoiceLevel`
- The agent working on a reply without speech – use `AgentStatus`

### Usage

```tsx
import { SpeakingIndicator } from "@sinups/ai-kit";

<SpeakingIndicator speaking={player.playing} levels={player.levels} onStop={player.stop} />
```

### Notes

Shows that the assistant is speaking, with its level and a stop button. Playback stays with you: pass `speaking`, `levels` and `onStop`. Screen readers hear `labels.speaking` once when speech starts. Put it where it fits, for example in `ChatHeader` or above the composer.

### Examples

#### Speaking

```tsx
<SpeakingIndicator speaking levels={levels} onStop={stop} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| speaking (required) | `boolean` |  | The assistant's voice is playing; the indicator is empty otherwise |
| levels | `number[] \| number` | `0` | Output level from 0 to 1, per bar or one number, see `VoiceLevel` |
| onStop | `() => void` |  | Renders a stop button when set |
| labels | `Partial<SpeakingIndicatorLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: On the stop button: calls `onStop`

### Accessibility

- A visually hidden `role="status"` live region announces `labels.speaking` when playback starts
- The stop button has an `aria-label` (`labels.stop`)
- The visible caption and the level bars are hidden from assistive tech, so the state is announced once

### Motion

- The caption shimmers and the bars follow `levels`; with `prefers-reduced-motion` the shimmer is plain text and the bars jump without easing

### Responsive behavior

- Inline; renders nothing visible while `speaking` is false, so it can stay mounted
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Keep the component mounted and toggle `speaking` – the live region only announces changes it sees
- Playback stays with the host: `onStop` should stop the audio and set `speaking` to `false`
