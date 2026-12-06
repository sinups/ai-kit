import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'MicButton',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { useState } from "react";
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
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Microphone button for the composer toolbar. It never touches the microphone: you record, and you move `state` through `idle`, `requesting`, `listening`, `processing`, `error` and `unsupported`. `onToggle` is called on click, Enter or Space in `idle`, `requesting`, `listening` and `error`; `processing` and `unsupported` ignore it and keep focus (`aria-disabled`, not `disabled`). `disabled` turns the button off in any state. Inside a disabled `InputBar` it is disabled too unless it gets `disabled={false}`. While `listening`, `level` from 0 to 1 scales a ring around the button through a CSS variable, so only the button re-renders; a missing or broken level counts as silence. The button keeps one accessible name, `labels.dictation`, reports listening through `aria-pressed` and waiting through `aria-busy`; in `requesting`, `processing`, `error` and `unsupported` the state, or the `error` text, is also its accessible description, and a tooltip names the state for pointer users. In the Default look the button is round and the ring is a gray halo. In the Modern look it is 28px on its own and takes the toolbar button size inside the `InputBar` toolbar (32px, like attach and send), with the 8px field radius of the send button; the listening button is filled with ink, the level ring is a soft tint of the accent that grows at most a fifth past the button, icons use the thin Modern stroke, and the ring follows the level in 120ms on the kit curve. Put `VoiceLevel` next to it when people should see the level as bars, as in the preview above. The kit has no recording group with separate cancel and confirm buttons around a live waveform: `MicButton` is a single toggle, so discard or accept the recording in your own composer actions.',
      },
      {
        type: 'example',
        title: 'States',
        previewId: 'MicButton/states',
        code: `<MicButton state="idle" onToggle={toggle} />
<MicButton state="requesting" onToggle={toggle} />
<MicButton state="listening" level={0.6} onToggle={toggle} />
<MicButton state="processing" />
<MicButton state="error" error="Permission denied" onToggle={toggle} />
<MicButton state="unsupported" />`,
      },
    ],
  },
  {
    name: 'VoiceLevel',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { VoiceLevel } from "@sinups/ai-kit";

<VoiceLevel levels={[0.2, 0.7, 0.4, 0.9, 0.3]} />
<VoiceLevel levels={0.6} source="assistant" size="xs" />`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Bars that follow a sound level you pass in, for the microphone (`source="user"`) or for speech the app plays (`source="assistant"`). Give one level per bar, three to five read best, or a single number for three bars around it; an empty array draws three flat bars, so the width does not jump when the first level arrives. Levels are clamped to 0..1 and drawn with `transform`, without canvas or animation loops; `active={false}` flattens and dims them. `size` is `sm` (16px tall) or `xs` (12px). The bars are hidden from screen readers: the component that owns the state announces it. In the Default look the bars are 3px wide, the microphone in the main text color and the assistant in the muted one. In the Modern look they are 2px wide 4px apart with a 2px dot at silence, the microphone in muted ink and the assistant in the accent chart blue, the way a voice call tells a person from the agent.',
      },
      {
        type: 'example',
        title: 'Input and output',
        previewId: 'VoiceLevel/basic',
        code: `<VoiceLevel levels={inputLevels} />
<VoiceLevel levels={outputLevels} source="assistant" />
<VoiceLevel levels={0.7} size="xs" />`,
      },
      {
        type: 'example',
        title: 'States',
        previewId: 'VoiceLevel/states',
        code: `<VoiceLevel levels={inputLevels} />
<VoiceLevel levels={outputLevels} source="assistant" />
<VoiceLevel levels={0.6} size="xs" />
<VoiceLevel levels={inputLevels} active={false} />
<VoiceLevel levels={[]} />`,
      },
    ],
  },
  {
    name: 'SpeakingIndicator',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { SpeakingIndicator } from "@sinups/ai-kit";

<SpeakingIndicator speaking={player.playing} levels={player.levels} onStop={player.stop} />`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Shows that the assistant is speaking: the output level as `VoiceLevel` bars, the caption `labels.speaking` and, when `onStop` is set, a stop button. Playback stays with you: pass `speaking`, `levels` and `onStop`. While `speaking` is false nothing is visible, so keep it mounted and toggle the prop; screen readers hear `labels.speaking` once through a polite status region when speech starts. When the stop button is pressed and the speech ends, focus moves to the indicator itself, a group named `labels.region` with a visible focus ring for keyboard users, instead of being lost. The group role and name are only set while it speaks or holds that focus, so an idle indicator adds nothing to the accessibility tree. In the Default look the caption shimmers. In the Modern look the caption is still 12px muted text, so only the level moves in that spot, the bars use the accent chart blue, and the stop button becomes a 28px secondary button, a surface with a ring and the 6px control radius, that shows the square with the word `labels.stopCaption` (`Stop`), like the Pause button of a voice call. In Default the stop button is the square alone; its accessible name is `labels.stop` in both looks, so keep the caption a part of it. Put it where it fits, for example in `ChatHeader` or above the composer.',
      },
      {
        type: 'example',
        title: 'Speaking',
        previewId: 'SpeakingIndicator/basic',
        code: `<SpeakingIndicator speaking={speaking} levels={levels} onStop={() => setSpeaking(false)} />`,
      },
      {
        type: 'example',
        title: 'Variants',
        previewId: 'SpeakingIndicator/states',
        code: `<SpeakingIndicator speaking levels={levels} onStop={stop} />
<SpeakingIndicator speaking levels={levels} />
<SpeakingIndicator speaking levels={levels} onStop={stop} labels={{ speaking: "Говорит", stop: "Остановить речь", stopCaption: "Остановить", region: "Голос ассистента" }} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  MicButton: {
    whenToUse: [
      'Dictation in the composer – a button that shows idle, requesting, listening, transcribing, error and unsupported',
      'Showing the microphone level while recording, as a ring that grows with `level`',
    ],
    whenNotToUse: [
      'Showing levels without a button – use `VoiceLevel`',
      'Showing that the assistant is speaking – use `SpeakingIndicator`',
      'A full voice call with both voices, turns and latency – the kit has no voice session component yet; compose `MicButton`, `VoiceLevel` and `SpeakingIndicator`',
    ],
    keyboard: [
      {
        keys: ['Enter', 'Space'],
        action:
          'Starts or stops dictation through `onToggle`; does nothing while transcribing or unsupported',
      },
      {
        keys: ['Tab'],
        action:
          'Reaches the button in every state except `disabled`; focus stays on it while the state changes',
      },
    ],
    accessibility: [
      'The accessible name is always `labels.dictation`; `aria-pressed` is true while listening',
      'Requesting, transcribing, error and unsupported states are described by visually hidden text linked with `aria-describedby`',
      '`aria-busy` is set while requesting or transcribing; transcribing and unsupported use `aria-disabled` so the button stays focusable',
      'On touch screens the button keeps a 40px touch target',
    ],
    motion: [
      'While requesting, the icon pulses; while listening, the ring scales with `level`; while transcribing, a spiral loader turns',
      'The hover background and color change in 150ms on `--ae-control-ease` from the theme, like every ActionIcon (`ease` in Default, `--ae-ease` in Modern). The Modern look moves the ring in 120ms and pulses the requesting icon on `--ae-ease`; Default keeps the ring at 80ms `linear` and the pulse on `ease-in-out`',
      'With `prefers-reduced-motion` the pulse and the ring scaling stop, and so does the spiral loader',
    ],
    responsive: [
      'Fixed-size `ActionIcon` of size `md`; the ring draws outside it without changing layout',
      'Colors follow the nearest `AiKitProvider`, in light and dark; the Modern look sets the size, the radius and the ring through `--ae-mic-button-*` tokens; the thin Modern icon stroke comes from the theme',
    ],
    notesForAi: [
      'The button never touches the microphone – the host records, moves `state` and calls the transcription service',
      'Feed `level` from 0 to 1 from an `AnalyserNode` or the recorder; it is read only while `state` is `listening`',
      'Show the real failure in `error` when `state` is `error`, and use `unsupported` when the browser has no `MediaRecorder` or `getUserMedia`',
      'To show bars next to the button while recording, render `VoiceLevel` in the same `rightActions` group only while `state` is `listening`',
    ],
  },
  VoiceLevel: {
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Skips the bars: they are `aria-hidden` and take no focus; put the label and the control next to them',
      },
    ],
    whenToUse: [
      'A few bars that follow a sound level – the microphone (`source="user"`) or speech the app plays (`source="assistant"`)',
      'Next to a recording timer, a `MicButton` or inside a custom voice control',
    ],
    whenNotToUse: [
      'A dictation button – use `MicButton`, which has its own level ring',
      'The assistant speaking with a stop button and an announcement – use `SpeakingIndicator`',
      'A recorded waveform over time – the bars show the current level only',
    ],
    accessibility: [
      'Decorative and `aria-hidden` – the component that owns it must announce the state',
      'Inactive bars are flattened and dimmed, so the off state is visible without color',
    ],
    motion: [
      'Bars scale to the level with a short transition – 90ms linear in Default, 120ms on `--ae-ease` in Modern; with `prefers-reduced-motion` they jump without easing',
    ],
    responsive: [
      'Inline and fixed height – 16px for `sm`, 12px for `xs`',
      'Bar color follows the nearest `AiKitProvider`, in light and dark; the Modern look sets width, gap, the silent dot and colors through `--ae-voice-level-*` tokens',
    ],
    notesForAi: [
      'Pass `levels` from 0 to 1 – an array of three to five values, or one number that draws three bars around it',
      'Start with `[]` or `0` before the first analyser frame – both draw three flat bars',
      'Throttle updates to animation frames; the component re-renders on every new value',
    ],
  },
  SpeakingIndicator: {
    whenToUse: [
      'Text-to-speech playback – a "Speaking" line with the output level and a stop button',
      'Voice modes where people need a visible way to cut the assistant off',
    ],
    whenNotToUse: [
      "Recording the user's voice – use `MicButton`",
      'Levels without a caption or stop button – use `VoiceLevel`',
      'The agent working on a reply without speech – use `AgentStatus`',
    ],
    keyboard: [
      {
        keys: ['Enter', 'Space'],
        action:
          'On the stop button: calls `onStop`; when speech ends, focus moves to the indicator group (`labels.region`) instead of the page',
      },
    ],
    accessibility: [
      'A visually hidden `role="status"` live region announces `labels.speaking` when playback starts',
      'The stop button has an `aria-label` (`labels.stop`) and a 40px touch target on touch screens; the visible `labels.stopCaption` of the Modern look must be a part of `labels.stop`, so speech control finds the button by the word people see',
      'While speaking, and while it holds focus after stop, the root is a `role="group"` named `labels.region` (`Assistant voice`); idle it has no role. It is out of the Tab order, only takes focus when the focused stop button disappears, and shows a focus ring then, drawn over the spot without moving the layout',
      'The visible caption and the level bars are hidden from assistive tech, so the state is announced once',
    ],
    motion: [
      'Default: the caption shimmers and the bars follow `levels`',
      'Modern: the caption is still, only the bars move – one moving element in the spot; the stop button changes its ring shadow on hover in 150ms on the theme control curve',
      'With `prefers-reduced-motion` the shimmer is plain text and the bars jump without easing',
    ],
    responsive: [
      'Inline; renders nothing visible while `speaking` is false, so it can stay mounted',
      'Colors follow the nearest `AiKitProvider`, in light and dark; the Modern look is set through `--ae-speaking-indicator-*` tokens',
    ],
    notesForAi: [
      'Keep the component mounted and toggle `speaking` – the live region only announces changes it sees',
      'Playback stays with the host: `onStop` should stop the audio and set `speaking` to `false`',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'SpeakingIndicator',
      description:
        'Docs: the main preview shows the indicator on the page without a bordered frame around it, so the Stop chip is not framed twice',
    },
    {
      name: 'MicButton',
      description:
        'Default change: inside a disabled InputBar the button is now disabled unless it gets `disabled={false}` (see the InputBar entry). Nothing changes elsewhere',
    },
    {
      name: 'MicButton',
      description:
        'Modern look: inside the InputBar toolbar the button is 32px like the attach and send buttons next to it (it was 28px); on its own it stays 28px',
    },
    {
      name: 'MicButton',
      description:
        'Modern look: 28px with the 8px field radius, matching the send button, instead of a 32px circle; the level ring in a soft accent tint with the same radius that grows at most 20% past the button; ring (120ms) and requesting pulse on `--ae-ease`. Hover background and color follow the theme transition of every ActionIcon (`--ae-control-ease`). New tokens `--ae-mic-button-size`, `--ae-mic-button-ring-scale` and `--ae-mic-button-pulse-easing`. In both looks the requesting icon now pulses as documented: the animation never reached the icon inside the button',
    },
    {
      name: 'VoiceLevel',
      description:
        'Modern look: 2px bars 4px apart with a 2px dot at silence, the microphone in muted ink and the assistant in the accent chart blue, 120ms on `--ae-ease`. In both looks an empty `levels` array draws three flat bars instead of nothing',
    },
    {
      name: 'SpeakingIndicator',
      description:
        'Modern look: a still 12px caption instead of the shimmer, so only the level moves, and a labelled stop button. In both looks focus moves to the indicator when the stop button disappears, instead of being lost; while it speaks or holds that focus, the indicator is a group named by the new `labels.region` (`Assistant voice`), with a visible focus ring; a stop that the host ignores is forgotten once focus leaves the button. Modern stop button: a 28px secondary button with a surface, a ring and the visible word from the new `labels.stopCaption` (`Stop`); new tokens `--ae-speaking-indicator-stop-width`, `-padding`, `-gap`, `-bg`, `-hover-bg`, `-shadow`, `-hover-shadow` and `-caption-display`. The focus ring after stop no longer grows the layout',
    },
  ],
  components: ['MicButton', 'VoiceLevel', 'SpeakingIndicator'],
};

export const heights: UnitHeights = {
  'mic-button': '380px',
  'MicButton/states': '220px',
  'voice-level': '200px',
  'VoiceLevel/basic': '200px',
  'VoiceLevel/states': '300px',
  'speaking-indicator': '200px',
  'SpeakingIndicator/basic': '200px',
  'SpeakingIndicator/states': '240px',
};
