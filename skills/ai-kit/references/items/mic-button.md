# MicButton

Microphone button for the composer toolbar.

- Page: https://sinups.github.io/ai-kit/docs/mic-button
- Group: Voice
- Import: `import { MicButton } from "@sinups/ai-kit";`

### When to use

- Dictation in the composer – a button that shows idle, requesting, listening, transcribing, error and unsupported
- Showing the microphone level while recording, as a ring that grows with `level`

### When not to use

- Showing levels without a button – use `VoiceLevel`
- Showing that the assistant is speaking – use `SpeakingIndicator`
- A full voice call with both voices, turns and latency – the kit has no voice session component yet; compose `MicButton`, `VoiceLevel` and `SpeakingIndicator`

### Usage

```tsx
import { useState } from "react";
import { Group } from "@mantine/core";
import { InputBar, MicButton, VoiceLevel, type MicState } from "@sinups/ai-kit";

export function Example({ recorder }: { recorder: YourRecorder }) {
  const [state, setState] = useState<MicState>("idle");
  const level = useYourInputLevel(recorder);
  return (
    <InputBar
      status="ready"
      onSend={send}
      onStop={stop}
      rightActions={
        <Group gap={8} wrap="nowrap">
          {state === "listening" && <VoiceLevel levels={level} />}
          <MicButton
            state={state}
            level={level}
            onToggle={() => (state === "listening" ? recorder.stop() : recorder.start())}
          />
        </Group>
      }
    />
  );
}
```

### Notes

Microphone button for the composer toolbar. It never touches the microphone: you record, and you move `state` through `idle`, `requesting`, `listening`, `processing`, `error` and `unsupported`. `onToggle` is called on click, Enter or Space in `idle`, `requesting`, `listening` and `error`; `processing` and `unsupported` ignore it and keep focus (`aria-disabled`, not `disabled`). `disabled` turns the button off in any state. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. While `listening`, `level` from 0 to 1 scales a ring around the button through a CSS variable, so only the button re-renders; a missing or broken level counts as silence. The button keeps one accessible name, `labels.dictation`, reports listening through `aria-pressed` and waiting through `aria-busy`; in `requesting`, `processing`, `error` and `unsupported` the state, or the `error` text, is also its accessible description, and a tooltip names the state for pointer users. In the Default look the button is round and the ring is a gray halo. In the Modern look it is 28px on its own and takes the toolbar button size inside the `InputBar` toolbar (32px, like attach and send), with the 8px field radius of the send button; the listening button is filled with ink, the level ring is a soft tint of the accent that grows at most a fifth past the button, icons use the thin Modern stroke, and the ring follows the level in 120ms on the kit curve. Put `VoiceLevel` next to it when people should see the level as bars, as in the preview above. The kit has no recording group with separate cancel and confirm buttons around a live waveform: `MicButton` is a single toggle, so discard or accept the recording in your own composer actions.

### Examples

#### States

```tsx
<MicButton state="idle" onToggle={toggle} />
<MicButton state="requesting" onToggle={toggle} />
<MicButton state="listening" level={0.6} onToggle={toggle} />
<MicButton state="processing" />
<MicButton state="error" error="Permission denied" onToggle={toggle} />
<MicButton state="unsupported" />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| state (required) | `MicState` |  | Controlled state; the button never touches the microphone itself |
| level | `number` |  | Input level from 0 to 1 that drives the ring while `listening` |
| onToggle | `() => void` |  | Called on click in `idle`, `requesting`, `listening` and `error`; the host moves `state` |
| error | `string` |  | Failure shown in the tooltip for `error` |
| disabled | `boolean` |  | Turns the button off regardless of `state`. Inside a disabled `InputBar` it is on by default; pass `false` to keep dictation available there |
| labels | `Partial<MicButtonLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: Starts or stops dictation through `onToggle`; does nothing while transcribing or unsupported
- Tab: Reaches the button in every state except `disabled`; focus stays on it while the state changes

### Accessibility

- The accessible name is always `labels.dictation`; `aria-pressed` is true while listening
- Requesting, transcribing, error and unsupported states are described by visually hidden text linked with `aria-describedby`
- `aria-busy` is set while requesting or transcribing; transcribing and unsupported use `aria-disabled` so the button stays focusable
- On touch screens the button keeps a 40px touch target

### Motion

- While requesting, the icon pulses; while listening, the ring scales with `level`; while transcribing, a spiral loader turns
- The hover background and color change in 150ms on `--ae-control-ease` from the theme, like every ActionIcon (`ease` in Default, `--ae-ease` in Modern). The Modern look moves the ring in 120ms and pulses the requesting icon on `--ae-ease`; Default keeps the ring at 80ms `linear` and the pulse on `ease-in-out`
- With `prefers-reduced-motion` the pulse and the ring scaling stop, and so does the spiral loader

### Responsive behavior

- Fixed-size `ActionIcon` of size `md`; the ring draws outside it without changing layout
- Colors follow the nearest `AiKitProvider`, in light and dark; the Modern look sets the size, the radius and the ring through `--ae-mic-button-*` tokens; the thin Modern icon stroke comes from the theme

### Notes for AI

- The button never touches the microphone – the host records, moves `state` and calls the transcription service
- Feed `level` from 0 to 1 from an `AnalyserNode` or the recorder; it is read only while `state` is `listening`
- Show the real failure in `error` when `state` is `error`, and use `unsupported` when the browser has no `MediaRecorder` or `getUserMedia`
- To show bars next to the button while recording, render `VoiceLevel` in the same `rightActions` group only while `state` is `listening`
