import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  VoiceLatency,
  VoiceSessionLevels,
  VoiceSessionStatus,
  VoiceTurn,
} from './voice-session';

interface Exchange {
  person: string;
  agent: string;
  latency: VoiceLatency;
}

export const DEMO_EXCHANGES: Exchange[] = [
  {
    person: 'Thanks. I think April was charged twice too.',
    agent:
      "I can see both April charges. The second one is a duplicate, so I'll refund it right away.",
    latency: { endpoint: 180, transcribe: 70, model: 210, voice: 120, network: 45 },
  },
  {
    person: 'Great. How long does the refund take?',
    agent:
      "Refunds usually land in three to five business days, depending on your bank. You'll also get an email as soon as it goes out.",
    latency: { endpoint: 190, transcribe: 80, model: 560, voice: 170, network: 60 },
  },
  {
    person: "Perfect, that's all. Thank you!",
    agent: 'Happy to help, Maya. Have a good day.',
    latency: { endpoint: 170, transcribe: 70, model: 240, voice: 110, network: 40 },
  },
];

export const DEMO_HISTORY: VoiceTurn[] = [
  { id: 'h1', speaker: 'person', text: 'Hi, I switched to the yearly plan last week.' },
  {
    id: 'h2',
    speaker: 'agent',
    text: 'I see the switch on your account. What can I help with?',
    latency: { endpoint: 170, transcribe: 60, model: 230, voice: 110, network: 40 },
  },
  { id: 'h3', speaker: 'person', text: 'I was still charged for the monthly plan.' },
  {
    id: 'h4',
    speaker: 'agent',
    text: 'Let me look at the billing history.',
    latency: { endpoint: 180, transcribe: 70, model: 260, voice: 120, network: 50 },
  },
  { id: 'h5', speaker: 'person', text: 'It was on the third.' },
  {
    id: 'h6',
    speaker: 'agent',
    text: 'Found it.',
    latency: { endpoint: 160, transcribe: 60, model: 200, voice: 100, network: 40 },
  },
  { id: 'h7', speaker: 'person', text: 'Why did that happen?' },
  {
    id: 'h8',
    speaker: 'agent',
    text: "The renewal ran before the switch was applied. I'll fix that.",
    latency: { endpoint: 175, transcribe: 70, model: 220, voice: 115, network: 45 },
  },
  { id: 'h9', speaker: 'person', text: 'Okay.' },
  {
    id: 'h10',
    speaker: 'agent',
    text: 'Anything else on the account?',
    latency: { endpoint: 180, transcribe: 70, model: 250, voice: 110, network: 45 },
  },
];

function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function speechLevel(tick: number): number {
  return 0.25 + 0.7 * noise(tick) * (0.6 + 0.4 * Math.abs(Math.sin(tick / 3)));
}

export const DEMO_INITIAL_LEVELS: VoiceSessionLevels[] = Array.from({ length: 140 }, (_, index) => {
  if (index > 34 && index < 72) {
    return { person: speechLevel(index), agent: 0 };
  }
  if (index > 78 && index < 132) {
    return { person: 0, agent: speechLevel(index + 7) };
  }
  return { person: 0, agent: 0 };
});

const WORD_MS = 260;
const STEP_MS = 90;

type Phase = 'listening' | 'thinking' | 'speaking';

interface DemoState {
  turns: VoiceTurn[];
  status: VoiceSessionStatus;
  levels: VoiceSessionLevels;
  phase: Phase;
  phaseMs: number;
  exchange: number;
  tick: number;
}

function words(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function startListening(state: DemoState, exchange: number, turns: VoiceTurn[]): DemoState {
  const item = DEMO_EXCHANGES[exchange % DEMO_EXCHANGES.length];
  return {
    ...state,
    exchange,
    phase: 'listening',
    phaseMs: 0,
    status: 'listening',
    turns: [
      ...turns,
      { id: `p-${state.tick}-${exchange}`, speaker: 'person', text: item.person, spokenWords: 0 },
    ],
  };
}

function step(state: DemoState, cutAfterWords: number | undefined): DemoState {
  const tick = state.tick + 1;
  const phaseMs = state.phaseMs + STEP_MS;
  const item = DEMO_EXCHANGES[state.exchange % DEMO_EXCHANGES.length];
  const last = state.turns[state.turns.length - 1];
  const next = { ...state, tick, phaseMs };

  if (state.phase === 'listening') {
    const said = Math.min(words(item.person), Math.floor(phaseMs / WORD_MS) + 1);
    const done = phaseMs >= words(item.person) * WORD_MS + 360;
    if (done) {
      return {
        ...next,
        phase: 'thinking',
        phaseMs: 0,
        status: 'thinking',
        levels: { person: 0, agent: 0 },
        turns: [...state.turns.slice(0, -1), { ...last, spokenWords: undefined }],
      };
    }
    const speaking = phaseMs < words(item.person) * WORD_MS;
    return {
      ...next,
      levels: { person: speaking ? speechLevel(tick) : 0, agent: 0 },
      turns: [...state.turns.slice(0, -1), { ...last, spokenWords: said }],
    };
  }

  if (state.phase === 'thinking') {
    const wait = Object.values(item.latency).reduce((sum, value) => sum + (value ?? 0), 0);
    if (phaseMs < wait) {
      return next;
    }
    return {
      ...next,
      phase: 'speaking',
      phaseMs: 0,
      status: 'speaking',
      turns: [
        ...state.turns,
        {
          id: `a-${tick}-${state.exchange}`,
          speaker: 'agent',
          text: item.agent,
          spokenWords: 0,
          latency: item.latency,
        },
      ],
    };
  }

  const total = words(item.agent);
  const said = Math.min(total, Math.floor(phaseMs / WORD_MS) + 1);
  if (cutAfterWords !== undefined && said > cutAfterWords) {
    return startListening({ ...next, levels: { person: 0, agent: 0 } }, state.exchange + 1, [
      ...state.turns.slice(0, -1),
      { ...last, spokenWords: cutAfterWords, interrupted: true },
    ]);
  }
  if (phaseMs >= total * WORD_MS + 360) {
    return startListening({ ...next, levels: { person: 0, agent: 0 } }, state.exchange + 1, [
      ...state.turns.slice(0, -1),
      { ...last, spokenWords: undefined },
    ]);
  }
  return {
    ...next,
    levels: { person: 0, agent: phaseMs < total * WORD_MS ? speechLevel(tick + 5) : 0 },
    turns: [...state.turns.slice(0, -1), { ...last, spokenWords: said }],
  };
}

export interface VoiceCallDemo {
  turns: VoiceTurn[];
  status: VoiceSessionStatus;
  levels: VoiceSessionLevels;
  bargeIn: () => void;
}

/** A scripted call that moves through listening, thinking and speaking, for stories only */
export function useVoiceCallDemo({
  paused = false,
  startExchange = 0,
  cutAfterWords,
}: { paused?: boolean; startExchange?: number; cutAfterWords?: number } = {}): VoiceCallDemo {
  const [state, setState] = useState<DemoState>(() =>
    startListening(
      {
        turns: [],
        status: 'listening',
        levels: {},
        phase: 'listening',
        phaseMs: 0,
        exchange: startExchange,
        tick: 0,
      },
      startExchange,
      DEMO_HISTORY
    )
  );
  const cut = useRef(cutAfterWords);
  cut.current = cutAfterWords;

  useEffect(() => {
    if (paused) {
      return undefined;
    }
    const id = window.setInterval(() => setState((current) => step(current, cut.current)), STEP_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const bargeIn = useCallback(() => {
    setState((current) => {
      const last = current.turns[current.turns.length - 1];
      if (current.phase === 'speaking') {
        return startListening(
          { ...current, levels: { person: 0, agent: 0 } },
          current.exchange + 1,
          [...current.turns.slice(0, -1), { ...last, interrupted: true }]
        );
      }
      return current;
    });
  }, []);

  return { turns: state.turns, status: state.status, levels: state.levels, bargeIn };
}
