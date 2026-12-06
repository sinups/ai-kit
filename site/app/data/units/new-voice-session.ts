import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "VoiceSession",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { VoiceSession, type VoiceTurn } from "@sinups/ai-kit";

const turns: VoiceTurn[] = [
  { id: "p1", speaker: "person", text: "I think April was charged twice too." },
  {
    id: "a1",
    speaker: "agent",
    text: "I can see both April charges. The second one is a duplicate.",
    spokenWords: 4,
    latency: { endpoint: 180, transcribe: 70, model: 210, voice: 120, network: 45 },
  },
];

export function SupportCall({ levels, startedAt, onBargeIn }) {
  return (
    <VoiceSession
      agent={{ name: "atlas", displayName: "Atlas", color: "blue" }}
      person={{ name: "Maya" }}
      subtitle="Billing support"
      status="speaking"
      turns={turns}
      levels={levels}
      startedAt={startedAt}
      onPausedChange={() => {}}
      onBargeIn={onBargeIn}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use VoiceSession for one live voice call with an agent. Pass where the call is in `status` (`connecting`, `listening`, `thinking`, `speaking`, `ended`) and the turns in `turns`, oldest first: each turn has an `id`, a `speaker` (`person` or `agent`) and its `text`. While a turn is being said, `spokenWords` tells how many of its words are out – the rest stay dimmed, so the words appear as they are spoken; an `interrupted` turn gets a chip. The header shows the agent (`agent`, the same shape as `AgentAvatar` takes – its `color` also colours its voice), the `title` and a topic in `subtitle`; the turn row shows `Turn N` (one per person turn) and the call status, or Paused. The last two turns are the transcript (`showTranscript={false}` hides it). Under them two lanes draw the voices: feed how loud each side is right now in `levels` (`{ person, agent }`, 0 to 1) – the card samples it every 90ms and scrolls; `initialLevels` fills the lanes when the card opens mid-call. When the status goes from `thinking` to `speaking` the gap between the voices is measured and labelled on the lanes: blue and counting while the agent thinks, red as soon as the answer took longer than `budgetMs` (800 by default); hover or a tap shows where the time went. The label is not focusable, so it never takes focus while it moves: from the keyboard the stages of the latest answer are in the latency panel below, and an earlier pause is read only by its label, with its stages, by a screen reader. The latency panel shows voice to voice of the latest agent turn – `responseMs`, or the sum of its `latency` stages (`endpoint`, `transcribe`, `model`, `voice`, `network`) – as a big number, a badge with how much it is under or over budget (Measuring while the agent thinks), a bar of the stages with a budget mark, and a legend whose items highlight their slice on mouse hover. The footer counts the call time from `startedAt`, the turns and the P50 of all agent answers; while the call is on, `onPausedChange` adds Pause / Resume (controlled `paused` or `defaultPaused` – the lanes and the clock stop), `onBargeIn` adds Barge in, `mic` adds the person's `MicButton`, `settings` puts sections of items behind the settings icon (items with `checked` keep the menu open and are read as check items; a section with `exclusive` is read as a choice of one). Once the call has `ended` the actions leave the footer. `error` with `onRetry` shows a lost connection and turns the status badge into Disconnected; `formatMs` and `labels` change every text – with your own `formatMs` the big number is its output as is.",
      },
      {
        type: "example",
        title: "A live call",
        previewId: "VoiceSession/live",
        code: `const [paused, setPaused] = useState(false);

call.on("state", (next) => setState(next));
call.on("levels", (next) => setLevels(next));

<VoiceSession
  agent={agent}
  person={{ name: "Maya", avatarUrl: maya.photo }}
  subtitle="Billing support"
  status={state.status}
  turns={state.turns}
  levels={levels}
  startedAt={call.startedAt}
  paused={paused}
  onPausedChange={(next) => (next ? call.hold() : call.resume(), setPaused(next))}
  onBargeIn={() => call.interrupt()}
  settings={[{ title: "Latency budget", exclusive: true, items: budgets }]}
/>`,
      },
      {
        type: "example",
        title: "An answer over budget",
        previewId: "VoiceSession/slow",
        code: `<VoiceSession agent={agent} status="speaking" turns={turns} levels={levels} budgetMs={800} />`,
      },
      {
        type: "example",
        title: "Cut off by the person",
        previewId: "VoiceSession/interrupted",
        code: `const turns = [
  ...earlier,
  { id: "a7", speaker: "agent", text: answer, spokenWords: 9, interrupted: true, latency },
  { id: "p8", speaker: "person", text: "Sorry, could you", spokenWords: 3 },
];

<VoiceSession agent={agent} status="listening" turns={turns} levels={levels} />`,
      },
      {
        type: "example",
        title: "With the person's microphone",
        previewId: "VoiceSession/mic",
        code: `<VoiceSession
  agent={agent}
  status={status}
  turns={turns}
  levels={levels}
  mic={{ state: micState, level: levels.person, onToggle: toggleMute }}
  onBargeIn={interrupt}
/>`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "VoiceSession/narrow",
        code: `<div style={{ width: 360 }}>
  <VoiceSession agent={agent} status={status} turns={turns} levels={levels} />
</div>`,
      },
      {
        type: "example",
        title: "Connecting, ended and a lost connection",
        previewId: "VoiceSession/states",
        code: `<VoiceSession agent={agent} status="connecting" />
<VoiceSession agent={agent} status="ended" turns={turns} startedAt={startedAt} />
<VoiceSession agent={agent} status="listening" turns={turns} error="Connection lost." onRetry={reconnect} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  VoiceSession: {
    whenToUse: [
      "A live voice call with an agent – a support line, a phone agent, a voice mode in your app",
      "Showing who speaks, how long the agent takes to answer and what it says, word by word",
      "Watching voice-to-voice latency of every answer against a budget – where the wait goes and the P50 of the call",
    ],
    whenNotToUse: [
      "A dictation button in the composer – use `MicButton`",
      "A “the assistant is speaking” line with a stop button inside a chat – use `SpeakingIndicator`",
      "A sound level without history – use `VoiceLevel`",
      "A text chat – use `AgentChat` or `MessageList`",
      "Many calls or runs at once – use `AgentList` or `TaskList`; the steps of one run over time – use `TraceWaterfall`",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action:
          "Moves through the settings icon, the microphone, Pause and Barge in; the lanes and the legend are read, not focused, so focus never rides on the moving wave",
      },
      { keys: ["Enter", "Space"], action: "Presses a button, opens the settings or picks an item" },
      { keys: ["ArrowUp", "ArrowDown", "Home", "End"], action: "Move through the settings menu" },
      { keys: ["Escape"], action: "Closes the settings and returns focus to the icon" },
    ],
    accessibility: [
      "The card is a region named “Voice call with Atlas”; the call status is a polite status",
      "A turn is announced once it is said in full (“Maya: Thanks…”), not word by word",
      "The waves are hidden from assistive tech; every pause label is an image named with its value, how far over budget and the share of each stage",
      "The latency bar is an image named with the total, the budget and every stage; the legend is a list whose items read “Model: 210 ms, 34% of the wait”",
      "Over and under budget are words, not only colour; check items of the settings are `menuitemcheckbox` with `aria-checked`, items of an `exclusive` section are `menuitemradio`",
      "Dimmed words not said yet keep 4.5:1 contrast; buttons are 40px on touch screens and the settings icon and pause labels get a 40px target; legend text keeps its contrast while the agent thinks – only the bar and the icons dim",
      "In forced colors the bars, the waves and the stage marks use system colours and the card gets a border",
    ],
    motion: [
      "Words turn from dimmed to full as they are said (150ms colour on `--ae-ease`); a line that wraps past two lines steps up to the latest said word without a transition",
      "The stage bar grows to a new answer and the budget mark moves (420ms on `--ae-ease`); a stage hovered with a mouse dims the others (160ms); a tap does not leave the highlight behind",
      "The lanes step every 90ms with the data, without a transition, like `VoiceLevel`; nothing loops on its own",
      "The settings menu uses the theme's menu motion; check marks pop in (scale 0.85 and blur, 220ms)",
      "Reduced motion: the lanes stop scrolling and are redrawn once a second, the pause label stays in place between redraws, the bar and the mark jump, the check appears at once, colour changes stay",
    ],
    responsive: [
      "Built on a container query: one card from 320px to about 600px",
      "Under 380px of card width the topic and “voice to voice” drop out, the lanes keep only the marks, a speaker sits above its line, the legend takes two columns and the footer wraps – totals on top, actions below. Under 470px of card width, or whenever the actions (a mic, Pause, Barge in) leave the totals less than 250px, the totals drop their icons so no number is cut",
      "The text of a turn keeps two lines: a finished turn shows its start and fades out at the end of the second line, a turn being said follows the latest said word and fades its top line, an interrupted turn shows its end with the chip; long names end in … with the full name on hover",
    ],
    notesForAi: [
      "Drive `status` from your voice pipeline events: end of person speech → `thinking`, first audio of the answer → `speaking`, playback end → `listening` – the pause is measured from these changes",
      "Pass `levels` from the real audio (an `AnalyserNode` RMS of the microphone and of the playback), updated at least every 90ms; do not fake them with timers in a product",
      "Put the measured stages of each answer in the agent turn's `latency` (endpointing, STT, model time to first token, TTS time to first byte, network) or the total in `responseMs`",
      "Advance `spokenWords` from word timestamps of your TTS or STT; leave it out once the turn is fully said",
      "Keep the whole call in `turns` – the transcript shows the last two, but every agent turn counts toward the P50",
      "`onBargeIn` should stop playback and mark the agent turn `interrupted` with the words said so far",
      "Use `settings` for call options (transcript, recording, budget) and `mic` for muting the person; give every toggle a boolean `checked`, and mark a section `exclusive` when its items are one choice (a budget, a voice)",
      "While `error` is set the status badge says Disconnected; clear `error` once the call is back",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "VoiceSession",
      description:
        "Modern look: both voice waves are drawn at half strength in the light scheme and three quarters in the dark one, like the quiet lanes of affectUI, so the live pause label and the latency number stay the brightest marks on the card (before: solid ink and solid accent bars). New token: `--ae-voice-session-wave-opacity`",
    },
    {
      name: "VoiceSession",
      description:
        "New card of a live voice call with an agent: turn number and call status, the last exchange word by word, two voice lanes sampled every 90ms with the pause between the voices measured and labelled (live while the agent thinks, red over budget, with the stages on hover or tap), voice-to-voice latency of the latest answer against a budget as a number, a badge, a stage bar with a budget mark and a legend, and the call time, turns and P50 in the footer. Pause / Resume controlled or uncontrolled, Barge in, an optional `MicButton`, a settings menu, connecting, ended and lost-connection states, labels for every text and 44 component tokens; Modern follows the affectUI voice session: 28px header with a 16/14/0/20 inset, 13/20 type, 20/28 number, 6px stage bar, three-column legend, 64px footer with chips and 28px buttons",
    },
  ],
  components: ["VoiceSession"],
};

export const heights: UnitHeights = {
  "voice-session": "clamp(620px, calc(760px - 16.67vw), 700px)",
  "VoiceSession/live": "clamp(620px, calc(760px - 16.67vw), 700px)",
  "VoiceSession/slow": "clamp(620px, calc(760px - 16.67vw), 700px)",
  "VoiceSession/interrupted": "clamp(620px, calc(760px - 16.67vw), 700px)",
  "VoiceSession/mic": "clamp(620px, calc(760px - 16.67vw), 700px)",
  "VoiceSession/narrow": "700px",
  "VoiceSession/states": "clamp(1740px, calc(1980px - 20vw), 1920px)",
};
