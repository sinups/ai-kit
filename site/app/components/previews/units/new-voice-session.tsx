"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  IconCopy,
  IconDownload,
  IconGauge,
  IconMicrophone2,
  IconRecordMail,
} from "@tabler/icons-react";
import {
  VoiceSession,
  type MicState,
  type VoiceLatency,
  type VoiceSessionLevels,
  type VoiceSessionStatus,
  type VoiceTurn,
} from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, noop } from "@/app/components/previews/frames";

const AGENT = { name: "atlas", displayName: "Atlas", color: "blue" };
const PERSON = { name: "Maya" };

const EXCHANGES: { person: string; agent: string; latency: VoiceLatency }[] = [
  {
    person: "Thanks. I think April was charged twice too.",
    agent:
      "I can see both April charges. The second one is a duplicate, so I'll refund it right away.",
    latency: { endpoint: 180, transcribe: 70, model: 210, voice: 120, network: 45 },
  },
  {
    person: "Great. How long does the refund take?",
    agent:
      "Refunds usually land in three to five business days, depending on your bank. You'll also get an email as soon as it goes out.",
    latency: { endpoint: 190, transcribe: 80, model: 560, voice: 170, network: 60 },
  },
  {
    person: "Perfect, that's all. Thank you!",
    agent: "Happy to help, Maya. Have a good day.",
    latency: { endpoint: 170, transcribe: 70, model: 240, voice: 110, network: 40 },
  },
];

const HISTORY: VoiceTurn[] = [
  { id: "h1", speaker: "person", text: "Hi, I switched to the yearly plan last week." },
  {
    id: "h2",
    speaker: "agent",
    text: "I see the switch on your account. What can I help with?",
    latency: { endpoint: 170, transcribe: 60, model: 230, voice: 110, network: 40 },
  },
  { id: "h3", speaker: "person", text: "I was still charged for the monthly plan." },
  {
    id: "h4",
    speaker: "agent",
    text: "Let me look at the billing history.",
    latency: { endpoint: 180, transcribe: 70, model: 260, voice: 120, network: 50 },
  },
  { id: "h5", speaker: "person", text: "It was on the third." },
  {
    id: "h6",
    speaker: "agent",
    text: "Found it.",
    latency: { endpoint: 160, transcribe: 60, model: 200, voice: 100, network: 40 },
  },
  { id: "h7", speaker: "person", text: "Why did that happen?" },
  {
    id: "h8",
    speaker: "agent",
    text: "The renewal ran before the switch was applied. I'll fix that.",
    latency: { endpoint: 175, transcribe: 70, model: 220, voice: 115, network: 45 },
  },
  { id: "h9", speaker: "person", text: "Okay." },
  {
    id: "h10",
    speaker: "agent",
    text: "Anything else on the account?",
    latency: { endpoint: 180, transcribe: 70, model: 250, voice: 110, network: 45 },
  },
];

const SLOW_HISTORY: VoiceTurn[] = [
  ...HISTORY.slice(0, -1),
  { ...HISTORY[HISTORY.length - 1], latency: EXCHANGES[1].latency },
];

function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function speechLevel(tick: number): number {
  return 0.25 + 0.7 * noise(tick) * (0.6 + 0.4 * Math.abs(Math.sin(tick / 3)));
}

const INITIAL_LEVELS: VoiceSessionLevels[] = Array.from({ length: 140 }, (_, index) => {
  if (index > 34 && index < 72) return { person: speechLevel(index), agent: 0 };
  if (index > 78 && index < 132) return { person: 0, agent: speechLevel(index + 7) };
  return { person: 0, agent: 0 };
});

const WORD_MS = 260;
const STEP_MS = 90;

type Phase = "listening" | "thinking" | "speaking";

type CallState = {
  turns: VoiceTurn[];
  status: VoiceSessionStatus;
  levels: VoiceSessionLevels;
  phase: Phase;
  phaseMs: number;
  exchange: number;
  tick: number;
};

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

function listen(state: CallState, exchange: number, turns: VoiceTurn[]): CallState {
  const item = EXCHANGES[exchange % EXCHANGES.length];
  return {
    ...state,
    exchange,
    phase: "listening",
    phaseMs: 0,
    status: "listening",
    levels: { person: 0, agent: 0 },
    turns: [
      ...turns,
      { id: `p-${state.tick}-${exchange}`, speaker: "person", text: item.person, spokenWords: 0 },
    ],
  };
}

function advance(state: CallState, cutAfterWords: number | undefined, repeat: boolean): CallState {
  const tick = state.tick + 1;
  const phaseMs = state.phaseMs + STEP_MS;
  const item = EXCHANGES[state.exchange % EXCHANGES.length];
  const following = repeat ? state.exchange : state.exchange + 1;
  const last = state.turns[state.turns.length - 1];
  const next = { ...state, tick, phaseMs };
  const rest = state.turns.slice(0, -1);

  if (state.phase === "listening") {
    const total = countWords(item.person);
    if (phaseMs >= total * WORD_MS + 360) {
      return {
        ...next,
        phase: "thinking",
        phaseMs: 0,
        status: "thinking",
        levels: { person: 0, agent: 0 },
        turns: [...rest, { ...last, spokenWords: undefined }],
      };
    }
    return {
      ...next,
      levels: { person: phaseMs < total * WORD_MS ? speechLevel(tick) : 0, agent: 0 },
      turns: [
        ...rest,
        { ...last, spokenWords: Math.min(total, Math.floor(phaseMs / WORD_MS) + 1) },
      ],
    };
  }

  if (state.phase === "thinking") {
    const wait = Object.values(item.latency).reduce<number>((sum, value) => sum + (value ?? 0), 0);
    if (phaseMs < wait) return next;
    return {
      ...next,
      phase: "speaking",
      phaseMs: 0,
      status: "speaking",
      turns: [
        ...state.turns,
        {
          id: `a-${tick}-${state.exchange}`,
          speaker: "agent",
          text: item.agent,
          spokenWords: 0,
          latency: item.latency,
        },
      ],
    };
  }

  const total = countWords(item.agent);
  const said = Math.min(total, Math.floor(phaseMs / WORD_MS) + 1);
  if (cutAfterWords !== undefined && said > cutAfterWords) {
    return listen(next, following, [
      ...rest,
      { ...last, spokenWords: cutAfterWords, interrupted: true },
    ]);
  }
  if (phaseMs >= total * WORD_MS + 360) {
    return listen(next, following, [...rest, { ...last, spokenWords: undefined }]);
  }
  return {
    ...next,
    levels: { person: 0, agent: phaseMs < total * WORD_MS ? speechLevel(tick + 5) : 0 },
    turns: [...rest, { ...last, spokenWords: said }],
  };
}

function useScriptedCall({
  paused = false,
  startExchange = 0,
  cutAfterWords,
  repeat = false,
}: {
  paused?: boolean;
  startExchange?: number;
  cutAfterWords?: number;
  repeat?: boolean;
}) {
  const [state, setState] = useState<CallState>(() =>
    listen(
      {
        turns: [],
        status: "listening",
        levels: {},
        phase: "listening",
        phaseMs: 0,
        exchange: startExchange,
        tick: 0,
      },
      startExchange,
      repeat ? SLOW_HISTORY : HISTORY,
    ),
  );
  const cut = useRef(cutAfterWords);
  cut.current = cutAfterWords;

  useEffect(() => {
    if (paused) return undefined;
    const id = window.setInterval(
      () => setState((current) => advance(current, cut.current, repeat)),
      STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [paused, repeat]);

  const bargeIn = useCallback(() => {
    setState((current) => {
      if (current.phase !== "speaking") return current;
      const last = current.turns[current.turns.length - 1];
      return listen(current, current.exchange + 1, [
        ...current.turns.slice(0, -1),
        { ...last, interrupted: true },
      ]);
    });
  }, []);

  return { ...state, bargeIn };
}

const STARTED_AT = Date.now() - 99_000;

function LiveCall({
  startExchange,
  cutAfterWords,
  withMic,
  repeat,
}: {
  startExchange?: number;
  cutAfterWords?: number;
  withMic?: boolean;
  repeat?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const [showTranscript, setShowTranscript] = useState(true);
  const [budget, setBudget] = useState(800);
  const [mic, setMic] = useState<MicState>("listening");
  const call = useScriptedCall({ paused, startExchange, cutAfterWords, repeat });
  return (
    <VoiceSession
      agent={AGENT}
      person={PERSON}
      subtitle="Billing support"
      status={call.status}
      turns={call.turns}
      levels={call.levels}
      initialLevels={INITIAL_LEVELS}
      startedAt={STARTED_AT}
      budgetMs={budget}
      paused={paused}
      onPausedChange={setPaused}
      onBargeIn={call.bargeIn}
      showTranscript={showTranscript}
      mic={
        withMic
          ? {
              state: mic,
              level: call.levels.person,
              onToggle: () => setMic((value) => (value === "listening" ? "idle" : "listening")),
            }
          : undefined
      }
      settings={[
        {
          title: "Call",
          items: [
            {
              id: "transcript",
              label: "Show transcript",
              icon: <IconMicrophone2 size={16} />,
              checked: showTranscript,
              onSelect: () => setShowTranscript((value) => !value),
            },
            {
              id: "record",
              label: "Record call",
              icon: <IconRecordMail size={16} />,
              checked: false,
            },
          ],
        },
        {
          title: "Latency budget",
          exclusive: true,
          items: [600, 800, 1000].map((value) => ({
            id: `budget-${value}`,
            label: `${value.toLocaleString("en-US")} ms`,
            icon: <IconGauge size={16} />,
            checked: budget === value,
            onSelect: () => setBudget(value),
          })),
        },
        {
          items: [
            { id: "copy", label: "Copy transcript", icon: <IconCopy size={16} />, onSelect: noop },
            {
              id: "download",
              label: "Download recording",
              icon: <IconDownload size={16} />,
              onSelect: noop,
            },
          ],
        },
      ]}
    />
  );
}

function Pad({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[512px] p-4 max-sm:p-3">{children}</div>;
}

const ENDED_TURNS: VoiceTurn[] = [
  { id: "p", speaker: "person", text: "Perfect, that's all. Thank you!" },
  {
    id: "a",
    speaker: "agent",
    text: "Happy to help, Maya. Have a good day.",
    latency: { endpoint: 170, transcribe: 70, model: 240, voice: 110, network: 40 },
  },
];

function States() {
  return (
    <div className="mx-auto grid w-full max-w-[512px] gap-4 p-4 max-sm:p-3">
      <VoiceSession agent={AGENT} person={PERSON} subtitle="Billing support" status="connecting" />
      <VoiceSession
        agent={AGENT}
        person={PERSON}
        subtitle="Billing support"
        status="ended"
        turns={[...HISTORY, ...ENDED_TURNS]}
        initialLevels={INITIAL_LEVELS}
        startedAt={STARTED_AT}
        onPausedChange={noop}
        onBargeIn={noop}
      />
      <VoiceSession
        agent={AGENT}
        person={PERSON}
        subtitle="Billing support"
        status="listening"
        turns={HISTORY}
        error="Connection lost. Trying the backup line."
        onRetry={noop}
      />
    </div>
  );
}

export function renderNewVoiceSessionPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "VoiceSession":
    case "VoiceSession/live":
      return (
        <ClientOnly>
          <Pad>
            <LiveCall />
          </Pad>
        </ClientOnly>
      );
    case "VoiceSession/slow":
      return (
        <ClientOnly>
          <Pad>
            <LiveCall startExchange={1} repeat />
          </Pad>
        </ClientOnly>
      );
    case "VoiceSession/interrupted":
      return (
        <ClientOnly>
          <Pad>
            <LiveCall startExchange={1} cutAfterWords={9} />
          </Pad>
        </ClientOnly>
      );
    case "VoiceSession/mic":
      return (
        <ClientOnly>
          <Pad>
            <LiveCall withMic />
          </Pad>
        </ClientOnly>
      );
    case "VoiceSession/narrow":
      return (
        <ClientOnly>
          <NarrowFrame>
            <div className="p-3">
              <LiveCall />
            </div>
          </NarrowFrame>
        </ClientOnly>
      );
    case "VoiceSession/states":
      return <States />;
    default:
      return undefined;
  }
}
