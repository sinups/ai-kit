# SpeakingIndicator

Shows that the assistant is speaking: the output level as `VoiceLevel` bars, the caption `labels.speaking` and, when `onStop` is set, a stop button.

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

Shows that the assistant is speaking: the output level as `VoiceLevel` bars, the caption `labels.speaking` and, when `onStop` is set, a stop button. Playback stays with you: pass `speaking`, `levels` and `onStop`. While `speaking` is false nothing is visible, so keep it mounted and toggle the prop; screen readers hear `labels.speaking` once through a polite status region when speech starts. When the stop button is pressed and the speech ends, focus moves to the indicator itself, a group named `labels.region` with a visible focus ring for keyboard users, instead of being lost. The group role and name are only set while it speaks or holds that focus, so an idle indicator adds nothing to the accessibility tree. In the Default look the caption shimmers. In the Modern look the caption is still 12px muted text, so only the level moves in that spot, the bars use the accent chart blue, and the stop button becomes a 28px secondary button, a surface with a ring and the 6px control radius, that shows the square with the word `labels.stopCaption` (`Stop`), like the Pause button of a voice call. In Default the stop button is the square alone; its accessible name is `labels.stop` in both looks, so keep the caption a part of it. Put it where it fits, for example in `ChatHeader` or above the composer.

### Examples

#### Speaking

```tsx
<SpeakingIndicator speaking={speaking} levels={levels} onStop={() => setSpeaking(false)} />
```

#### Variants

```tsx
<SpeakingIndicator speaking levels={levels} onStop={stop} />
<SpeakingIndicator speaking levels={levels} />
<SpeakingIndicator speaking levels={levels} onStop={stop} labels={{ speaking: "Говорит", stop: "Остановить речь", stopCaption: "Остановить", region: "Голос ассистента" }} />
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

- Enter / Space: On the stop button: calls `onStop`; when speech ends, focus moves to the indicator group (`labels.region`) instead of the page

### Accessibility

- A visually hidden `role="status"` live region announces `labels.speaking` when playback starts
- The stop button has an `aria-label` (`labels.stop`) and a 40px touch target on touch screens; the visible `labels.stopCaption` of the Modern look must be a part of `labels.stop`, so speech control finds the button by the word people see
- While speaking, and while it holds focus after stop, the root is a `role="group"` named `labels.region` (`Assistant voice`); idle it has no role. It is out of the Tab order, only takes focus when the focused stop button disappears, and shows a focus ring then, drawn over the spot without moving the layout
- The visible caption and the level bars are hidden from assistive tech, so the state is announced once

### Motion

- Default: the caption shimmers and the bars follow `levels`
- Modern: the caption is still, only the bars move – one moving element in the spot; the stop button changes its ring shadow on hover in 150ms on the theme control curve
- With `prefers-reduced-motion` the shimmer is plain text and the bars jump without easing

### Responsive behavior

- Inline; renders nothing visible while `speaking` is false, so it can stay mounted
- Colors follow the nearest `AiKitProvider`, in light and dark; the Modern look is set through `--ae-speaking-indicator-*` tokens

### Notes for AI

- Keep the component mounted and toggle `speaking` – the live region only announces changes it sees
- Playback stays with the host: `onStop` should stop the audio and set `speaking` to `false`
